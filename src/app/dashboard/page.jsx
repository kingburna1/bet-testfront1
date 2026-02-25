'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Welcome back, {user.fullName}!
        </h1>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link href="/matches" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div className="text-blue-600 text-4xl mb-4">⚽</div>
            <h3 className="text-xl font-semibold mb-2">View Matches</h3>
            <p className="text-gray-600">Browse upcoming matches and place your bets</p>
          </Link>

          <Link href="/my-bets" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div className="text-green-600 text-4xl mb-4">🎰</div>
            <h3 className="text-xl font-semibold mb-2">My Bets</h3>
            <p className="text-gray-600">Track your betting history and results</p>
          </Link>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-purple-600 text-4xl mb-4">👤</div>
            <h3 className="text-xl font-semibold mb-2">Profile</h3>
            <p className="text-gray-600 text-sm">Email: {user.email}</p>
            <p className="text-gray-600 text-sm">Phone: {user.phone}</p>
          </div>
        </div>
      </div>
    </>
  );
}