const nodemailer = require('nodemailer');
const { Resend } = require('resend');

// Generate a random 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send email helper
const sendOTPEmail = async (email, otp, purpose) => {
  const subject = purpose === 'verification' ? 'Verify your CareerSphere Account' : 'Reset your CareerSphere Password';
  
  const text = `Hello,

Your One Time Password (OTP) for account ${purpose === 'verification' ? 'verification' : 'password reset'} is:

👉 ${otp} 👈

This OTP will expire in 10 minutes. If you did not request this, please ignore this email.

Best regards,
The CareerSphere Team`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff; color: #333333;">
      <h2 style="color: #6366f1; text-align: center; margin-bottom: 5px;">CareerSphere</h2>
      <p style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 0;">Verified Gated Careers</p>
      <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-bottom: 20px;">
      <p>Hello,</p>
      <p>Please use the following One Time Password (OTP) to complete your <strong>${purpose === 'verification' ? 'account registration' : 'password reset'}</strong>:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #4f46e5; background-color: #f3f4f6; padding: 10px 20px; border-radius: 6px; border: 1px dashed #6366f1;">
          ${otp}
        </span>
      </div>
      <p style="color: #ef4444; font-size: 13px; font-weight: 500;">This OTP is valid for 10 minutes. Do not share this code with anyone.</p>
      <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-top: 20px; margin-bottom: 20px;">
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">This is an automated message, please do not reply directly to this email.</p>
    </div>
  `;

  // Normalize recipient email address
  const recipientEmail = email.trim().toLowerCase();

  // 1. Try Resend Service if key exists in env
  if (process.env.RESEND_API_KEY) {
    console.log(`Attempting to send email via Resend API to: ${recipientEmail}...`);
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const result = await resend.emails.send({
        from: 'onboarding@resend.dev', // Resend sandbox requires onboarding@resend.dev as from address
        to: recipientEmail,
        subject: subject,
        html: html,
        text: text
      });

      if (result.error) {
        console.error('Resend API error:', result.error);
        throw new Error(`Resend email delivery failed: ${result.error.message || JSON.stringify(result.error)}`);
      }

      console.log(`OTP Email sent successfully via Resend API to ${recipientEmail}`);
      return true;
    } catch (error) {
      console.error('Resend dispatch failed:', error);
      // Re-throw to prevent silent fallback to simulation logs
      throw new Error(`Email delivery failed via Resend: ${error.message}`);
    }
  }

  // 2. Try Nodemailer SMTP if credentials exist in env
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    console.log(`Attempting to send email via SMTP to: ${recipientEmail}...`);
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: `"CareerSphere" <${process.env.EMAIL_USER}>`,
        to: recipientEmail,
        subject: subject,
        text: text,
        html: html,
      });

      console.log(`OTP Email sent successfully via SMTP to ${recipientEmail}`);
      return true;
    } catch (error) {
      console.error('SMTP email dispatch failed:', error);
      // Re-throw to prevent silent fallback
      throw new Error(`Email delivery failed via SMTP: ${error.message}`);
    }
  }

  // 3. Throw error if no email configurations are set up
  throw new Error('Email configurations are missing. Please configure RESEND_API_KEY or SMTP credentials in your .env file.');
};

module.exports = {
  generateOTP,
  sendOTPEmail,
};
