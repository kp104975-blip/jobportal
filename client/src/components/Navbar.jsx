import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, User, LogOut, Crown, Menu, X, Shield } from 'lucide-react';

export default function Navbar({ onOpenPremium }) {
  const { user, isAuthenticated, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
    setIsOpen(false);
  };

  return (
    <nav className="glass-panel" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderBottom: '1px solid var(--border-color)',
      padding: '16px 0',
      marginBottom: '24px'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            borderRadius: '10px',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 10px var(--primary-glow)'
          }}>
            <Briefcase size={20} color="white" />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800 }} className="gradient-text">
            CareerSphere
          </span>
        </Link>

        {/* Mobile menu toggle */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            display: 'none' // will override in media query
          }}
          className="menu-toggle-btn"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Desktop Menu links */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px'
        }} className={`nav-links ${isOpen ? 'active' : ''}`}>
          <Link to="/jobs" style={{ fontWeight: 500, fontSize: '0.95rem' }} className="nav-item">
            Explore Jobs
          </Link>

          {isAuthenticated ? (
            <>
              {user.role === 'admin' ? (
                <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }} className="nav-item text-primary">
                  <Shield size={16} color="var(--primary)" />
                  Admin Panel
                </Link>
              ) : (
                <>
                  <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }} className="nav-item">
                    <User size={16} />
                    My Applications
                  </Link>

                  {user.isPremium ? (
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: 'var(--premium-gold)',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      background: 'rgba(251, 191, 36, 0.12)',
                      padding: '6px 12px',
                      borderRadius: '50px',
                      border: '1px solid rgba(251, 191, 36, 0.25)'
                    }}>
                      <Crown size={16} fill="var(--premium-gold)" />
                      Premium Account
                    </span>
                  ) : (
                    <button 
                      onClick={onOpenPremium}
                      className="btn btn-premium" 
                      style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                    >
                      <Crown size={14} />
                      Go Premium
                    </button>
                  )}
                </>
              )}

              <button 
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Basic Mobile Responsive styles inserted directly */}
      <style>{`
        @media (max-width: 768px) {
          .menu-toggle-btn {
            display: block !important;
          }
          .nav-links {
            display: none !important;
            flex-direction: column;
            position: absolute;
            top: 73px;
            left: 0;
            width: 100%;
            background: rgba(11, 15, 25, 0.95);
            backdrop-filter: blur(20px);
            padding: 24px;
            border-bottom: 1px solid var(--border-color);
            gap: 20px !important;
            align-items: flex-start !important;
          }
          .nav-links.active {
            display: flex !important;
          }
        }
      `}</style>
    </nav>
  );
}
