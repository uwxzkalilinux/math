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
const createArtisanSchema = Joi.object({
  name: Joi.string().min(2).required(),
  phone: Joi.string().required(),
  bio: Joi.string().max(500).optional(),
  category: Joi.string().required(),
  location: Joi.object({
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
    address: Joi.string().required(),
  }).required(),
  services: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().positive().required(),
    duration: Joi.number().positive().required(), // in minutes
  })).min(1).required(),
});

const updateArtisanSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  phone: Joi.string().optional(),
  bio: Joi.string().max(500).optional(),
  category: Joi.string().optional(),
  location: Joi.object({
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
    address: Joi.string().required(),
  }).optional(),
  services: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().positive().required(),
    duration: Joi.number().positive().required(),
  })).min(1).optional(),
});

// Get all artisans
router.get('/', async (req, res) => {
  try {
    const db = admin.firestore();
    const { 
      category, 
      location, 
      radius = 10, 
      limit = 20, 
      offset = 0,
      sortBy = 'rating',
      sortOrder = 'desc'
    } = req.query;
    
    let query = db.collection('users')
      .where('userType', '==', 'artisan')
      .where('isActive', '==', true)
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));
    
    if (category) {
      query = query.where('category', '==', category);
    }
    
    const artisansSnapshot = await query.get();
    let artisans = artisansSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    // Filter by location if provided
    if (location) {
      const [lat, lng] = (location as string).split(',').map(Number);
      artisans = artisans.filter(artisan => {
        if (!artisan.location) return false;
        const distance = calculateDistance(
          lat, lng,
          artisan.location.latitude,
          artisan.location.longitude
        );
        return distance <= parseInt(radius as string);
      });
    }
    
    // Sort results
    artisans.sort((a, b) => {
      const aValue = a[sortBy as string] || 0;
      const bValue = b[sortBy as string] || 0;
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
    
    res.status(200).json({ artisans });
  } catch (error) {
    console.error('Get artisans error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get artisan by ID
router.get('/:id', async (req, res) => {
  try {
    const db = admin.firestore();
    const artisanDoc = await db.collection('users').doc(req.params.id).get();
    
    if (!artisanDoc.exists) {
      return res.status(404).json({ error: 'Artisan not found' });
    }
    
    const artisanData = artisanDoc.data();
    if (artisanData?.userType !== 'artisan') {
      return res.status(404).json({ error: 'User is not an artisan' });
    }
    
    res.status(200).json({
      id: artisanDoc.id,
      ...artisanData,
    });
  } catch (error) {
    console.error('Get artisan error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create artisan profile
router.post('/', async (req, res) => {
  try {
    const { error, value } = createArtisanSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const artisanData = {
      ...value,
      userId: req.user.uid,
      userType: 'artisan',
      rating: 0.0,
      totalReviews: 0,
      isActive: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    const docRef = await db.collection('artisans').add(artisanData);
    
    // Update user document
    await db.collection('users').doc(req.user.uid).update({
      userType: 'artisan',
      artisanProfileId: docRef.id,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    res.status(201).json({ 
      message: 'Artisan profile created successfully',
      id: docRef.id,
      data: artisanData 
    });
  } catch (error) {
    console.error('Create artisan error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update artisan profile
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = updateArtisanSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const artisanRef = db.collection('artisans').doc(req.params.id);
    const artisanDoc = await artisanRef.get();
    
    if (!artisanDoc.exists) {
      return res.status(404).json({ error: 'Artisan not found' });
    }
    
    const artisanData = artisanDoc.data();
    if (artisanData?.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const updateData = {
      ...value,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    await artisanRef.update(updateData);
    
    res.status(200).json({ 
      message: 'Artisan profile updated successfully',
      data: updateData 
    });
  } catch (error) {
    console.error('Update artisan error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get artisan's services
router.get('/:id/services', async (req, res) => {
  try {
    const db = admin.firestore();
    const servicesSnapshot = await db.collection('services')
      .where('artisanId', '==', req.params.id)
      .where('isActive', '==', true)
      .get();
    
    const services = servicesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    res.status(200).json({ services });
  } catch (error) {
    console.error('Get artisan services error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get artisan's reviews
router.get('/:id/reviews', async (req, res) => {
  try {
    const db = admin.firestore();
    const { limit = 20, offset = 0 } = req.query;
    
    const reviewsSnapshot = await db.collection('reviews')
      .where('artisanId', '==', req.params.id)
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string))
      .get();
    
    const reviews = reviewsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    res.status(200).json({ reviews });
  } catch (error) {
    console.error('Get artisan reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export { router as artisanRoutes };
