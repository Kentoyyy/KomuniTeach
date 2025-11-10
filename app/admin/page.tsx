'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getUsers } from '../utils/auth';
import { getListings } from '../utils/listings';

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    {
      label: 'Total Users',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: 'from-[#2EC4B6] to-[#26A69A]',
    },
    {
      label: 'Instructors',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      color: 'from-[#FF6B6B] to-[#FF8E8E]',
    },
    {
      label: 'Pending Approvals',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'from-[#4DD0E1] to-[#2EC4B6]',
    },
    {
      label: 'Total Listings',
      value: '0',
      change: '+0',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'from-[#FF6B6B] to-[#FF8E8E]',
    },
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Load users and listings
        const [users, listings] = await Promise.all([
          getUsers(),
          getListings({ status: 'all' }),
        ]);

        // Calculate stats
        const totalUsers = users.length;
        const instructors = users.filter(u => u.role === 'instructor').length;
        const pendingApprovals = users.filter(u => u.role === 'instructor' && !u.approved).length;
        const totalListings = listings.length;

        setStats([
          {
            ...stats[0],
            value: totalUsers.toString(),
            change: `+${totalUsers}`,
          },
          {
            ...stats[1],
            value: instructors.toString(),
            change: `+${instructors}`,
          },
          {
            ...stats[2],
            value: pendingApprovals.toString(),
            change: pendingApprovals > 0 ? `+${pendingApprovals}` : '0',
          },
          {
            ...stats[3],
            value: totalListings.toString(),
            change: `+${totalListings}`,
          },
        ]);
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, []);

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
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Admin Dashboard 👨‍💼
        </h1>
        <p className="text-sm sm:text-base text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage users, listings, and platform settings
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className="bg-white rounded-xl border border-[#E5E7EB] p-4 sm:p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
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
        className="bg-white rounded-xl border border-[#E5E7EB] p-6"
      >
        <h2 className="text-lg sm:text-xl font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link href="/admin/users" className="p-4 rounded-lg border-2 border-[#E5E7EB] hover:border-[#FF6B6B] hover:bg-[#FFE0E0] transition-all block">
            <div className="text-base sm:text-lg font-medium text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
              Review Pending Instructors
            </div>
            <div className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              Approve or reject instructor applications
            </div>
          </Link>
          <Link href="/admin/listings" className="p-4 rounded-lg border-2 border-[#E5E7EB] hover:border-[#2EC4B6] hover:bg-[#B2EBF2] transition-all block">
            <div className="text-base sm:text-lg font-medium text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
              Moderate Listings
            </div>
            <div className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              Review and manage all listings
            </div>
          </Link>
          <Link href="/admin/analytics" className="p-4 rounded-lg border-2 border-[#E5E7EB] hover:border-[#4DD0E1] hover:bg-[#B2EBF2] transition-all block">
            <div className="text-base sm:text-lg font-medium text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
              View Analytics
            </div>
            <div className="text-xs sm:text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              Platform-wide statistics and insights
            </div>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}


