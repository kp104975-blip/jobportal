import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HelpCircle, Mail, Lock, Key, CheckCircle } from 'lucide-react';

export default function ForgotPassword() {
  const { forgotPasswordRequest, resetPasswordRequest, resendOtpRequest } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1 = Enter Email, 2 = Enter OTP & New Password

  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  // Resend OTP Cooldown States
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  // Countdown timer hook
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
    setError('');
    setResendMessage('');

    try {
      await resendOtpRequest(email, 'reset');
      setResendMessage('✓ A new recovery code has been sent!');
      setCooldown(60); // 60s cooldown limit
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');

    try {
      await forgotPasswordRequest(email);
      alert('🔑 Reset OTP sent to your email. Check your inbox (or server logs).');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to request reset. Email might not exist.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await resetPasswordRequest(email, otp, newPassword);
      setResetSuccess(true);
    } catch (err) {
      setError(err.message || 'Verification or password update failed.');
    } finally {
      setLoading(false);
    }
  };

  if (resetSuccess) {
    return (
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '40px', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', margin: '0 auto 20px auto', display: 'flex', justifyContent: 'center' }}>
            <CheckCircle size={32} color="var(--success)" style={{ alignSelf: 'center' }} />
          </div>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Password Reset Complete</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: '1.5' }}>
            Your password has been successfully updated. You can now log in using your new credentials.
          </p>
          <Link to="/login" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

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
          background: 'rgba(251, 191, 36, 0.1)',
          width: '50px',
          height: '50px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px auto'
        }}>
          <Key size={24} color="var(--premium-gold)" />
        </div>

        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Reset Password</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '30px' }}>
          {step === 1 
            ? 'Enter your email below to receive a secure recovery code'
            : 'Enter the recovery OTP and configure your new password'
          }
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

        {step === 1 ? (
          /* Step 1: Request OTP Form */
          <form onSubmit={handleSendOtp}>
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

            <button 
              type="submit" 
              disabled={loading} 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '12px', marginTop: '16px' }}
            >
              {loading ? (
                <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
              ) : (
                'Send Recovery Code'
              )}
            </button>
          </form>
        ) : (
          /* Step 2: Input OTP & Reset Password Form */
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label className="form-label">Enter 6-Digit OTP</label>
              <input
                type="text"
                maxLength={6}
                required
                className="form-control"
                style={{ textAlign: 'center', fontSize: '1.4rem', letterSpacing: '6px' }}
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                <input
                  type="password"
                  required
                  className="form-control"
                  style={{ paddingLeft: '44px' }}
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                <input
                  type="password"
                  required
                  className="form-control"
                  style={{ paddingLeft: '44px' }}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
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
              border: '1px solid var(--border-color)',
              textAlign: 'left'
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

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button 
                type="button" 
                onClick={() => setStep(1)} 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
              >
                Back
              </button>
              <button 
                type="submit" 
                disabled={loading} 
                className="btn btn-primary" 
                style={{ flex: 2 }}
              >
                {loading ? (
                  <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
                ) : (
                  'Reset Password'
                )}
              </button>
            </div>
          </form>
        )}

        <p style={{ marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Back to{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
