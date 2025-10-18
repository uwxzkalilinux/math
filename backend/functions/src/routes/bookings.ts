import * as express from 'express';
import * as admin from 'firebase-admin';
import * as Joi from 'joi';

const router = express.Router();

// Middleware to verify Firebase token
const verifyToken = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Apply token verification to all routes
router.use(verifyToken);

// Validation schemas
const createBookingSchema = Joi.object({
  serviceId: Joi.string().required(),
  artisanId: Joi.string().required(),
  scheduledDate: Joi.date().iso().required(),
  scheduledTime: Joi.string().required(),
  address: Joi.string().required(),
  location: Joi.object({
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),
  notes: Joi.string().max(500).optional(),
  estimatedPrice: Joi.number().positive().required(),
});

const updateBookingSchema = Joi.object({
  status: Joi.string().valid('pending', 'confirmed', 'in_progress', 'completed', 'cancelled').optional(),
  scheduledDate: Joi.date().iso().optional(),
  scheduledTime: Joi.string().optional(),
  address: Joi.string().optional(),
  location: Joi.object({
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).optional(),
  notes: Joi.string().max(500).optional(),
  actualPrice: Joi.number().positive().optional(),
});

// Create booking
router.post('/', async (req, res) => {
  try {
    const { error, value } = createBookingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const { serviceId, artisanId, scheduledDate, scheduledTime, address, location, notes, estimatedPrice } = value;
    
    // Verify service exists and is active
    const serviceDoc = await db.collection('services').doc(serviceId).get();
    if (!serviceDoc.exists) {
      return res.status(404).json({ error: 'Service not found' });
    }
    
    const serviceData = serviceDoc.data();
    if (!serviceData?.isActive) {
      return res.status(400).json({ error: 'Service is not available' });
    }
    
    // Check if artisan exists
    const artisanDoc = await db.collection('users').doc(artisanId).get();
    if (!artisanDoc.exists) {
      return res.status(404).json({ error: 'Artisan not found' });
    }
    
    const artisanData = artisanDoc.data();
    if (artisanData?.userType !== 'artisan') {
      return res.status(400).json({ error: 'User is not an artisan' });
    }
    
    // Create booking
    const bookingData = {
      userId: req.user.uid,
      serviceId,
      artisanId,
      scheduledDate: admin.firestore.Timestamp.fromDate(new Date(scheduledDate)),
      scheduledTime,
      address,
      location,
      notes,
      estimatedPrice,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() + 24 * 60 * 60 * 1000)), // 24 hours
    };
    
    const docRef = await db.collection('bookings').add(bookingData);
    
    // Send notification to artisan
    await sendNotification(artisanId, {
      title: 'New Booking Request',
      body: `You have a new booking request for ${serviceData.name}`,
      data: { bookingId: docRef.id, type: 'new_booking' }
    });
    
    res.status(201).json({ 
      message: 'Booking created successfully',
      id: docRef.id,
      data: bookingData 
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get bookings
router.get('/', async (req, res) => {
  try {
    const db = admin.firestore();
    const { 
      status, 
      type = 'all', // 'all', 'customer', 'artisan'
      limit = 20, 
      offset = 0 
    } = req.query;
    
    let query;
    
    if (type === 'customer') {
      query = db.collection('bookings')
        .where('userId', '==', req.user.uid);
    } else if (type === 'artisan') {
      query = db.collection('bookings')
        .where('artisanId', '==', req.user.uid);
    } else {
      // Get bookings where user is either customer or artisan
      query = db.collection('bookings')
        .where('userId', '==', req.user.uid);
    }
    
    if (status) {
      query = query.where('status', '==', status);
    }
    
    query = query
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));
    
    const bookingsSnapshot = await query.get();
    const bookings = bookingsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    res.status(200).json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const db = admin.firestore();
    const bookingDoc = await db.collection('bookings').doc(req.params.id).get();
    
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const bookingData = bookingDoc.data();
    
    // Check if user has access to this booking
    if (bookingData?.userId !== req.user.uid && bookingData?.artisanId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    res.status(200).json({
      id: bookingDoc.id,
      ...bookingData,
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update booking
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = updateBookingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const bookingRef = db.collection('bookings').doc(req.params.id);
    const bookingDoc = await bookingRef.get();
    
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const bookingData = bookingDoc.data();
    
    // Check if user has permission to update this booking
    if (bookingData?.userId !== req.user.uid && bookingData?.artisanId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const updateData = {
      ...value,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    await bookingRef.update(updateData);
    
    // Send notification to the other party
    const targetUserId = bookingData?.userId === req.user.uid ? bookingData?.artisanId : bookingData?.userId;
    if (targetUserId) {
      await sendNotification(targetUserId, {
        title: 'Booking Updated',
        body: `Booking #${req.params.id} has been updated`,
        data: { bookingId: req.params.id, type: 'booking_updated' }
      });
    }
    
    res.status(200).json({ 
      message: 'Booking updated successfully',
      data: updateData 
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel booking
router.post('/:id/cancel', async (req, res) => {
  try {
    const db = admin.firestore();
    const bookingRef = db.collection('bookings').doc(req.params.id);
    const bookingDoc = await bookingRef.get();
    
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const bookingData = bookingDoc.data();
    
    // Check if user has permission to cancel this booking
    if (bookingData?.userId !== req.user.uid && bookingData?.artisanId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    // Check if booking can be cancelled
    if (bookingData?.status === 'completed' || bookingData?.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking cannot be cancelled' });
    }
    
    await bookingRef.update({
      status: 'cancelled',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    // Send notification to the other party
    const targetUserId = bookingData?.userId === req.user.uid ? bookingData?.artisanId : bookingData?.userId;
    if (targetUserId) {
      await sendNotification(targetUserId, {
        title: 'Booking Cancelled',
        body: `Booking #${req.params.id} has been cancelled`,
        data: { bookingId: req.params.id, type: 'booking_cancelled' }
      });
    }
    
    res.status(200).json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to send notifications
async function sendNotification(userId: string, notification: any) {
  try {
    const db = admin.firestore();
    
    // Get user's FCM tokens
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    
    if (userData?.fcmTokens) {
      // Send FCM notification
      const message = {
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data,
        tokens: userData.fcmTokens,
      };
      
      await admin.messaging().sendMulticast(message);
    }
    
    // Store notification in database
    await db.collection('notifications').add({
      userId,
      title: notification.title,
      body: notification.body,
      data: notification.data,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error('Send notification error:', error);
  }
}

export { router as bookingRoutes };
