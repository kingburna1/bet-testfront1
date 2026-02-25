'use client';


import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', sport: '' });
  const [submitting, setSubmitting] = useState(false);

  const getAuthHeaders = useCallback(() => {
    if (typeof window === 'undefined') {
      return {};
    }
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/categories', { headers: getAuthHeaders() });
      setCategories(data.data || []);
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchSports = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/sports', { headers: getAuthHeaders() });
      setSports(data.data || []);
    } catch (error) {
      console.error('Failed to load sports:', error);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchCategories(), fetchSports()]);
    };

    loadData();
  }, [fetchCategories, fetchSports]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', sport: '' });
    setShowModal(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      sport: category.sport?._id || category.sport || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingCategory) {
        await api.put(`/admin/categories/${editingCategory._id}`, formData, { headers: getAuthHeaders() });
        toast.success('Category updated!');
      } else {
        await api.post('/admin/categories', formData, { headers: getAuthHeaders() });
        toast.success('Category created!');
      }
      setShowModal(false);
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${id}`, { headers: getAuthHeaders() });
      toast.success('Category deleted!');
      fetchCategories();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Categories Management</h1>
          <p style={{ color: '#8892a4' }}>Organize sports into categories (leagues, tournaments)</p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-6 py-3 rounded-xl font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}
        >
          + Add Category
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-white">Loading...</div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)'
        }}>
          <div className="text-5xl mb-4">📁</div>
          <div className="text-white text-xl font-semibold">No categories yet</div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="rounded-2xl p-6" style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)'
            }}>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: 'rgba(167,139,250,0.15)' }}>
                  📁
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEditModal(cat)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium"
                    style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(cat._id, cat.name)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium"
                    style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}>
                    Delete
                  </button>
                </div>
              </div>
              <h3 className="text-white font-semibold text-lg">{cat.name}</h3>
              <div className="mt-1 text-sm" style={{ color: '#f093fb' }}>
                🏅 {cat.sport?.name || 'No Sport'}
              </div>
              <div className="mt-2 text-xs" style={{ color: '#8892a4' }}>
                Created: {new Date(cat.createdAt).toLocaleDateString()}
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
            background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h2 className="text-xl font-bold text-white mb-6">
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Sport *</label>
                <select
                  required
                  value={formData.sport}
                  onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="" style={{ background: '#1a1a2e' }}>Select Sport</option>
                  {sports.map(s => (
                    <option key={s._id} value={s._id} style={{ background: '#1a1a2e' }}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Category Name *</label>
                <input
                  type="text" required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="e.g. Premier League"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl font-medium"
                  style={{ background: 'rgba(255,255,255,0.05)', color: '#8892a4', border: '1px solid rgba(255,255,255,0.1)' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-3 rounded-xl font-semibold text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
                  {submitting ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}