'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getCurrentUser } from '../../utils/auth';
import { getBookings, Booking } from '../../utils/bookings';
import Avatar from '../../components/Avatar';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  created_at: string;
}

export default function MyBookingsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      
      if (user?.id) {
        try {
          const learnerBookings = await getBookings({ learnerId: user.id });
          setBookings(learnerBookings);
        } catch (error) {
          console.error('Error loading bookings:', error);
        }
      }
      
      setIsLoading(false);
    };
    loadData();
  }, []);

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-[#B2EBF2] text-[#2EC4B6]';
      case 'completed':
        return 'bg-[#C8E6C9] text-[#4CAF50]';
      case 'cancelled':
        return 'bg-[#FFCDD2] text-[#F44336]';
      case 'pending':
        return 'bg-[#FFF9C4] text-[#F57F17]';
      default:
        return 'bg-[#E5E7EB] text-[#6B7280]';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Enrolled';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      case 'pending':
        return 'Pending';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading bookings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          My Bookings
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage your enrolled classes and track your learning progress.
        </p>
      </motion.div>

      {/* Filter Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {[
          { id: 'all', label: 'All' },
          { id: 'confirmed', label: 'Enrolled' },
          { id: 'completed', label: 'Completed' },
          { id: 'cancelled', label: 'Cancelled' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              filter === tab.id
                ? 'bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white shadow-md'
                : 'bg-white text-[#6B7280] hover:bg-[#F7F9FA] border border-[#E5E7EB]'
            }`}
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Bookings List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        {filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                className="bg-white rounded-xl border border-[#E5E7EB] p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {booking.listing?.title || 'Unknown Course'}
                        </h3>
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar 
                            name={booking.instructor?.name || 'Instructor'} 
                            email={booking.instructor?.email}
                            size="sm"
                          />
                          <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                            by {booking.instructor?.name || 'Instructor'}
                          </p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`} style={{ fontFamily: 'var(--font-nunito)' }}>
                        {getStatusLabel(booking.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Enrolled: {new Date(booking.created_at).toLocaleDateString()}</span>
                      </div>
                      {booking.listing?.duration && (
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{booking.listing.duration}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-semibold">₱{booking.listing?.price?.toFixed(2) || '0.00'}</span>
                      </div>
                      {booking.listing?.is_online && (
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="text-[#2EC4B6]">Online</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/listings/${booking.listing_id}`}
                      className="px-4 py-2 bg-white border border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:bg-[#F7F9FA] transition-all text-sm font-medium"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      View Details
                    </Link>
                    {booking.status === 'confirmed' && booking.instructor && (
                      <Link
                        href={`/learner/messages?receiver=${booking.instructor.id}&listing=${booking.listing_id}`}
                        className="px-4 py-2 bg-[#2EC4B6] text-white rounded-lg hover:bg-[#26A69A] transition-all text-sm font-medium"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        Message
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center">
            <svg className="w-16 h-16 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="text-lg font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              No bookings yet
            </h3>
            <p className="text-[#6B7280] mb-6" style={{ fontFamily: 'var(--font-nunito)' }}>
              Start your learning journey by booking your first class!
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Browse Classes
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}


