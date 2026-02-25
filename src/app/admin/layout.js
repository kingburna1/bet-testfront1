'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { AdminProvider, useAdmin } from '@/context/adminContext';
import { Toaster } from 'react-hot-toast';

function AdminLayoutInner({ children }) {
  const { admin, loading } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    console.log('🔍 Layout check - admin:', admin, 'loading:', loading, 'path:', pathname);
    
    if (!loading && !admin && pathname !== '/admin/login') {
      console.log('❌ No admin, redirecting to login');
      router.replace('/admin/login');
    }
    
    if (!loading && admin && pathname === '/admin/login') {
      console.log('✅ Admin exists, redirecting to dashboard');
      router.replace('/admin/dashboard');
    }
  }, [admin, loading, pathname, router]);

  // Show loading spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: '#0f0c29' }}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto mb-4"></div>
          <div className="text-white">Loading...</div>
        </div>
      </div>
    );
  }

  // Show login page
  if (!admin || pathname === '/admin/login') {
    return <>{children}</>;
  }

  const navItems = [
    { href: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { href: '/admin/sports', icon: '🏅', label: 'Sports' },
    { href: '/admin/categories', icon: '📁', label: 'Categories' },
    { href: '/admin/matches', icon: '⚽', label: 'Matches' },
    { href: '/admin/users', icon: '👥', label: 'Users' },
    { href: '/admin/bets', icon: '🎰', label: 'Bets' },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: '#0f0f1a' }}>
      {/* Sidebar */}
      <aside className="w-64 flex flex-col fixed h-full" style={{
        background: 'linear-gradient(180deg, #1a1a2e, #16213e)',
        borderRight: '1px solid rgba(255,255,255,0.05)'
      }}>
        {/* Logo */}
        <div className="p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
              <span className="text-lg">⚡</span>
            </div>
            <div>
              <div className="text-white font-bold text-sm">Burna Nation</div>
              <div className="text-xs" style={{ color: '#f093fb' }}>Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200"
                style={{
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(240,147,251,0.2), rgba(245,87,108,0.2))'
                    : 'transparent',
                  color: isActive ? '#f093fb' : '#8892a4',
                  border: isActive
                    ? '1px solid rgba(240,147,251,0.3)'
                    : '1px solid transparent',
                }}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Admin Info */}
        <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
              {admin?.fullName?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-sm font-medium truncate">{admin?.fullName}</div>
              <div className="text-xs" style={{ color: '#f093fb' }}>Administrator</div>
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('adminToken');
              localStorage.removeItem('adminUser');
              delete api.defaults.headers.common['Authorization'];
              router.push('/admin/login');
            }}
            className="w-full py-2 px-4 rounded-xl text-sm font-medium transition-all duration-200"
            style={{
              background: 'rgba(245,87,108,0.15)',
              color: '#f5576c',
              border: '1px solid rgba(245,87,108,0.3)'
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content - offset by sidebar width */}
      <main className="flex-1 ml-64 overflow-auto">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <AdminProvider>
      <Toaster position="top-right" />
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminProvider>
  );
}