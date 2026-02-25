'use client';
// src/app/admin/sports/page.js

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminSportsPage() {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSport, setEditingSport] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const getAuthHeaders = useCallback(() => {
    if (typeof window === 'undefined') {
      return {};
    }
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const fetchSports = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/sports', { headers: getAuthHeaders() });
      setSports(data.data || []);
    } catch (error) {
      toast.error('Failed to load sports');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchSports();
  }, [fetchSports]);

  const openCreateModal = () => {
    setEditingSport(null);
    setFormData({ name: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (sport) => {
    setEditingSport(sport);
    setFormData({ name: sport.name, description: sport.description || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingSport) {
        await api.put(`/admin/sports/${editingSport._id}`, formData, { headers: getAuthHeaders() });
        toast.success('Sport updated successfully!');
      } else {
        await api.post('/admin/sports', formData, { headers: getAuthHeaders() });
        toast.success('Sport created successfully!');
      }
      setShowModal(false);
      fetchSports();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/sports/${id}`, { headers: getAuthHeaders() });
      toast.success('Sport deleted successfully!');
      fetchSports();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Sports Management</h1>
          <p style={{ color: '#8892a4' }}>Manage all sports in the system</p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}
        >
          + Add Sport
        </button>
      </div>

      {/* Sports Grid */}
      {loading ? (
        <div className="text-center py-20 text-white">Loading sports...</div>
      ) : sports.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)'
        }}>
          <div className="text-5xl mb-4">🏅</div>
          <div className="text-white text-xl font-semibold mb-2">No sports yet</div>
          <div style={{ color: '#8892a4' }}>Create your first sport to get started</div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sports.map((sport) => (
            <div key={sport._id} className="rounded-2xl p-6" style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)'
            }}>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: 'rgba(52,211,153,0.15)' }}>
                  🏅
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(sport)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(sport._id, sport.name)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <h3 className="text-white font-semibold text-lg">{sport.name}</h3>
              {sport.description && (
                <p className="text-sm mt-1" style={{ color: '#8892a4' }}>{sport.description}</p>
              )}
              <div className="mt-3 text-xs" style={{ color: '#8892a4' }}>
                Created: {new Date(sport.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md rounded-2xl p-8" style={{
            background: '#1a1a2e',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h2 className="text-xl font-bold text-white mb-6">
              {editingSport ? 'Edit Sport' : 'Create New Sport'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>
                  Sport Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="e.g. Football"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="Optional description..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl font-medium transition-all"
                  style={{ background: 'rgba(255,255,255,0.05)', color: '#8892a4', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}
                >
                  {submitting ? 'Saving...' : editingSport ? 'Update Sport' : 'Create Sport'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}