'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeaders = () => {
    if (typeof window === 'undefined') {
      return {};
    }
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/users', { headers: getAuthHeaders() });
      setUsers(data.data || []);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`, { headers: getAuthHeaders() });
      toast.success('User deleted!');
      fetchUsers();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    try {
      await api.put(`/admin/users/${user._id}`, { status: newStatus }, { headers: getAuthHeaders() });
      toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
      fetchUsers();
    } catch (error) {
      toast.error('Update failed');
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Users Management</h1>
        <p style={{ color: '#8892a4' }}>Manage all registered users</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-white">Loading users...</div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)'
        }}>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                {['Name', 'Email', 'Phone', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left px-6 py-4 text-sm font-semibold"
                    style={{ color: '#8892a4' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
                        {user.fullName?.charAt(0)}
                      </div>
                      <span className="text-white text-sm">{user.fullName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#8892a4' }}>{user.email}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#8892a4' }}>{user.phone}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        background: user.role === 'admin' ? 'rgba(240,147,251,0.15)' : 'rgba(96,165,250,0.15)',
                        color: user.role === 'admin' ? '#f093fb' : '#60a5fa',
                        border: `1px solid ${user.role === 'admin' ? 'rgba(240,147,251,0.3)' : 'rgba(96,165,250,0.3)'}`
                      }}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        background: user.status === 'active' ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
                        color: user.status === 'active' ? '#34d399' : '#f87171',
                        border: `1px solid ${user.status === 'active' ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}`
                      }}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#8892a4' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {user.role !== 'admin' && (
                        <>
                          <button onClick={() => handleToggleStatus(user)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{
                              background: 'rgba(251,191,36,0.15)', color: '#fbbf24',
                              border: '1px solid rgba(251,191,36,0.3)'
                            }}>
                            {user.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button onClick={() => handleDelete(user._id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{
                              background: 'rgba(248,113,113,0.15)', color: '#f87171',
                              border: '1px solid rgba(248,113,113,0.3)'
                            }}>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}