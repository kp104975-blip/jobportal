const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Otp = require('../models/Otp');
const { generateOTP, sendOTPEmail } = require('../services/emailService');
const { JWT_SECRET } = require('../middleware/authMiddleware');

// SHA-256 helper for hashing OTPs
const hashOTP = (otp) => {
  return crypto.createHash('sha256').update(otp.toString().trim()).digest('hex');
};

// User Registration
const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();
  const userRole = role === 'admin' ? 'admin' : 'candidate';

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      if (existingUser.isVerified === 1) {
        return res.status(400).json({ message: 'Email is already registered and verified.' });
      } else {
        // User exists but not verified - update credentials and send a new OTP
        const hashedPassword = await bcrypt.hash(password, 10);
        existingUser.name = name;
        existingUser.password = hashedPassword;
        existingUser.role = userRole;
        await existingUser.save();
      }
    } else {
      // Create a new unverified user
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new User({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: userRole,
        isPremium: 0,
        isVerified: 0
      });
      await newUser.save();
    }

    // Generate and store Hashed OTP
    const otp = generateOTP();
    const hashedOtp = hashOTP(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any old OTPs for verification
    await Otp.deleteMany({ email: normalizedEmail, purpose: 'verification' });
    
    // Store new OTP
    const newOtp = new Otp({ email: normalizedEmail, otp: hashedOtp, purpose: 'verification', expiresAt });
    await newOtp.save();

    // Send email (transmits raw OTP to user)
    await sendOTPEmail(normalizedEmail, otp, 'verification');

    res.status(200).json({ message: 'OTP sent to your email. Please verify to complete registration.', email: normalizedEmail });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: error.message || 'Failed to register. Please try again.' });
  }
};

// Verify Registration Email OTP
const verifyEmail = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required.' });
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const otpRecord = await Otp.findOne({ email: normalizedEmail, purpose: 'verification' });

    if (!otpRecord) {
      return res.status(400).json({ message: 'No active OTP found. Please request a new code.' });
    }

    if (new Date(otpRecord.expiresAt) < new Date()) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: 'OTP has expired. Please request a new code.' });
    }

    // Hash user input to compare
    const hashedInput = hashOTP(otp);

    if (otpRecord.otp !== hashedInput) {
      otpRecord.wrongAttempts += 1;
      
      if (otpRecord.wrongAttempts >= 5) {
        await Otp.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ 
          message: 'Too many incorrect attempts. This OTP has been locked and invalidated. Please request a new code.' 
        });
      }

      await otpRecord.save();
      return res.status(400).json({ 
        message: `Invalid OTP. You have ${5 - otpRecord.wrongAttempts} attempts remaining.` 
      });
    }

    // Update user status to verified
    await User.updateOne({ email: normalizedEmail }, { isVerified: 1 });
    // Delete the verified OTP
    await Otp.deleteOne({ _id: otpRecord._id });

    // Retrieve user details to generate JWT
    const user = await User.findOne({ email: normalizedEmail }, { password: 0 });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, isPremium: user.isPremium },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Email verified successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isPremium: user.isPremium
      }
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ message: error.message || 'Failed to verify OTP. Please try again.' });
  }
};

// Login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    if (user.isVerified === 0) {
      // Trigger new OTP for verification if user exists but is unverified
      const otp = generateOTP();
      const hashedOtp = hashOTP(otp);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      
      await Otp.deleteMany({ email: normalizedEmail, purpose: 'verification' });
      const newOtp = new Otp({ email: normalizedEmail, otp: hashedOtp, purpose: 'verification', expiresAt });
      await newOtp.save();
      
      await sendOTPEmail(normalizedEmail, otp, 'verification');

      return res.status(403).json({
        message: 'Account not verified. A verification OTP has been sent to your email.',
        requiresVerification: true,
        email: normalizedEmail
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, isPremium: user.isPremium },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isPremium: user.isPremium
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message || 'Server error during login. Please try again.' });
  }
};

// Forgot Password OTP Trigger
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: 'No user registered with this email address.' });
    }

    const otp = generateOTP();
    const hashedOtp = hashOTP(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.deleteMany({ email: normalizedEmail, purpose: 'reset' });
    const newOtp = new Otp({ email: normalizedEmail, otp: hashedOtp, purpose: 'reset', expiresAt });
    await newOtp.save();

    await sendOTPEmail(normalizedEmail, otp, 'reset');

    res.status(200).json({ message: 'Password reset OTP sent to your email.', email: normalizedEmail });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: error.message || 'Failed to process forgot password request.' });
  }
};

// Reset Password with OTP Verification
const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: 'All fields (email, otp, and newPassword) are required.' });
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const otpRecord = await Otp.findOne({ email: normalizedEmail, purpose: 'reset' });

    if (!otpRecord) {
      return res.status(400).json({ message: 'No active password recovery codes found. Please request a new one.' });
    }

    if (new Date(otpRecord.expiresAt) < new Date()) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: 'OTP has expired. Please request a new recovery link.' });
    }

    const hashedInput = hashOTP(otp);

    if (otpRecord.otp !== hashedInput) {
      otpRecord.wrongAttempts += 1;
      
      if (otpRecord.wrongAttempts >= 5) {
        await Otp.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ 
          message: 'Too many incorrect attempts. This recovery code has been locked. Please request a new recovery OTP.' 
        });
      }

      await otpRecord.save();
      return res.status(400).json({ 
        message: `Invalid OTP. You have ${5 - otpRecord.wrongAttempts} attempts remaining.` 
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.updateOne({ email: normalizedEmail }, { password: hashedPassword });
    await Otp.deleteOne({ _id: otpRecord._id });

    res.status(200).json({ message: 'Password reset successfully. You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: error.message || 'Failed to reset password. Please try again.' });
  }
};

// Resend OTP with Rate Limit check (60-second cooldown)
const resendOtp = async (req, res) => {
  const { email, purpose } = req.body; // purpose: 'verification' or 'reset'

  if (!email || !purpose || !['verification', 'reset'].includes(purpose)) {
    return res.status(400).json({ message: 'Email and valid purpose (verification, reset) are required.' });
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  try {
    // 1. Confirm user exists (and is not already verified if purpose is verification)
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: 'No user registered with this email address.' });
    }

    if (purpose === 'verification' && user.isVerified === 1) {
      return res.status(400).json({ message: 'Email address is already verified.' });
    }

    // 2. Check for recent OTP to enforce 60-second cooldown
    const existingOtp = await Otp.findOne({ email: normalizedEmail, purpose });
    if (existingOtp) {
      const timePassedSeconds = Math.floor((Date.now() - new Date(existingOtp.createdAt).getTime()) / 1000);
      if (timePassedSeconds < 60) {
        return res.status(429).json({ 
          message: `Please wait ${60 - timePassedSeconds} seconds before requesting a new OTP.`,
          cooldownRemaining: 60 - timePassedSeconds
        });
      }
    }

    // 3. Generate and store new Hashed OTP
    const otp = generateOTP();
    const hashedOtp = hashOTP(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete old OTPs
    await Otp.deleteMany({ email: normalizedEmail, purpose });

    const newOtp = new Otp({ email: normalizedEmail, otp: hashedOtp, purpose, expiresAt });
    await newOtp.save();

    // 4. Send email
    await sendOTPEmail(normalizedEmail, otp, purpose);

    res.status(200).json({ message: 'A new OTP has been dispatched to your email address.' });
  } catch (error) {
    console.error('Error during OTP resend:', error);
    res.status(500).json({ message: error.message || 'Failed to resend OTP. Please try again.' });
  }
};

module.exports = {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
  resendOtp
};
