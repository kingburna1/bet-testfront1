'use client';
// src/app/admin/matches/page.js

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const emptyForm = {
  teamA: '', teamB: '',
  oddA: 1, oddB: 1,
  time: '',
  category: '',
  status: 'upcoming',
  scoreA: 0, scoreB: 0
};

export default function AdminMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [selectedSport, setSelectedSport] = useState('');
  const [filteredCategories, setFilteredCategories] = useState([]);

  const getAuthHeaders = useCallback(() => {
    if (typeof window === 'undefined') {
      return {};
    }
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const fetchMatches = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/matches', { headers: getAuthHeaders() });
      setMatches(data.data || []);
    } catch (error) {
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchSports = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/sports', { headers: getAuthHeaders() });
      setSports(data.data || []);
    } catch (error) {
      console.error('Error loading sports:', error);
    }
  }, [getAuthHeaders]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/categories', { headers: getAuthHeaders() });
      setCategories(data.data || []);
      setFilteredCategories(data.data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchMatches(), fetchSports(), fetchCategories()]);
    };

    loadData();
  }, [fetchMatches, fetchSports, fetchCategories]);

  // Filter categories by selected sport
  useEffect(() => {
    if (selectedSport) {
      const filtered = categories.filter(cat => {
        const sportId = cat.sport?._id || cat.sport;
        return sportId === selectedSport;
      });
      setFilteredCategories(filtered);
    } else {
      setFilteredCategories(categories);
    }
  }, [selectedSport, categories]);


const openCreateModal = () => {
  setEditingMatch(null);
  
  // ✅ Pre-fill time with tomorrow at noon
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);
  const defaultTime = tomorrow.toISOString().slice(0, 16);

  setFormData({
    teamA: '',
    teamB: '',
    oddA: 1.5,
    oddB: 1.5,
    time: defaultTime, // ✅ Pre-filled
    category: '',
    status: 'upcoming',
    scoreA: 0,
    scoreB: 0
  });
  setSelectedSport('');
  setShowModal(true);
};

//   const openEditModal = (match) => {
//     setEditingMatch(match);
//     setFormData({
//       teamA: match.teamA,
//       teamB: match.teamB,
//       oddA: match.oddA,
//       oddB: match.oddB,
//       time: new Date(match.time).toISOString().slice(0, 16),
//       category: match.category?._id || match.category,
//       status: match.status,
//       scoreA: match.scoreA,
//       scoreB: match.scoreB
//     });
//     setSelectedSport(match.category?.sport?._id || '');
//     setShowModal(true);
//   };

