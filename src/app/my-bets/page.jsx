'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import { format, isValid, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

export default function MyBetsPage() {
  const [bets, setBets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBets();
  }, []);

  const fetchBets = async () => {
    try {
      const { data } = await api.get('/bets');
      console.log('Bets data:', data); // Debug log
      setBets(data.data || []);
    } catch (error) {
      console.error('Fetch bets error:', error);
      toast.error('Failed to load bets');
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Bets</h1>

        {loading ? (
          <div className="text-center py-12">Loading bets...</div>
        ) : bets.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            You have not placed any bets yet
          </div>
        ) : (
          <div className="space-y-4">
            {bets.map((bet) => (
              <div key={bet._id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      {bet.match?.teamA || 'Team A'} vs {bet.match?.teamB || 'Team B'}
                    </h3>
                    <div className="text-sm text-gray-600">
                      Match Time: {formatDate(bet.match?.time)}
                    </div>
                    <div className="mt-2">
                      <span className="font-medium">Your Prediction:</span>{' '}
                      {bet.scoreA} - {bet.scoreB}
                    </div>
                    {bet.match?.status && (
                      <div className="mt-1 text-sm text-gray-500">
                        Match Status: <span className="capitalize">{bet.match.status}</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      bet.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      bet.status === 'won' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {bet.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}