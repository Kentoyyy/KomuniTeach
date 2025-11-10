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
  createdAt: string;
}

export default function InstructorDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [stats, setStats] = useState([
    {
      label: 'Total Listings',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'from-[#2EC4B6] to-[#26A69A]',
    },
    {
      label: 'Active Bookings',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'from-[#FF6B6B] to-[#FF8E8E]',
    },
    {
      label: 'Total Earnings',
      value: '₱0',
      change: '+₱0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'from-[#4DD0E1] to-[#2EC4B6]',
    },
    {
      label: 'Total Students',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: 'from-[#FF6B6B] to-[#FF8E8E]',
    },
  ]);

  useEffect(() => {
    // Load current user and listings
    const loadData = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      
      if (user?.approved && user?.id) {
        try {
          // Load instructor's listings and bookings
          const [instructorListings, bookings] = await Promise.all([
            getListings({ instructorId: user.id, status: 'all' }),
            getBookings({ instructorId: user.id }),
          ]);
          
          setListings(instructorListings);
          
          // Calculate stats from actual bookings
          const confirmedBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed');
          const totalBookings = bookings.length;
          const totalEarnings = confirmedBookings.reduce((sum, booking) => {
            return sum + (booking.listing?.price || 0);
          }, 0);
          
          // Get unique students count
          const uniqueStudents = new Set(bookings.map(b => b.learner_id)).size;
          
          // Update stats with real data
          setStats((prevStats) => [
            {
              ...prevStats[0],
              value: instructorListings.length.toString(),
              change: `+${instructorListings.length}`,
            },
            {
              ...prevStats[1],
              value: totalBookings.toString(),
              change: `+${totalBookings}`,
            },
            {
              ...prevStats[2],
              value: `₱${totalEarnings.toFixed(2)}`,
              change: `+₱${totalEarnings.toFixed(2)}`,
            },
            {
              ...prevStats[3],
              value: uniqueStudents.toString(),
              change: `+${uniqueStudents}`,
            },
          ]);
        } catch (error) {
          console.error('Error loading data:', error);
        }
      }
      
      setIsLoading(false);
    };
    loadData();
  }, []);

  const isApproved = currentUser?.approved ?? false;

  // Helper function to get time ago
  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return date.toLocaleDateString();
  };

  const quickActions = [
    {
      title: 'Create New Listing',
      description: isApproved ? 'Add a new course, workshop, or product' : 'Waiting for admin approval',
      href: isApproved ? '/instructor/listings/create' : '#',
      disabled: !isApproved,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      ),
      color: isApproved ? 'bg-gradient-to-br from-[#2EC4B6] to-[#26A69A]' : 'bg-gradient-to-br from-[#9CA3AF] to-[#6B7280]',
    },
    {
      title: 'View Bookings',
      description: 'Manage your upcoming and past bookings',
      href: '/instructor/bookings',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E]',
    },
    {
      title: 'View Analytics',
      description: 'Track your performance and insights',
      href: '/instructor/analytics',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'bg-gradient-to-br from-[#4DD0E1] to-[#2EC4B6]',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              Welcome back, Instructor! 👋
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              Here's what's happening with your listings and bookings today.
            </p>
          </div>
          {!isApproved && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#FFE0E0] border-2 border-[#FF6B6B] rounded-lg px-3 sm:px-4 py-2 sm:py-3 mt-4 sm:mt-0"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF6B6B] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-[#FF6B6B]" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Pending Approval
                  </p>
                  <p className="text-xs text-[#FF6B6B] hidden sm:block" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Waiting for admin approval to create listings
                  </p>
                </div>
              </div>
            </motion.div>
          )}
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
              <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center text-white`}>
                <div className="w-5 h-5 sm:w-6 sm:h-6">{stat.icon}</div>
              </div>
              <span className="text-xs font-medium text-[#2EC4B6] bg-[#B2EBF2] px-2 py-1 rounded-full whitespace-nowrap">
                {stat.change}
              </span>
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

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <h2 className="text-lg sm:text-xl font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {quickActions.map((action, index) => {
            const content = (
              <motion.div
                whileHover={!action.disabled ? { y: -4, scale: 1.02 } : {}}
                whileTap={!action.disabled ? { scale: 0.98 } : {}}
                className={`bg-white rounded-xl border border-[#E5E7EB] p-4 sm:p-6 transition-all ${
                  action.disabled 
                    ? 'opacity-60 cursor-not-allowed' 
                    : 'hover:shadow-xl cursor-pointer'
                }`}
              >
                <div className={`w-12 h-12 sm:w-16 sm:h-16 ${action.color} rounded-xl flex items-center justify-center text-white mb-3 sm:mb-4`}>
                  <div className="w-6 h-6 sm:w-8 sm:h-8">{action.icon}</div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                  {action.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {action.description}
                </p>
                {action.disabled && (
                  <p className="text-xs text-[#FF6B6B] mt-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                    ⚠️ Admin approval required
                  </p>
                )}
              </motion.div>
            );

            return action.disabled ? (
              <div key={index}>{content}</div>
            ) : (
              <Link key={index} href={action.href}>
                {content}
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-4 sm:p-6"
      >
        <h2 className="text-lg sm:text-xl font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
          Recent Activity
        </h2>
        {listings.length > 0 ? (
          <div className="space-y-4">
            {listings.slice(0, 5).map((listing, index) => {
              const typeIcon = listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️';
              const date = new Date(listing.created_at);
              const timeAgo = getTimeAgo(date);
              
              return (
                <Link key={listing.id} href={`/listings/${listing.id}`}>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
                    className="flex items-start gap-3 pb-4 border-b border-[#E5E7EB] last:border-0 last:pb-0 hover:bg-[#F7F9FA] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                      {typeIcon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#1F2A37] mb-1 line-clamp-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Created listing: <span className="font-semibold">{listing.title}</span>
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          listing.status === 'active' 
                            ? 'bg-[#B2EBF2] text-[#2EC4B6]' 
                            : 'bg-[#E5E7EB] text-[#6B7280]'
                        }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                          {listing.status}
                        </span>
                        <span className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          {timeAgo}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 sm:py-12">
            <svg className="w-12 h-12 sm:w-16 sm:h-16 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm sm:text-base text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
              No recent activity
            </p>
            <p className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              {isApproved ? 'Start by creating your first listing!' : 'Waiting for admin approval'}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

