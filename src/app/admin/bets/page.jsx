'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminBetsPage() {
  const [bets, setBets] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeaders = useCallback(() => {
    if (typeof window === 'undefined') {
      return {};
    }
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const fetchBets = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/bets', { headers: getAuthHeaders() });
      setBets(data.data || []);
    } catch (error) {
      toast.error('Failed to load bets');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchBets();
  }, [fetchBets]);

  const updateStatus = async (betId, status) => {
    try {
      await api.put(`/admin/bets/${betId}/status`, { status }, { headers: getAuthHeaders() });
      toast.success(`Bet marked as ${status}`);
      fetchBets();
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const statusColors = {
    pending: { bg: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: 'rgba(251,191,36,0.3)' },
    won: { bg: 'rgba(52,211,153,0.15)', color: '#34d399', border: 'rgba(52,211,153,0.3)' },
    lost: { bg: 'rgba(248,113,113,0.15)', color: '#f87171', border: 'rgba(248,113,113,0.3)' },
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Bets Management</h1>
        <p style={{ color: '#8892a4' }}>View and update bet outcomes</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-white">Loading bets...</div>
      ) : bets.length === 0 ? (
        <div className="text-center py-20 text-white">No bets placed yet</div>
      ) : (
        <div className="space-y-4">
          {bets.map((bet) => {
            const sc = statusColors[bet.status] || statusColors.pending;
            return (
              <div key={bet._id} className="rounded-2xl p-6" style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)'
              }}>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-white font-semibold mb-1">
                      {bet.match?.teamA || 'Team A'} vs {bet.match?.teamB || 'Team B'}
                    </div>
                    <div className="text-sm mb-2" style={{ color: '#8892a4' }}>
                      User: {bet.user?.fullName || bet.user?.email || 'Unknown'}
                    </div>
                    <div className="text-sm" style={{ color: '#f093fb' }}>
                      Prediction: {bet.scoreA} - {bet.scoreB}
                    </div>
                    <div className="text-xs mt-1" style={{ color: '#8892a4' }}>
                      Placed: {new Date(bet.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                      background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`
                    }}>
                      {bet.status.toUpperCase()}
                    </span>
                    {bet.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(bet._id, 'won')}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium"
                          style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)' }}>
                          Mark Won
                        </button>
                        <button onClick={() => updateStatus(bet._id, 'lost')}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium"
                          style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}>
                          Mark Lost
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}