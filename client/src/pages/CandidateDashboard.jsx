import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Calendar, Info, Clock, CheckCircle, XCircle, Crown, CreditCard } from 'lucide-react';

export default function CandidateDashboard({ onOpenPremium }) {
  const { user, getAuthHeaders, API_BASE_URL } = useAuth();
  
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/applications`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch applications.');
      }
      setApplications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Shortlisted':
        return (
          <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <CheckCircle size={12} style={{ marginRight: '4px' }} />
            Shortlisted
          </span>
        );
      case 'Rejected':
        return (
          <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.12)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <XCircle size={12} style={{ marginRight: '4px' }} />
            Rejected
          </span>
        );
      default:
        return (
          <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <Clock size={12} style={{ marginRight: '4px' }} />
            In Review
          </span>
        );
    }
  };

  return (
    <div className="container">
      
      {/* Title block */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Candidate Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name}. Manage your profile and applications.</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2.5fr',
        gap: '30px',
        alignItems: 'start'
      }} className="dashboard-grid">
        
        {/* Left Side: Membership widget */}
        <div className="glass-panel" style={{
          padding: '24px',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center'
        }}>
          {user?.isPremium ? (
            <>
              <div style={{
                background: 'rgba(251, 191, 36, 0.12)',
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                border: '1px solid rgba(251, 191, 36, 0.3)'
              }}>
                <Crown size={28} color="var(--premium-gold)" fill="var(--premium-gold)" />
              </div>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '6px' }}>Premium Active</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4', marginBottom: '16px' }}>
                You have unlimited lifetime access to all standard and premium listings.
              </p>
              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                color: 'var(--success)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 600,
                border: '1px solid rgba(16, 185, 129, 0.15)'
              }}>
                Verified Premium Candidate
              </div>
            </>
          ) : (
            <>
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                border: '1px solid var(--border-color)',
                color: 'var(--text-muted)'
              }}>
                <Briefcase size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '6px' }}>Standard Tier</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4', marginBottom: '20px' }}>
                Upgrade to access premium job postings, salaries, and highlight your applications.
              </p>
              <button 
                onClick={onOpenPremium} 
                className="btn btn-premium" 
                style={{ width: '100%', padding: '10px 16px', display: 'flex', justifyContent: 'center', gap: '8px' }}
              >
                <Crown size={16} />
                Upgrade for ₹999
              </button>
            </>
          )}
        </div>

        {/* Right Side: Submitted Applications */}
        <div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase size={20} color="var(--primary)" />
            Submitted Applications ({applications.length})
          </h2>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <span className="spinner"></span>
            </div>
          ) : error ? (
            <div style={{ color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
              Failed to load applications: {error}
            </div>
          ) : applications.length === 0 ? (
            <div className="glass-panel" style={{
              padding: '40px',
              textAlign: 'center',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-muted)'
            }}>
              <Calendar size={36} style={{ marginBottom: '12px' }} />
              <p>You haven't submitted any job applications yet.</p>
              <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>Once you submit an application on a job listing, it will show up here.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {applications.map((app) => (
                <div key={app.id} className="glass-panel" style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '1.15rem', color: 'white' }}>{app.title}</h3>
                      {app.isPremium === 1 && (
                        <span className="badge badge-premium" style={{ scale: '0.9' }}>
                          <Crown size={10} fill="var(--premium-gold)" />
                          Premium
                        </span>
                      )}
                    </div>
                    <p style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: 500, marginBottom: '8px' }}>
                      {app.company}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                      <span>Location: {app.location}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                    {getStatusBadge(app.status)}
                    <a 
                      href={app.resumeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ fontSize: '0.8rem', color: 'var(--secondary)', textDecoration: 'underline' }}
                    >
                      View Submitted Resume
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
