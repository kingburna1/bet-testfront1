'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const checkAuth = useCallback(async () => {
    if (typeof window === 'undefined') {
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/users/me');
      setUser(data.data);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  async function login(email, password) {
    try {
      const { data } = await api.post('/users/login', { email, password });
      localStorage.setItem('token', data.data.token);
      await checkAuth();
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    }
  }

  async function register(userData) {
    try {
      console.log('🔵 Attempting registration with:', userData);
      console.log('🔵 API URL:', process.env.NEXT_PUBLIC_API_URL);
      
      const { data } = await api.post('/users/register', userData);
      
      console.log('✅ Registration response:', data);
      
      toast.success('Registration successful! Please check your email for OTP.');
      
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('verifyEmail', userData.email);
      }
      
      router.push('/verify-otp');
    } catch (error) {
      console.error('❌ Registration error:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      
      toast.error(error.response?.data?.message || 'Registration failed');
      throw error;
    }
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out successfully');
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);