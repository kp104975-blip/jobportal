const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true, 
    lowercase: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    required: true, 
    default: 'candidate', 
    enum: ['candidate', 'admin'] 
  },
  isPremium: { 
    type: Number, 
    default: 0 // 0 = standard, 1 = premium
  },
  isVerified: { 
    type: Number, 
    default: 0 // 0 = unverified, 1 = verified
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('User', userSchema);
