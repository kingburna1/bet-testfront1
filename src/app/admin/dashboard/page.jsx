'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

function StatCard({ icon, label, value, color }) {
  return (
    <div className="rounded-2xl p-6" style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)'
    }}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style={{ background: `${color}20` }}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm" style={{ color: '#8892a4' }}>{label}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // ✅ Get token from localStorage
      const token = localStorage.getItem('adminToken');
      
      console.log('🔍 Token for stats:', token ? 'exists' : 'MISSING');
      
      if (!token) {
        toast.error('No admin token found. Please login again.');
        setLoading(false);
        return;
      }

      const { data } = await api.get('/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('✅ Stats loaded:', data);
      setStats(data.data);
    } catch (error) {
      console.error('❌ Stats error:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { icon: '👥', label: 'Total Users', value: stats?.totalUsers ?? 0, color: '#60a5fa' },
    { icon: '🏅', label: 'Total Sports', value: stats?.totalSports ?? 0, color: '#34d399' },
    { icon: '📁', label: 'Categories', value: stats?.totalCategories ?? 0, color: '#a78bfa' },
    { icon: '⚽', label: 'Total Matches', value: stats?.totalMatches ?? 0, color: '#fbbf24' },
    { icon: '🔴', label: 'Live Matches', value: stats?.liveMatches ?? 0, color: '#f87171' },
    { icon: '🎰', label: 'Total Bets', value: stats?.totalBets ?? 0, color: '#f093fb' },
    { icon: '⏳', label: 'Pending Bets', value: stats?.pendingBets ?? 0, color: '#fb923c' },
    { icon: '📅', label: 'Upcoming', value: stats?.upcomingMatches ?? 0, color: '#22d3ee' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
        <p style={{ color: '#8892a4' }}>Welcome back! Here is what is happening.</p>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto mb-4"></div>
          <div className="text-white">Loading stats...</div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <StatCard key={i} {...card} />
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Add Sport', href: '/admin/sports', icon: '🏅', color: '#34d399' },
            { label: 'Add Category', href: '/admin/categories', icon: '📁', color: '#a78bfa' },
            { label: 'Add Match', href: '/admin/matches', icon: '⚽', color: '#fbbf24' },
            { label: 'View Bets', href: '/admin/bets', icon: '🎰', color: '#f093fb' },
          ].map((action, i) => (
            <a key={i} href={action.href}
              className="flex flex-col items-center justify-center p-6 rounded-2xl transition-all duration-200 hover:scale-105 cursor-pointer"
              style={{
                background: `${action.color}10`,
                border: `1px solid ${action.color}30`
              }}>
              <span className="text-3xl mb-3">{action.icon}</span>
              <span className="text-sm font-medium" style={{ color: action.color }}>
                {action.label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}