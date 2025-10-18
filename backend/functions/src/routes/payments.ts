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
const createPaymentSchema = Joi.object({
  bookingId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  paymentMethod: Joi.string().valid('card', 'cash', 'bank_transfer').required(),
  currency: Joi.string().default('USD'),
});

const updatePaymentSchema = Joi.object({
  status: Joi.string().valid('pending', 'completed', 'failed', 'refunded').optional(),
  transactionId: Joi.string().optional(),
  notes: Joi.string().max(500).optional(),
});

// Create payment
router.post('/', async (req, res) => {
  try {
    const { error, value } = createPaymentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const { bookingId, amount, paymentMethod, currency } = value;
    
    // Verify booking exists and belongs to user
    const bookingDoc = await db.collection('bookings').doc(bookingId).get();
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const bookingData = bookingDoc.data();
    if (bookingData?.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    // Check if payment already exists for this booking
    const existingPayment = await db.collection('payments')
      .where('bookingId', '==', bookingId)
      .where('status', 'in', ['pending', 'completed'])
      .get();
    
    if (!existingPayment.empty) {
      return res.status(400).json({ error: 'Payment already exists for this booking' });
    }
    
    // Create payment record
    const paymentData = {
      userId: req.user.uid,
      bookingId,
      amount,
      paymentMethod,
      currency,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    const docRef = await db.collection('payments').add(paymentData);
    
    // Update booking with payment reference
    await db.collection('bookings').doc(bookingId).update({
      paymentId: docRef.id,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    res.status(201).json({ 
      message: 'Payment created successfully',
      id: docRef.id,
      data: paymentData 
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get payments
router.get('/', async (req, res) => {
  try {
    const db = admin.firestore();
    const { 
      status, 
      limit = 20, 
      offset = 0 
    } = req.query;
    
    let query = db.collection('payments')
      .where('userId', '==', req.user.uid)
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));
    
    if (status) {
      query = query.where('status', '==', status);
    }
    
    const paymentsSnapshot = await query.get();
    const payments = paymentsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    res.status(200).json({ payments });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get payment by ID
router.get('/:id', async (req, res) => {
  try {
    const db = admin.firestore();
    const paymentDoc = await db.collection('payments').doc(req.params.id).get();
    
    if (!paymentDoc.exists) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    const paymentData = paymentDoc.data();
    if (paymentData?.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    res.status(200).json({
      id: paymentDoc.id,
      ...paymentData,
    });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update payment
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = updatePaymentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const paymentRef = db.collection('payments').doc(req.params.id);
    const paymentDoc = await paymentRef.get();
    
    if (!paymentDoc.exists) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    const paymentData = paymentDoc.data();
    if (paymentData?.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const updateData = {
      ...value,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    await paymentRef.update(updateData);
    
    // If payment is completed, update booking status
    if (value.status === 'completed') {
      await db.collection('bookings').doc(paymentData.bookingId).update({
        status: 'confirmed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    
    res.status(200).json({ 
      message: 'Payment updated successfully',
      data: updateData 
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Process payment (simulate payment processing)
router.post('/:id/process', async (req, res) => {
  try {
    const db = admin.firestore();
    const paymentRef = db.collection('payments').doc(req.params.id);
    const paymentDoc = await paymentRef.get();
    
    if (!paymentDoc.exists) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    const paymentData = paymentDoc.data();
    if (paymentData?.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    if (paymentData?.status !== 'pending') {
      return res.status(400).json({ error: 'Payment is not pending' });
    }
    
    // Simulate payment processing
    const success = Math.random() > 0.1; // 90% success rate for demo
    
    const updateData = {
      status: success ? 'completed' : 'failed',
      transactionId: success ? `txn_${Date.now()}` : null,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    await paymentRef.update(updateData);
    
    if (success) {
      // Update booking status
      await db.collection('bookings').doc(paymentData.bookingId).update({
        status: 'confirmed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    
    res.status(200).json({ 
      message: success ? 'Payment processed successfully' : 'Payment processing failed',
      data: updateData 
    });
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refund payment
router.post('/:id/refund', async (req, res) => {
  try {
    const db = admin.firestore();
    const paymentRef = db.collection('payments').doc(req.params.id);
    const paymentDoc = await paymentRef.get();
    
    if (!paymentDoc.exists) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    const paymentData = paymentDoc.data();
    if (paymentData?.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    if (paymentData?.status !== 'completed') {
      return res.status(400).json({ error: 'Only completed payments can be refunded' });
    }
    
    await paymentRef.update({
      status: 'refunded',
      refundedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    // Update booking status
    await db.collection('bookings').doc(paymentData.bookingId).update({
      status: 'cancelled',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    res.status(200).json({ message: 'Payment refunded successfully' });
  } catch (error) {
    console.error('Refund payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as paymentRoutes };
