'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getCurrentUser } from '../utils/auth';
import { getListings, Listing } from '../utils/listings';
import { getBookings } from '../utils/bookings';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  created_at: string;
}

export default function LearnerDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [recommendedClasses, setRecommendedClasses] = useState<Listing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(true);
  const [myBookings, setMyBookings] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      setIsLoading(false);

      // Load recommended classes and bookings
      try {
        const [listings, bookings] = await Promise.all([
          getListings({ status: 'active' }),
          user?.id ? getBookings({ learnerId: user.id }) : Promise.resolve([]),
        ]);
        
        // Filter out classes that user already enrolled in
        const enrolledListingIds = new Set(bookings.map(b => b.listing_id));
        const availableListings = listings.filter(l => !enrolledListingIds.has(l.id));
        
        // Show up to 6 recommended classes (excluding enrolled ones)
        setRecommendedClasses(availableListings.slice(0, 6));
        setMyBookings(bookings);
      } catch (error) {
        console.error('Error loading data:', error);
        setRecommendedClasses([]);
        setMyBookings([]);
      } finally {
        setIsLoadingListings(false);
      }
    };
    loadData();
  }, []);

  // Stats cards data
  const stats = [
    {
      label: 'Classes Joined',
      value: myBookings.length.toString(),
      icon: '🎨',
      color: 'from-[#2EC4B6] to-[#26A69A]',
    },
    {
      label: 'Points Earned',
      value: '0',
      icon: '⭐',
      color: 'from-[#FF6B6B] to-[#FF8E8E]',
    },
    {
      label: 'Badges Unlocked',
      value: '0',
      icon: '🏆',
      color: 'from-[#4DD0E1] to-[#2EC4B6]',
    },
    {
      label: 'Upcoming Sessions',
      value: '0',
      icon: '📅',
      color: 'from-[#FFB84D] to-[#FF9500]',
    },
  ];

  // My Enrolled Courses
  const enrolledCourses = myBookings
    .filter(b => b.status === 'confirmed' || b.status === 'completed')
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="mb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Welcome back, {currentUser?.name || 'Learner'} 👋
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Ready to continue your learning journey? Here's what's happening today.
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className="bg-white rounded-xl border border-[#E5E7EB] p-4 sm:p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center text-xl sm:text-2xl`}>
                {stat.icon}
              </div>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-bold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                {stat.label}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Recommended Classes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
              Recommended Classes
            </h2>
            {!isLoadingListings && recommendedClasses.length > 0 && (
              <Link
                href="/"
                className="text-xs sm:text-sm text-[#2EC4B6] hover:text-[#26A69A] font-medium whitespace-nowrap"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                Browse All →
              </Link>
            )}
          </div>
          {isLoadingListings ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden animate-pulse">
                  <div className="h-32 bg-[#E5E7EB]"></div>
                  <div className="p-4">
                    <div className="h-4 bg-[#E5E7EB] rounded mb-2 w-2/3"></div>
                    <div className="h-6 bg-[#E5E7EB] rounded mb-2"></div>
                    <div className="h-4 bg-[#E5E7EB] rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : recommendedClasses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recommendedClasses.map((listing, index) => {
                const typeIcon = listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️';
                return (
                  <Link key={listing.id} href={`/listings/${listing.id}`}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden hover:shadow-xl transition-all cursor-pointer"
                    >
                      <div className="h-24 sm:h-32 bg-gradient-to-br from-[#2EC4B6]/20 to-[#26A69A]/20 relative overflow-hidden">
                        {listing.image_url ? (
                          <img
                            src={listing.image_url}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Fallback to gradient if image fails to load
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-3xl sm:text-4xl">{typeIcon}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-3 sm:p-4">
                        <div className="flex items-center justify-between mb-2 gap-2">
                          <span className="text-xs font-medium text-[#2EC4B6] bg-[#B2EBF2] px-2 py-1 rounded-full truncate" style={{ fontFamily: 'var(--font-nunito)' }}>
                            {listing.category || listing.type}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-[#1F2A37] whitespace-nowrap" style={{ fontFamily: 'var(--font-outfit)' }}>
                            ₱{listing.price.toFixed(2)}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-[#1F2A37] mb-1 line-clamp-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {listing.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#6B7280] mb-2 line-clamp-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                          by {listing.instructor?.name || 'Instructor'}
                        </p>
                        {listing.duration && (
                          <div className="flex items-center gap-2 text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{listing.duration}</span>
                            {listing.is_online && (
                              <>
                                <span>•</span>
                                <span className="text-[#2EC4B6]">Online</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E5E7EB] p-8 sm:p-12 text-center">
              <svg className="w-12 h-12 sm:w-16 sm:h-16 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h3 className="text-lg sm:text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                No classes available yet
              </h3>
              <p className="text-sm sm:text-base text-[#6B7280] mb-6" style={{ fontFamily: 'var(--font-nunito)' }}>
                Instructors haven't created any classes yet. Check back soon for exciting learning opportunities!
              </p>
              <Link
                href="/"
                className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium text-sm sm:text-base"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                Browse Categories
              </Link>
            </div>
          )}
        </motion.div>

        {/* My Enrolled Courses */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="lg:col-span-1"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
              My Enrolled Courses
            </h2>
            {enrolledCourses.length > 0 && (
              <Link
                href="/learner/bookings"
                className="text-xs sm:text-sm text-[#2EC4B6] hover:text-[#26A69A] font-medium"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                View All →
              </Link>
            )}
          </div>
          {isLoadingListings ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-[#E5E7EB] p-4 animate-pulse">
                  <div className="h-4 bg-[#E5E7EB] rounded mb-2 w-3/4"></div>
                  <div className="h-3 bg-[#E5E7EB] rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : enrolledCourses.length > 0 ? (
            <div className="space-y-4">
              {enrolledCourses.map((booking, index) => (
                <Link key={booking.id} href={`/listings/${booking.listing_id}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                    className="bg-white rounded-xl border border-[#E5E7EB] p-4 hover:shadow-lg transition-all cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      {booking.listing?.image_url ? (
                        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={booking.listing.image_url}
                            alt={booking.listing.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-[#2EC4B6]/20 to-[#26A69A]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-2xl">
                            {booking.listing?.type === 'workshop' ? '🎯' : booking.listing?.type === 'course' ? '📚' : '🛍️'}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-[#1F2A37] mb-1 line-clamp-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {booking.listing?.title || 'Unknown Course'}
                        </h3>
                        <p className="text-xs text-[#6B7280] mb-2 line-clamp-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                          by {booking.instructor?.name || 'Instructor'}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.status === 'confirmed' 
                              ? 'bg-[#B2EBF2] text-[#2EC4B6]' 
                              : 'bg-[#C8E6C9] text-[#4CAF50]'
                          }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                            {booking.status === 'confirmed' ? 'Enrolled' : 'Completed'}
                          </span>
                          {booking.listing?.is_online && (
                            <span className="text-xs text-[#2EC4B6]" style={{ fontFamily: 'var(--font-nunito)' }}>
                              Online
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E5E7EB] p-8 text-center">
              <svg className="w-12 h-12 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <p className="text-sm text-[#6B7280] mb-4" style={{ fontFamily: 'var(--font-nunito)' }}>
                You haven't enrolled in any courses yet
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-[#2EC4B6] hover:text-[#26A69A] font-medium"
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

      {/* Upcoming Session (if any) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] rounded-xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Next Upcoming Session
            </h3>
            <p className="text-white/90 mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
              You don't have any upcoming sessions yet.
            </p>
            <p className="text-sm text-white/80" style={{ fontFamily: 'var(--font-nunito)' }}>
              Browse classes and book your first session to get started!
            </p>
          </div>
          <Link
            href="/"
            className="bg-white text-[#2EC4B6] px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-all inline-flex items-center gap-2"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Browse Classes
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

