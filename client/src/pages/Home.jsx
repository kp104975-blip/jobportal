import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ArrowRight, ShieldCheck, Zap, Sparkles, Building } from 'lucide-react';

export default function Home({ onOpenPremium }) {
  return (
    <div className="container">
      {/* Hero Section */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        padding: '60px 0 80px 0',
        position: 'relative'
      }}>
        {/* Glow behind logo */}
        <div style={{
          position: 'absolute',
          top: '20px',
          width: '200px',
          height: '200px',
          background: 'rgba(99, 102, 241, 0.15)',
          filter: 'blur(80px)',
          borderRadius: '50%',
          zIndex: -1
        }} />

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(99, 102, 241, 0.08)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          borderRadius: '50px',
          padding: '6px 16px',
          fontSize: '0.85rem',
          fontWeight: 600,
          color: 'var(--primary)',
          marginBottom: '24px'
        }}>
          <Sparkles size={14} />
          <span>The Next Generation Job Ecosystem</span>
        </div>

        <h1 style={{
          fontSize: '3.6rem',
          lineHeight: '1.1',
          fontWeight: 800,
          marginBottom: '20px',
          maxWidth: '800px'
        }}>
          Discover Gated Careers & <span className="gradient-text">Unlock Your Potential</span>
        </h1>

        <p style={{
          fontSize: '1.2rem',
          color: 'var(--text-muted)',
          maxWidth: '600px',
          lineHeight: '1.6',
          marginBottom: '36px'
        }}>
          Connect with top-tier organizations. Get exclusive access to verified, premium salary listings and stand out with highlighted candidate profiles.
        </p>

        <div style={{
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <Link to="/jobs" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
            Explore Jobs
            <ArrowRight size={18} />
          </Link>
          <button 
            onClick={onOpenPremium}
            className="btn btn-premium" 
            style={{ padding: '14px 28px', fontSize: '1rem' }}
          >
            Go Premium Now
          </button>
        </div>
      </div>

      {/* Stats Counter Section */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '30px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '30px',
        textAlign: 'center',
        marginBottom: '80px'
      }}>
        {[
          { num: '5,000+', label: 'Active Jobs', desc: 'Updated daily' },
          { num: '85%', label: 'Placement Rate', desc: 'Of premium candidates' },
          { num: '300+', label: 'Premium Listings', desc: 'Locked verified pay' },
          { num: '₹18 LPA+', label: 'Average Salary', desc: 'On premium tracks' }
        ].map((stat, index) => (
          <div key={index} style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            <div style={{
              fontSize: '2.2rem',
              fontWeight: 800,
              background: index % 2 === 0 
                ? 'linear-gradient(135deg, var(--primary), var(--secondary))'
                : 'linear-gradient(135deg, var(--premium-gold), var(--premium-gold-dark))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              {stat.num}
            </div>
            <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'white' }}>{stat.label}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{stat.desc}</div>
          </div>
        ))}
      </div>

      {/* Features Spotlight */}
      <div style={{ marginBottom: '80px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.2rem', marginBottom: '16px' }}>
          Why Choose <span className="gradient-text">CareerSphere</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 48px auto' }}>
          Our job portal leverages advanced verification protocols to connect premium talent with validated hiring budgets.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '30px'
        }}>
          {[
            {
              icon: <Zap size={24} color="var(--primary)" />,
              title: 'Instant Email OTP Verification',
              desc: 'High-security OTP validations during login & registration safeguard candidate accounts and prevent profile spoofing.'
            },
            {
              icon: <Sparkles size={24} color="var(--premium-gold)" />,
              title: 'Premium Job Gating',
              desc: 'Premium tiers unlock access to high-budget positions, secret company locations, and verified salary breakdowns.'
            },
            {
              icon: <Building size={24} color="var(--secondary)" />,
              title: 'Razorpay Payment Flow',
              desc: 'Seamless subscription flows transfer user payments instantly. Upgrade securely and unlock career highlights.'
            }
          ].map((feat, index) => (
            <div 
              key={index}
              className="glass-panel glass-panel-hover"
              style={{
                borderRadius: 'var(--radius-md)',
                padding: '30px',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                transition: 'var(--transition)'
              }}
            >
              <div style={{
                background: 'rgba(255, 255, 255, 0.04)',
                borderRadius: '10px',
                width: '48px',
                height: '48px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-color)'
              }}>
                {feat.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', color: 'white' }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
