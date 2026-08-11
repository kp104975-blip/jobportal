require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors({
  origin: '*', // For development, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser middleware with rawBody preservation
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString();
  }
}));

// Bind routing layers
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Job Portal Server is running smoothly.' });
});

// Setup and start server
const startServer = async () => {
  // Initialize Database
  console.log('Initializing database schema...');
  await initDb();

  app.listen(PORT, () => {
    console.log(`🚀 Job Portal Backend Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('Fatal: Server failed to start:', error);
});
