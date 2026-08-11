import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PaymentModal from './components/PaymentModal';

// Pages
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import CandidateDashboard from './pages/CandidateDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Route guards
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0b0f19' }}>
        <span className="spinner" style={{ width: '40px', height: '40px' }}></span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Main application routing layout
function AppContent() {
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const { user } = useAuth();

  const handleOpenPremium = () => {
    setIsPremiumOpen(true);
  };

  const handleClosePremium = () => {
    setIsPremiumOpen(false);
  };

  return (
    <div className="app-container">
      {/* Centrally controlled sticky navigation */}
      <Navbar onOpenPremium={handleOpenPremium} />

      {/* Pages Container */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home onOpenPremium={handleOpenPremium} />} />
          <Route path="/jobs" element={<Jobs onOpenPremium={handleOpenPremium} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* Candidate Dashboard - Protected */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['candidate']}>
                <CandidateDashboard onOpenPremium={handleOpenPremium} />
              </ProtectedRoute>
            } 
          />

          {/* Admin panel - Protected */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Centrally loaded Checkout payment loader */}
      <PaymentModal isOpen={isPremiumOpen} onClose={handleClosePremium} />

      {/* Modern footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
