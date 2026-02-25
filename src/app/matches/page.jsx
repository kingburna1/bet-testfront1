'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { format, isValid, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const { data } = await api.get('/matches');
      console.log('Matches data:', data); // Debug log
      setMatches(data.data || []);
    } catch (error) {
      console.error('Fetch matches error:', error);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Upcoming Matches</h1>

        {loading ? (
          <div className="text-center py-12">Loading matches...</div>
        ) : matches.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No matches available</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function MatchCard({ match }) {
  const [showBetForm, setShowBetForm] = useState(false);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // ✅ Helper function to safely format dates
  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available';
    
    try {
      const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
      
      if (!isValid(date)) {
        return 'Invalid date';
      }
      
      return format(date, 'PPP p');
    } catch (error) {
      console.error('Date formatting error:', error, dateString);
      return 'Invalid date';
    }
  };

  const handlePlaceBet = async () => {
    setSubmitting(true);
    try {
      await api.post('/bets', {
        match: match._id,
        scoreA: parseInt(scoreA),
        scoreB: parseInt(scoreB),
      });
      toast.success('Bet placed successfully!');
      setShowBetForm(false);
      setScoreA(0);
      setScoreB(0);
    } catch (error) {
      console.error('Place bet error:', error);
      toast.error(error.response?.data?.message || 'Failed to place bet');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="text-sm text-gray-500 mb-2">
        {formatDate(match.time)}
      </div>
      
      <div className="flex justify-between items-center mb-4">
        <div className="text-center flex-1">
          <div className="font-semibold text-lg">{match.teamA}</div>
          <div className="text-2xl font-bold text-blue-600">{match.oddA || 'N/A'}</div>
        </div>
        
        <div className="text-gray-400 text-xl px-4">VS</div>
        
        <div className="text-center flex-1">
          <div className="font-semibold text-lg">{match.teamB}</div>
          <div className="text-2xl font-bold text-blue-600">{match.oddB || 'N/A'}</div>
        </div>
      </div>

      <div className="text-sm text-center mb-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          match.status === 'upcoming' ? 'bg-green-100 text-green-800' :
          match.status === 'live' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {match.status?.toUpperCase() || 'UNKNOWN'}
        </span>
      </div>

      {match.status === 'upcoming' && (
        <>
          {!showBetForm ? (
            <button
              onClick={() => setShowBetForm(true)}
              className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
            >
              Place Bet
            </button>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    {match.teamA} Score
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={scoreA}
                    onChange={(e) => setScoreA(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    {match.teamB} Score
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={scoreB}
                    onChange={(e) => setScoreB(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handlePlaceBet}
                  disabled={submitting}
                  className="flex-1 bg-green-600 text-white py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {submitting ? 'Placing...' : 'Confirm'}
                </button>
                <button
                  onClick={() => {
                    setShowBetForm(false);
                    setScoreA(0);
                    setScoreB(0);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}