'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser } from '../../utils/auth';
import { getBookings, Booking } from '../../utils/bookings';
import Link from 'next/link';
import Avatar from '../../components/Avatar';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      
      if (user?.id) {
        try {
          const instructorBookings = await getBookings({ instructorId: user.id });
          setBookings(instructorBookings);
        } catch (error) {
          console.error('Error loading bookings:', error);
        }
      }
      
      setIsLoading(false);
    };
    loadData();
  }, []);

  // Group bookings by listing
  const bookingsByListing = bookings.reduce((acc, booking) => {
    const listingId = booking.listing_id;
    if (!acc[listingId]) {
      acc[listingId] = [];
    }
    acc[listingId].push(booking);
    return acc;
  }, {} as Record<string, Booking[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Bookings
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage your upcoming and past bookings
        </p>
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading bookings...
          </p>
        </div>
      ) : bookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
        >
          <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            No bookings yet
          </h3>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Bookings will appear here once students enroll in your listings
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {Object.entries(bookingsByListing).map(([listingId, listingBookings]) => {
            const listing = listingBookings[0]?.listing;
            if (!listing) return null;

            return (
              <motion.div
                key={listingId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden"
              >
                {/* Listing Header */}
                <div className="bg-gradient-to-br from-[#2EC4B6]/10 to-[#26A69A]/10 p-4 border-b border-[#E5E7EB]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                        {listing.title}
                      </h3>
                      <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {listingBookings.length} {listingBookings.length === 1 ? 'student enrolled' : 'students enrolled'}
                      </p>
                    </div>
                    <Link
                      href={`/instructor/listings/${listingId}/students`}
                      className="px-4 py-2 bg-[#2EC4B6] text-white rounded-lg hover:bg-[#26A69A] transition-colors text-sm font-medium"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      View All Students
                    </Link>
                  </div>
                </div>

                {/* Students List */}
                <div className="p-4">
                  <div className="space-y-3">
                    {listingBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-3 bg-[#F7F9FA] rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar 
                            name={booking.learner?.name || 'Unknown Learner'} 
                            email={booking.learner?.email}
                            size="md"
                          />
                          <div>
                            <p className="font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                              {booking.learner?.name || 'Unknown Learner'}
                            </p>
                            <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                              {booking.learner?.email || 'No email'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // TODO: Open chat with student
                              window.location.href = `/instructor/messages?receiver=${booking.learner_id}`;
                            }}
                            className="px-3 py-1 bg-[#2EC4B6] text-white rounded-lg hover:bg-[#26A69A] transition-colors text-xs font-medium"
                            style={{ fontFamily: 'var(--font-nunito)' }}
                          >
                            Message
                          </button>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            booking.status === 'confirmed' 
                              ? 'bg-[#B2EBF2] text-[#2EC4B6]' 
                              : booking.status === 'completed'
                              ? 'bg-[#C8E6C9] text-[#4CAF50]'
                              : 'bg-[#E5E7EB] text-[#6B7280]'
                          }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                            {booking.status}
                          </span>
                          <span className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                            {new Date(booking.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}


