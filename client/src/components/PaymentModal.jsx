import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Crown, Check, X, ShieldAlert, Sparkles, CreditCard } from 'lucide-react';

export default function PaymentModal({ isOpen, onClose }) {
  const { getAuthHeaders, setPremiumActive, API_BASE_URL } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Simulator State
  const [simulatorData, setSimulatorData] = useState(null);

  if (!isOpen) return null;

  // Load Razorpay Script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckout = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create checkout order.');
      }

      if (data.isMock) {
        // Razorpay is not configured on backend, trigger simulator
        setSimulatorData(data);
        setLoading(false);
        return;
      }

      // Load official script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay SDK. Check your internet connection.');
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: 'CareerSphere Premium',
        description: 'Unlock Premium Jobs & Highlights',
        order_id: data.orderId,
        handler: async function (paymentResponse) {
          try {
            setLoading(true);
            const verifyRes = await fetch(`${API_BASE_URL}/payments/verify-payment`, {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                isMock: false
              })
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.message || 'Payment signature verification failed.');
            }

            setPremiumActive();
            alert('🎉 Congratulations! Your account has been upgraded to Premium.');
            onClose();
          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: '',
          email: ''
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: async function () {
            setLoading(false);
            try {
              await fetch(`${API_BASE_URL}/payments/payment-failed`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ orderId: data.orderId })
              });
            } catch (err) {
              console.error('Error logging cancelled payment:', err);
            }
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleVerifyMock = async () => {
    if (!simulatorData) return;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/payments/verify-payment`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          razorpay_order_id: simulatorData.orderId,
          isMock: true
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Simulated verification failed.');
      }

      setPremiumActive();
      alert('🎉 Success! Account upgraded via Simulated Payment.');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setSimulatorData(null);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel" style={{ background: '#121826', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        {!simulatorData ? (
          <>
            {/* Standard Promotion Layout */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                background: 'rgba(251, 191, 36, 0.15)',
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                boxShadow: '0 0 20px var(--premium-glow)'
              }}>
                <Crown size={32} color="var(--premium-gold)" fill="var(--premium-gold)" />
              </div>
              <h3 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>
                Go <span className="premium-gradient-text">Premium</span>
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Accelerate your job search and stand out to premium employers
              </p>
            </div>

            <ul style={{ listStyle: 'none', margin: '24px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                'Unlock access to high-paying premium jobs',
                'Get priority profile highlighting in applications',
                'Detailed salary and compensation insights',
                'Direct communication channels with recruiters'
              ].map((item, index) => (
                <li key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.95rem' }}>
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.15)',
                    borderRadius: '50%',
                    padding: '2px',
                    color: 'var(--success)'
                  }}>
                    <Check size={14} />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              textAlign: 'center',
              border: '1px solid var(--border-color)',
              marginBottom: '24px'
            }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                One-Time Upgrade
              </span>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', margin: '4px 0' }}>
                ₹999 <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>/ lifetime</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No monthly fees. Lifetime access.</p>
            </div>

            {error && (
              <div style={{
                color: 'var(--danger)',
                background: 'rgba(239, 68, 68, 0.1)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                marginBottom: '16px',
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}>
                {error}
              </div>
            )}

            <button 
              onClick={handleCheckout}
              disabled={loading}
              className="btn btn-premium"
              style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
            >
              {loading ? (
                <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
              ) : (
                <>
                  <CreditCard size={18} />
                  Proceed to Payment
                </>
              )}
            </button>
          </>
        ) : (
          <>
            {/* Sandbox Simulation Mode Gating */}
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
                <Sparkles size={32} color="var(--secondary)" />
              </div>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>
                Simulate Payment
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.4' }}>
                Razorpay key variables are not set in the backend `.env`. We have booted in **Sandbox Simulator Mode**.
              </p>
            </div>

            <div style={{
              background: 'rgba(6, 182, 212, 0.05)',
              border: '1px dashed rgba(6, 182, 212, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              marginBottom: '24px',
              textAlign: 'left'
            }}>
              <strong>Simulated Order Parameters:</strong>
              <div style={{ marginTop: '8px' }}>• Order ID: <code>{simulatorData.orderId}</code></div>
              <div>• Amount: <code>₹999.00</code></div>
              <div>• Gateway status: <code>Mock Sandbox</code></div>
            </div>

            {error && (
              <div style={{
                color: 'var(--danger)',
                background: 'rgba(239, 68, 68, 0.1)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => setSimulatorData(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button 
                onClick={handleVerifyMock}
                disabled={loading}
                className="btn btn-primary"
                style={{ flex: 2, background: 'linear-gradient(135deg, var(--secondary), #0891b2)' }}
              >
                {loading ? (
                  <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
                ) : (
                  'Confirm Simulated Payment'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