const openEditModal = (match) => {
  setEditingMatch(match);

  // ✅ Safely format date for datetime-local input
  let formattedTime = '';
  if (match.time) {
    try {
      const date = new Date(match.time);
      // Format: YYYY-MM-DDTHH:MM
      formattedTime = date.toISOString().slice(0, 16);
    } catch (e) {
      formattedTime = '';
    }
  }

  setFormData({
    teamA: match.teamA || '',
    teamB: match.teamB || '',
    oddA: match.oddA || 1.1,
    oddB: match.oddB || 1.1,
    time: formattedTime, 
    category: match.category?._id || match.category || '',
    status: match.status || 'upcoming',
    scoreA: match.scoreA || 0,
    scoreB: match.scoreB || 0
  });

  setSelectedSport(match.category?.sport?._id || '');
  setShowModal(true);
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingMatch) {
        await api.put(`/admin/matches/${editingMatch._id}`, formData, { headers: getAuthHeaders() });
        toast.success('Match updated successfully!');
      } else {
        await api.post('/admin/matches', formData, { headers: getAuthHeaders() });
        toast.success('Match created successfully!');
      }
      setShowModal(false);
      fetchMatches();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this match?')) return;
    try {
      await api.delete(`/admin/matches/${id}`, { headers: getAuthHeaders() });
      toast.success('Match deleted!');
      fetchMatches();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const statusColors = {
    upcoming: { bg: 'rgba(52,211,153,0.15)', color: '#34d399', border: 'rgba(52,211,153,0.3)' },
    live: { bg: 'rgba(248,113,113,0.15)', color: '#f87171', border: 'rgba(248,113,113,0.3)' },
    finished: { bg: 'rgba(136,146,164,0.15)', color: '#8892a4', border: 'rgba(136,146,164,0.3)' },
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Matches Management</h1>
          <p style={{ color: '#8892a4' }}>Create and manage betting matches</p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}
        >
          + Add Match
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-white">Loading matches...</div>
      ) : matches.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)'
        }}>
          <div className="text-5xl mb-4">⚽</div>
          <div className="text-white text-xl font-semibold">No matches yet</div>
          <div style={{ color: '#8892a4' }}>Create your first match</div>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => {
            const sc = statusColors[match.status] || statusColors.upcoming;
            return (
              <div key={match._id} className="rounded-2xl p-6" style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)'
              }}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    {/* Match Teams */}
                    <div className="flex items-center gap-6 mb-3">
                      <div className="text-center">
                        <div className="text-white font-bold text-lg">{match.teamA}</div>
                        <div style={{ color: '#f093fb' }} className="text-sm font-semibold">
                          Odd: {match.oddA}
                        </div>
                      </div>
                      <div className="px-4 py-1 rounded-lg text-gray-400 font-bold">VS</div>
                      <div className="text-center">
                        <div className="text-white font-bold text-lg">{match.teamB}</div>
                        <div style={{ color: '#f093fb' }} className="text-sm font-semibold">
                          Odd: {match.oddB}
                        </div>
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="flex gap-4 flex-wrap text-sm" style={{ color: '#8892a4' }}>
                      <span>📁 {match.category?.name || 'N/A'}</span>
                      <span>🕐 {new Date(match.time).toLocaleString()}</span>
                      <span>🏆 Score: {match.scoreA} - {match.scoreB}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                      background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`
                    }}>
                      {match.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => openEditModal(match)}
                      className="px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(match._id)}
                      className="px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-lg rounded-2xl p-8 max-h-screen overflow-y-auto" style={{
            background: '#1a1a2e',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h2 className="text-xl font-bold text-white mb-6">
              {editingMatch ? 'Edit Match' : 'Create New Match'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Sport Selection (filters categories) */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>
                  Filter by Sport
                </label>
                <select
                  value={selectedSport}
                  onChange={(e) => { setSelectedSport(e.target.value); setFormData({ ...formData, category: '' }); }}
                  className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="" style={{ background: '#1a1a2e' }}>All Sports</option>
                  {sports.map(s => (
                    <option key={s._id} value={s._id} style={{ background: '#1a1a2e' }}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>
                  Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="" style={{ background: '#1a1a2e' }}>Select Category</option>
                  {filteredCategories.map(c => (
                    <option key={c._id} value={c._id} style={{ background: '#1a1a2e' }}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Teams */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Team A *</label>
                  <input
                    type="text" required
                    value={formData.teamA}
                    onChange={(e) => setFormData({ ...formData, teamA: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                    placeholder="Home team"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Team B *</label>
                  <input
                    type="text" required
                    value={formData.teamB}
                    onChange={(e) => setFormData({ ...formData, teamB: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                    placeholder="Away team"
                  />
                </div>
              </div>

              {/* Odds */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Odd A *</label>
                  <input
                    type="number" required min="1" step="0.01"
                    value={formData.oddA}
                    onChange={(e) => setFormData({ ...formData, oddA: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Odd B *</label>
                  <input
                    type="number" required min="1" step="0.01"
                    value={formData.oddB}
                    onChange={(e) => setFormData({ ...formData, oddB: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                </div>
              </div>

              {/* Match Time
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Match Time *</label>
                <input
                  type="datetime-local" required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div> */}

              {/* Match Time */}
<div>
  <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>
    Match Time *
  </label>
  <input
    type="datetime-local"
    required
    value={formData.time}
    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
    min={new Date().toISOString().slice(0, 16)}
    className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
    style={{
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.1)',
      colorScheme: 'dark' // ✅ Makes date picker dark themed
    }}
  />
  <p className="mt-1 text-xs" style={{ color: '#8892a4' }}>
    Select both date AND time (e.g. 02/18/2026, 03:00 PM)
  </p>
</div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="upcoming" style={{ background: '#1a1a2e' }}>Upcoming</option>
                  <option value="live" style={{ background: '#1a1a2e' }}>Live</option>
                  <option value="finished" style={{ background: '#1a1a2e' }}>Finished</option>
                </select>
              </div>

              {/* Score (visible when live or finished) */}
              {(formData.status === 'live' || formData.status === 'finished') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Score A</label>
                    <input
                      type="number" min="0"
                      value={formData.scoreA}
                      onChange={(e) => setFormData({ ...formData, scoreA: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#8892a4' }}>Score B</label>
                    <input
                      type="number" min="0"
                      value={formData.scoreB}
                      onChange={(e) => setFormData({ ...formData, scoreB: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl font-medium"
                  style={{ background: 'rgba(255,255,255,0.05)', color: '#8892a4', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl font-semibold text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}
                >
                  {submitting ? 'Saving...' : editingMatch ? 'Update Match' : 'Create Match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}