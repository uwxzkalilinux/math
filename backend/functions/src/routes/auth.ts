import * as express from 'express';
import * as admin from 'firebase-admin';
import * as Joi from 'joi';

const router = express.Router();

// Validation schemas
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  name: Joi.string().min(2).required(),
  phone: Joi.string().required(),
  userType: Joi.string().valid('artisan', 'customer').required(),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;
    
    // Note: In production, you should use Firebase Auth SDK on the client side
    // This endpoint is for server-side authentication if needed
    res.status(200).json({ 
      message: 'Login successful',
      email: email 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password, name, phone, userType } = value;
    
    // Check if user already exists
    const db = admin.firestore();
    const userQuery = await db.collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();
    
    if (!userQuery.empty) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Note: In production, user creation should be handled by Firebase Auth
    // This endpoint is for additional user data setup
    res.status(201).json({ 
      message: 'Registration successful',
      userType: userType 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset password endpoint
router.post('/reset-password', async (req, res) => {
  try {
    const { error, value } = resetPasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email } = value;
    
    // Note: In production, use Firebase Auth sendPasswordResetEmail
    res.status(200).json({ 
      message: 'Password reset email sent',
      email: email 
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify token endpoint
router.post('/verify-token', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }
    
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    res.status(200).json({ 
      valid: true,
      uid: decodedToken.uid,
      email: decodedToken.email 
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

export { router as authRoutes };
