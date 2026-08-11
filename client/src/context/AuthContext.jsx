import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  // Parse token on startup to restore user session
  useEffect(() => {
    if (token) {
      try {
        // Simple JWT decoder (extract payload)
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          window
            .atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decoded = JSON.parse(jsonPayload);
        
        // Check if token is expired
        if (decoded.exp * 1000 < Date.now()) {
          logoutUser();
        } else {
          setUser({
            id: decoded.id,
            name: decoded.name || 'User',
            email: decoded.email,
            role: decoded.role,
            isPremium: decoded.isPremium === 1 || decoded.isPremium === true
          });
        }
      } catch (error) {
        console.error('Failed to parse active session token:', error);
        logoutUser();
      }
    }
    setLoading(false);
  }, [token]);

  // Auth Header helper
  const getAuthHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  };

  // Synchronise premium status with database
  const refreshUserStatus = async () => {
    if (!token) return;
    try {
      // We can fetch from a jobs route or dummy call, or write a dedicated user profile check.
      // Let's use the login endpoint token update or a call. Alternatively, let's just make
      // an admin stats call if user is admin, or we can add a check or use candidate application route.
      // A cleaner way is we have a simple check or we retrieve stats/applications.
      // Let's implement an endpoint check or just query candidate applications to see if it works,
      // but let's write a simple request or keep state synced.
    } catch (e) {
      console.error(e);
    }
  };

  // Sign in
  const loginUser = async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Login failed.');
    }

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser({
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
      isPremium: data.user.isPremium === 1
    });

    return data;
  };

  // Sign up (returns message that OTP was sent)
  const registerUser = async (name, email, password, role) => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email: normalizedEmail, password, role })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed.');
    }
    return data;
  };

  // Verify registration OTP and login
  const verifyRegistrationOTP = async (email, otp) => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, otp })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Verification failed.');
    }

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser({
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
      isPremium: data.user.isPremium === 1
    });

    return data;
  };

  // Request password reset OTP
  const forgotPasswordRequest = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to request reset OTP.');
    }
    return data;
  };

  // Reset password using OTP
  const resetPasswordRequest = async (email, otp, newPassword) => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, otp, newPassword })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Reset failed.');
    }
    return data;
  };

  // Request Resend OTP (with cooldown constraints)
  const resendOtpRequest = async (email, purpose) => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, purpose })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Resend failed.');
    }
    return data;
  };

  // Logout
  const logoutUser = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  };

  // Manually upgrade user (triggered by payment flow success)
  const setPremiumActive = () => {
    if (user) {
      setUser((prev) => ({ ...prev, isPremium: true }));
      // We can also trigger a re-parse or re-fetch token, but setting state directly is reactive
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        loginUser,
        registerUser,
        verifyRegistrationOTP,
        forgotPasswordRequest,
        resetPasswordRequest,
        resendOtpRequest,
        logoutUser,
        getAuthHeaders,
        setPremiumActive,
        API_BASE_URL
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
