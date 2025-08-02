const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const kycRoutes = require('./routes/kyc');
const contractRoutes = require('./routes/contracts');
const grievanceRoutes = require('./routes/grievances');
const walletRoutes = require('./routes/wallet');
const paymentRoutes = require('./routes/payments');
const emailRoutes = require('./routes/email');

// Import middleware
const { authenticateToken } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com'] 
    : ['http://localhost:3000', 'http://192.168.29.16:8081', 'exp://192.168.29.16:8081'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Test endpoint for frontend connection
app.get('/api/test-connection', (req, res) => {
  res.json({
    success: true,
    message: 'Frontend-Backend connection successful!',
    data: {
      backend: 'FairPay Backend',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      endpoints: {
        auth: '/api/auth',
        jobs: '/api/jobs',
        profile: '/api/profile',
        applications: '/api/applications',
        kyc: '/api/kyc',
        contracts: '/api/contracts',
        grievances: '/api/grievances',
        wallet: '/api/wallet',
        payments: '/api/payments',
        email: '/api/email'
      }
    }
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', authenticateToken, profileRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', authenticateToken, applicationRoutes);
app.use('/api/kyc', authenticateToken, kycRoutes);
app.use('/api/contracts', authenticateToken, contractRoutes);
app.use('/api/grievances', authenticateToken, grievanceRoutes);
app.use('/api/wallet', authenticateToken, walletRoutes);
app.use('/api/payments', authenticateToken, paymentRoutes);
app.use('/api/email', emailRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler.errorHandler);

module.exports = app; 