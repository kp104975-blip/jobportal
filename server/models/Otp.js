const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true,
    trim: true,
    lowercase: true
  },
  otp: { 
    type: String, 
    required: true // Store hashed OTP
  },
  purpose: { 
    type: String, 
    required: true, 
    enum: ['verification', 'reset'] 
  },
  wrongAttempts: {
    type: Number,
    required: true,
    default: 0
  },
  expiresAt: { 
    type: Date, 
    required: true 
  },
  createdAt: {
    type: Date,
    required: true,
    default: Date.now
  }
});

module.exports = mongoose.model('Otp', otpSchema);
