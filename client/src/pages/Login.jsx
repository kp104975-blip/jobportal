import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, Key, HelpCircle } from 'lucide-react';

export default function Login() {
  const { loginUser, verifyRegistrationOTP, resendOtpRequest } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // OTP Verification Modal state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [otpSentEmail, setOtpSentEmail] = useState('');

  // Resend OTP Cooldown States
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  // Timer countdown hook
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResendOtp = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setVerificationError('');
    setResendMessage('');

    try {
      await resendOtpRequest(otpSentEmail, 'verification');
      setResendMessage('✓ New verification code sent!');
      setCooldown(60); // 60s cooldown limit
    } catch (err) {
      setVerificationError(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError('');

    try {
      const data = await loginUser(email, password);
      // Success: check user role and redirect
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/jobs');
      }
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes('not verified')) {
        // Intercept unverified account status
        setOtpSentEmail(email);
        setShowOtpModal(true);
      } else {
        setError(err.message || 'Invalid email or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerifySubmit = async (e) => {
    e.preventDefault();
    if (!otp) return;

    setVerifying(true);
    setVerificationError('');

    try {
      await verifyRegistrationOTP(otpSentEmail, otp);
      alert('🎉 Verification successful! Logged in.');
      setShowOtpModal(false);
      navigate('/jobs');
    } catch (err) {
      setVerificationError(err.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="container" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 0 80px 0'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '440px',
        padding: '40px',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        textAlign: 'center'
      }}>
        <div style={{
          background: 'rgba(99, 102, 241, 0.1)',
          width: '50px',
          height: '50px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px auto'
        }}>
          <LogIn size={24} color="var(--primary)" />
        </div>

        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Welcome Back</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '30px' }}>
          Sign in to access your dashboard & apply for jobs
        </p>

        {error && (
          <div style={{
            color: 'var(--danger)',
            background: 'rgba(239, 68, 68, 0.1)',
            padding: '12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            marginBottom: '20px',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            textAlign: 'left'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              <input
                type="email"
                required
                className="form-control"
                style={{ paddingLeft: '44px' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Password</label>
              <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>
                Forgot Password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              <input
                type="password"
                required
                className="form-control"
                style={{ paddingLeft: '44px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '12px', marginTop: '24px' }}
          >
            {loading ? (
              <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <p style={{ marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Register here
          </Link>
        </p>
      </div>

      {/* OTP Verification Modal Overlay */}
      {showOtpModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: '#121826' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                background: 'rgba(6, 182, 212, 0.15)',
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto'
              }}>
                <Key size={30} color="var(--secondary)" />
              </div>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Verify Your Email</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                We've sent a 6-digit verification code to <strong style={{ color: 'white' }}>{otpSentEmail}</strong>.
              </p>
            </div>

            {verificationError && (
              <div style={{
                color: 'var(--danger)',
                background: 'rgba(239, 68, 68, 0.1)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                marginBottom: '16px',
                border: '1px solid rgba(239, 68, 68, 0.15)'
              }}>
                {verificationError}
              </div>
            )}

            <form onSubmit={handleOtpVerifySubmit}>
              <div className="form-group">
                <label className="form-label">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  className="form-control"
                  style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '8px', padding: '12px' }}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid var(--border-color)'
              }}>
                <HelpCircle size={16} style={{ flexShrink: 0 }} />
                <span>If you don\'t have SMTP credentials set up in the backend <code>.env</code> file, check the <strong>Node.js terminal console</strong> output where the OTP was printed!</span>
              </div>

              {/* Resend Cooldown UI */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <button
                  type="button"
                  disabled={cooldown > 0 || resending}
                  onClick={handleResendOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: cooldown > 0 ? 'var(--text-muted)' : 'var(--secondary)',
                    fontWeight: 600,
                    cursor: cooldown > 0 ? 'not-allowed' : 'pointer',
                    fontSize: '0.9rem'
                  }}
                >
                  {resending ? 'Sending...' : (cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP')}
                </button>
                {resendMessage && <span style={{ color: 'var(--success)', fontSize: '0.85rem' }}>{resendMessage}</span>}
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowOtpModal(false)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={verifying}
                  className="btn btn-primary" 
                  style={{ flex: 2 }}
                >
                  {verifying ? (
                    <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
                  ) : (
                    'Verify & Sign In'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
