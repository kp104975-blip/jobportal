import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, Key, HelpCircle } from 'lucide-react';

export default function Register() {
  const { registerUser, verifyRegistrationOTP, resendOtpRequest } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('candidate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // OTP Modal Overlay
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');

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
    setVerificationError('');
    setResendMessage('');

    try {
      await resendOtpRequest(email, 'verification');
      setResendMessage('✓ A new verification code has been sent!');
      setCooldown(60); // 60s cooldown limit
    } catch (err) {
      setVerificationError(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setLoading(true);
    setError('');

    try {
      await registerUser(name, email, password, role);
      // If registration call succeeds, show OTP verification overlay
      setShowOtpModal(true);
    } catch (err) {
      setError(err.message || 'Registration failed. Email might already exist.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otp) return;

    setVerifying(true);
    setVerificationError('');

    try {
      await verifyRegistrationOTP(email, otp);
      alert('🎉 Account registered and verified successfully!');
      setShowOtpModal(false);
      
      // Redirect based on role chosen
      if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/jobs');
      }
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
        maxWidth: '460px',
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
          <UserPlus size={24} color="var(--primary)" />
        </div>

        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Create Account</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '30px' }}>
          Register to view job vacancies and track applications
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
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              <input
                type="text"
                required
                className="form-control"
                style={{ paddingLeft: '44px' }}
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              <input
                type="email"
                required
                className="form-control"
                style={{ paddingLeft: '44px' }}
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              <input
                type="password"
                required
                className="form-control"
                style={{ paddingLeft: '44px' }}
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Account Role</label>
            <select 
              className="form-control" 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              style={{ background: '#131b31' }}
            >
              <option value="candidate">Candidate (Job Seeker)</option>
              <option value="admin">System Administrator</option>
            </select>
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
              'Register & Send OTP'
            )}
          </button>
        </form>

        <p style={{ marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Sign in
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
                We've sent a 6-digit verification code to <strong style={{ color: 'white' }}>{email}</strong>.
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

            <form onSubmit={handleOtpSubmit}>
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
                    'Verify & Create Account'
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
