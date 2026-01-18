const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const { run, get, all } = require('./db');

// In production, use environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Insert demo users if users table is empty (non-blocking)
(async () => {
  try {
    const existing = await get('SELECT COUNT(1) as c FROM users');
    if (!existing || existing.c === 0) {
      const demoUsers = [
        {
          email: 'farmer@demo.com',
          password: await bcrypt.hash('demo123', 10),
          userType: 'farmer',
          name: 'Demo Farmer',
          mobile: '9876543210',
          aadhaar: '123456789012',
          district: 'Coimbatore',
          landSize: 2.5,
          farmerType: 'Small',
        },
        {
          email: 'retailer@demo.com',
          password: await bcrypt.hash('demo123', 10),
          userType: 'retailer',
          name: 'Demo Retailer',
          mobile: '9876543211',
          businessName: 'Green Mart',
          businessAddress: '123 Market Street, Chennai',
        },
        {
          email: 'consumer@demo.com',
          password: await bcrypt.hash('demo123', 10),
          userType: 'consumer',
          name: 'Demo Consumer',
          mobile: '9876543212',
          address: '456 Main Road, Madurai',
        },
      ];

      for (const u of demoUsers) {
        const id = `${u.userType}-${Date.now()}-${Math.floor(Math.random()*1000)}`;
        await run(
          `INSERT INTO users(id,name,email,mobile,password,userType,aadhaar,district,landSize,farmerType,businessName,businessAddress,address,createdAt)
           VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [id,u.name,u.email,u.mobile,u.password,u.userType,u.aadhaar||null,u.district||null,u.landSize||null,u.farmerType||null,u.businessName||null,u.businessAddress||null,u.address||null,new Date().toISOString()]
        );
      }
    }
  } catch (e) {
    console.warn('Demo users init failed', e.message || e);
  }
})();

/**
 * @route   POST /api/auth/signup
 * @desc    Register new user (farmer, retailer, or consumer)
 * @access  Public
 */
router.post('/signup', async (req, res) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      userType,
      // Farmer specific
      aadhaar,
      district,
      landSize,
      farmerType,
      // Retailer specific
      businessName,
      gstNumber,
      businessAddress,
      // Consumer specific
      address,
    } = req.body;

    // Validate required fields
    if (!name || !email || !mobile || !password || !userType) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Validate user type
    if (!['farmer', 'retailer', 'consumer'].includes(userType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user type'
      });
    }

    // Check if user already exists
    const existing = await get('SELECT * FROM users WHERE email = ? AND userType = ?', [email, userType]);
    if (existing) {
      return res.status(409).json({ success: false, error: 'User already exists with this email and type' });
    }

    // Validate farmer-specific fields
    if (userType === 'farmer') {
      if (!aadhaar || !district || !landSize || !farmerType) {
        return res.status(400).json({
          success: false,
          error: 'Missing required farmer details'
        });
      }
    }

    // Validate retailer-specific fields
    if (userType === 'retailer') {
      if (!businessName || !businessAddress) {
        return res.status(400).json({
          success: false,
          error: 'Missing required business details'
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user object
    const newUser = {
      id: `${userType}-${Date.now()}`,
      name,
      email,
      mobile,
      password: hashedPassword,
      userType,
      createdAt: new Date().toISOString(),
    };

    // Add type-specific fields
    if (userType === 'farmer') {
      newUser.aadhaar = aadhaar;
      newUser.district = district;
      newUser.landSize = parseFloat(landSize);
      newUser.farmerType = farmerType;
    } else if (userType === 'retailer') {
      newUser.businessName = businessName;
      newUser.gstNumber = gstNumber;
      newUser.businessAddress = businessAddress;
    } else if (userType === 'consumer') {
      newUser.address = address;
    }

    // Store user in DB
    await run(
      `INSERT INTO users(id,name,email,mobile,password,userType,aadhaar,district,landSize,farmerType,createdAt)
       VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
      [newUser.id,newUser.name,newUser.email,newUser.mobile,newUser.password,newUser.userType,newUser.aadhaar||null,newUser.district||null,newUser.landSize||null,newUser.farmerType||null,newUser.createdAt]
    );

    // Generate JWT token
    const token = jwt.sign(
      {
        id: newUser.id,
        email: newUser.email,
        userType: newUser.userType,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove password from response
    const userResponse = { ...newUser };
    delete userResponse.password;

    res.status(201).json({ success: true, message: 'User registered successfully', data: { token, user: userResponse } });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to register user',
      message: error.message,
    });
  }
});

/**
 * @route   POST /api/auth/signin
 * @desc    Authenticate user and return token
 * @access  Public
 */
router.post('/signin', async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    // Validate input
    if (!email || !password || !userType) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and user type are required'
      });
    }

    // Find user in DB
    const user = await get('SELECT * FROM users WHERE email = ? AND userType = ?', [email, userType]);
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials or user type' });

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        userType: user.userType,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove password from response
    // Prepare response user object (without password)
    const userResponse = { ...user };
    delete userResponse.password;

    // If farmer, attempt to load associated farmer profile
    if (user.userType === 'farmer' && user.aadhaar) {
      try {
        const farmer = await get('SELECT * FROM farmers WHERE aadhaar = ?', [user.aadhaar]);
        if (farmer) {
          // parse crops
          if (farmer.crops) {
            try { farmer.crops = JSON.parse(farmer.crops); } catch (e) { farmer.crops = []; }
          }
          userResponse.farmerProfile = farmer;
        }
      } catch (e) { /* ignore */ }
    }

    res.json({ success: true, message: 'Sign in successful', data: { token, user: userResponse } });

  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to sign in',
      message: error.message,
    });
  }
});

/**
 * @route   GET /api/auth/verify
 * @desc    Verify JWT token and return user data
 * @access  Private
 */
router.get('/verify', authenticateToken, (req, res) => {
  try {
    (async () => {
      try {
        const user = await get('SELECT * FROM users WHERE email = ? AND userType = ?', [req.user.email, req.user.userType]);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        const userResponse = { ...user };
        delete userResponse.password;
        // attach farmer profile if available
        if (userResponse.userType === 'farmer' && userResponse.aadhaar) {
          try {
            const farmer = await get('SELECT * FROM farmers WHERE aadhaar = ?', [userResponse.aadhaar]);
            if (farmer) {
              try { if (farmer.crops) farmer.crops = JSON.parse(farmer.crops); } catch (e) { farmer.crops = []; }
              userResponse.farmerProfile = farmer;
            }
          } catch (e) { /* ignore */ }
        }
        return res.json({ success: true, data: { user: userResponse } });
      } catch (error) {
        console.error('Verify error:', error);
        return res.status(500).json({ success: false, error: 'Failed to verify token', message: error.message });
      }
    })();

  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to verify token',
      message: error.message,
    });
  }
});

/**
 * @route   POST /api/auth/signout
 * @desc    Sign out user (client-side token removal)
 * @access  Private
 */
router.post('/signout', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Signed out successfully',
  });
});

/**
 * Middleware to authenticate JWT token
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }

    req.user = user;
    next();
  });
}

// Export middleware for use in other routes
router.authenticateToken = authenticateToken;

module.exports = router;
