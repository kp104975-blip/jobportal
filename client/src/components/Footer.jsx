import React from 'react';
import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--bg-surface)',
      borderTop: '1px solid var(--border-color)',
      padding: '40px 0',
      marginTop: 'auto',
      fontSize: '0.9rem',
      color: 'var(--text-muted)'
    }}>
      <div className="container" style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: '30px'
      }}>
        {/* Info Column */}
        <div style={{ flex: '1 1 300px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              borderRadius: '8px',
              padding: '6px',
              display: 'flex'
            }}>
              <Briefcase size={16} color="white" />
            </div>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white' }}>CareerSphere</span>
          </div>
          <p style={{ maxWidth: '280px', lineHeight: 1.6 }}>
            Connecting talented professionals with outstanding companies worldwide. Explore premium listings and accelerate your career.
          </p>
        </div>

        {/* Links Column */}
        <div>
          <h4 style={{ color: 'white', marginBottom: '16px', fontWeight: 600 }}>Explore</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><a href="/jobs" style={{ hover: { color: 'white' } }}>Browse All Jobs</a></li>
            <li><a href="/jobs?filter=premium">Premium Listings</a></li>
            <li><a href="/jobs?filter=remote">Remote Positions</a></li>
          </ul>
        </div>

        {/* Support Column */}
        <div>
          <h4 style={{ color: 'white', marginBottom: '16px', fontWeight: 600 }}>Support</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><a href="#">Help Center</a></li>
            <li><a href="#">Privacy Policy</a></li>
            <li><a href="#">Terms of Service</a></li>
          </ul>
        </div>
      </div>

      <hr style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '30px 0' }} />

      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '15px',
        alignItems: 'center'
      }}>
        <p>&copy; {new Date().getFullYear()} CareerSphere. All rights reserved.</p>
        <p style={{ fontSize: '0.8rem' }}>
          Payments secured via <span style={{ color: '#06b6d4', fontWeight: 600 }}>Razorpay</span>
        </p>
      </div>
    </footer>
  );
}
