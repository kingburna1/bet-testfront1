'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const AdminContext = createContext();

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAdminAuth();
  }, []);

  const checkAdminAuth = () => {
    try {
      if (typeof window === 'undefined') {
        setLoading(false);
        return;
      }

      const token = localStorage.getItem('adminToken');
      const adminUser = localStorage.getItem('adminUser');

      console.log('🔍 Checking admin auth...');
      console.log('🔍 Token exists:', !!token);
      console.log('🔍 AdminUser exists:', !!adminUser);

      if (token && adminUser) {
        const parsed = JSON.parse(adminUser);
        console.log('🔍 Parsed admin user:', parsed);
        console.log('🔍 Role:', parsed.role);

        if (parsed.role === 'admin') {
          setAdmin(parsed);
          // Set token in API headers for future requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          console.log('✅ Admin authenticated:', parsed.fullName);
        } else {
          console.log('❌ Not an admin, clearing storage');
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
        }
      } else {
        console.log('❌ No admin token found');
      }
    } catch (error) {
      console.error('Admin auth check error:', error);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    delete api.defaults.headers.common['Authorization'];
    setAdmin(null);
    toast.success('Logged out successfully');
    router.push('/admin/login');
  };

  return (
    <AdminContext.Provider value={{ admin, loading, logout, checkAdminAuth }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);