const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const db = require('./models');
const authRoutes = require('./routes/auth');
const webhookRoutes = require('./routes/webhooks');
const messageRoutes = require('./routes/messages');
const contactRoutes = require('./routes/contacts');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
// CORS configuration for production
const corsOptions = {
  origin: process.env.FRONTEND_URL || process.env.RAILWAY_STATIC_URL || 'http://localhost:3001',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Database sync and server start
const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync database models
    await db.sequelize.sync({ alter: true });
    console.log('Database models synchronized.');
    
    // Create super admin if it doesn't exist
    await createSuperAdmin();
    
    app.listen(PORT, () => {
      console.log(`ReGenAI server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};

// Create super admin function
const createSuperAdmin = async () => {
  try {
    const { User } = db;
    const superAdminExists = await User.findOne({ 
      where: { username: process.env.SUPERADMIN_USERNAME || 'superadmin' } 
    });
    
    if (!superAdminExists) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('AKJASH@#2!32', parseInt(process.env.BCRYPT_ROUNDS) || 12);
      
      await User.create({
        username: process.env.SUPERADMIN_USERNAME || 'superadmin',
        email: process.env.SUPERADMIN_EMAIL || 'superadmin@regenai.com',
        password_hash: hashedPassword,
        role: 'superadmin',
        is_active: true
      });
      
      console.log('Super admin account created successfully');
    }
  } catch (error) {
    console.error('Error creating super admin:', error);
  }
};

startServer();

module.exports = app;