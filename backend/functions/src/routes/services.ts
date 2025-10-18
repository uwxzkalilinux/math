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
const createServiceSchema = Joi.object({
  name: Joi.string().min(2).required(),
  description: Joi.string().max(1000).required(),
  price: Joi.number().positive().required(),
  duration: Joi.number().positive().required(), // in minutes
  category: Joi.string().required(),
  images: Joi.array().items(Joi.string()).max(5).optional(),
  isAvailable: Joi.boolean().default(true),
});

const updateServiceSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  description: Joi.string().max(1000).optional(),
  price: Joi.number().positive().optional(),
  duration: Joi.number().positive().optional(),
  category: Joi.string().optional(),
  images: Joi.array().items(Joi.string()).max(5).optional(),
  isAvailable: Joi.boolean().optional(),
});

// Get all services
router.get('/', async (req, res) => {
  try {
    const db = admin.firestore();
    const { 
      category, 
      artisanId,
      minPrice,
      maxPrice,
      limit = 20, 
      offset = 0,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    let query = db.collection('services')
      .where('isActive', '==', true)
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));
    
    if (category) {
      query = query.where('category', '==', category);
    }
    
    if (artisanId) {
      query = query.where('artisanId', '==', artisanId);
    }
    
    const servicesSnapshot = await query.get();
    let services = servicesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    // Filter by price range if provided
    if (minPrice || maxPrice) {
      services = services.filter(service => {
        const price = service.price;
        if (minPrice && price < parseFloat(minPrice as string)) return false;
        if (maxPrice && price > parseFloat(maxPrice as string)) return false;
        return true;
      });
    }
    
    // Sort results
    services.sort((a, b) => {
      const aValue = a[sortBy as string] || 0;
      const bValue = b[sortBy as string] || 0;
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
    
    res.status(200).json({ services });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get service by ID
router.get('/:id', async (req, res) => {
  try {
    const db = admin.firestore();
    const serviceDoc = await db.collection('services').doc(req.params.id).get();
    
    if (!serviceDoc.exists) {
      return res.status(404).json({ error: 'Service not found' });
    }
    
    const serviceData = serviceDoc.data();
    if (!serviceData?.isActive) {
      return res.status(404).json({ error: 'Service is not available' });
    }
    
    res.status(200).json({
      id: serviceDoc.id,
      ...serviceData,
    });
  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create service
router.post('/', async (req, res) => {
  try {
    const { error, value } = createServiceSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    
    // Check if user is an artisan
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    const userData = userDoc.data();
    
    if (userData?.userType !== 'artisan') {
      return res.status(403).json({ error: 'Only artisans can create services' });
    }
    
    const serviceData = {
      ...value,
      artisanId: req.user.uid,
      isActive: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    const docRef = await db.collection('services').add(serviceData);
    
    res.status(201).json({ 
      message: 'Service created successfully',
      id: docRef.id,
      data: serviceData 
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update service
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = updateServiceSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    
    const db = admin.firestore();
    const serviceRef = db.collection('services').doc(req.params.id);
    const serviceDoc = await serviceRef.get();
    
    if (!serviceDoc.exists) {
      return res.status(404).json({ error: 'Service not found' });
    }
    
    const serviceData = serviceDoc.data();
    if (serviceData?.artisanId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const updateData = {
      ...value,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    await serviceRef.update(updateData);
    
    res.status(200).json({ 
      message: 'Service updated successfully',
      data: updateData 
    });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete service
router.delete('/:id', async (req, res) => {
  try {
    const db = admin.firestore();
    const serviceRef = db.collection('services').doc(req.params.id);
    const serviceDoc = await serviceRef.get();
    
    if (!serviceDoc.exists) {
      return res.status(404).json({ error: 'Service not found' });
    }
    
    const serviceData = serviceDoc.data();
    if (serviceData?.artisanId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    // Soft delete - mark as inactive
    await serviceRef.update({
      isActive: false,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    res.status(200).json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get service categories
router.get('/categories/list', async (req, res) => {
  try {
    const categories = [
      { id: 'carpentry', name: 'Carpentry', nameAr: 'النجارة' },
      { id: 'plumbing', name: 'Plumbing', nameAr: 'السباكة' },
      { id: 'electrical', name: 'Electrical', nameAr: 'الكهرباء' },
      { id: 'painting', name: 'Painting', nameAr: 'الدهان' },
      { id: 'blacksmithing', name: 'Blacksmithing', nameAr: 'الحدادة' },
      { id: 'tailoring', name: 'Tailoring', nameAr: 'الخياطة' },
      { id: 'cleaning', name: 'Cleaning', nameAr: 'التنظيف' },
      { id: 'gardening', name: 'Gardening', nameAr: 'الزراعة' },
      { id: 'repair', name: 'Repair', nameAr: 'الإصلاح' },
      { id: 'installation', name: 'Installation', nameAr: 'التركيب' },
    ];
    
    res.status(200).json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as serviceRoutes };
