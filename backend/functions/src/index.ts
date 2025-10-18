import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as cors from 'cors';
import * as express from 'express';
import * as helmet from 'helmet';
import * as compression from 'compression';

// Initialize Firebase Admin
admin.initializeApp();

// Initialize Express app
const app = express();

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({ origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import route handlers
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { artisanRoutes } from './routes/artisans';
import { serviceRoutes } from './routes/services';
import { bookingRoutes } from './routes/bookings';
import { notificationRoutes } from './routes/notifications';
import { paymentRoutes } from './routes/payments';

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/artisans', artisanRoutes);
app.use('/services', serviceRoutes);
app.use('/bookings', bookingRoutes);
app.use('/notifications', notificationRoutes);
app.use('/payments', paymentRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Export the Express app as a Cloud Function
export const api = functions.https.onRequest(app);

// Individual Cloud Functions for specific operations
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  try {
    const db = admin.firestore();
    const userDoc = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true,
      userType: 'customer', // Default type
      rating: 0.0,
      totalReviews: 0,
    };

    await db.collection('users').doc(user.uid).set(userDoc);
    console.log('User document created:', user.uid);
  } catch (error) {
    console.error('Error creating user document:', error);
  }
});

export const onUserDelete = functions.auth.user().onDelete(async (user) => {
  try {
    const db = admin.firestore();
    
    // Delete user document
    await db.collection('users').doc(user.uid).delete();
    
    // Delete user's bookings
    const bookingsSnapshot = await db.collection('bookings')
      .where('userId', '==', user.uid)
      .get();
    
    const batch = db.batch();
    bookingsSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    
    console.log('User data deleted:', user.uid);
  } catch (error) {
    console.error('Error deleting user data:', error);
  }
});

// Scheduled functions
export const cleanupExpiredBookings = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (context) => {
    try {
      const db = admin.firestore();
      const now = admin.firestore.Timestamp.now();
      
      // Find expired bookings
      const expiredBookings = await db.collection('bookings')
        .where('status', '==', 'pending')
        .where('expiresAt', '<=', now)
        .get();
      
      if (expiredBookings.empty) {
        console.log('No expired bookings found');
        return;
      }
      
      const batch = db.batch();
      expiredBookings.docs.forEach(doc => {
        batch.update(doc.ref, { 
          status: 'expired',
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });
      
      await batch.commit();
      console.log(`Cleaned up ${expiredBookings.size} expired bookings`);
    } catch (error) {
      console.error('Error cleaning up expired bookings:', error);
    }
  });

// Export individual functions for testing
export { authRoutes, userRoutes, artisanRoutes, serviceRoutes, bookingRoutes, notificationRoutes, paymentRoutes };
