'use client';

import { motion } from 'framer-motion';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Analytics
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Track your performance and insights
        </p>
      </div>

      {/* Analytics Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
      >
        <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Analytics Coming Soon
        </h3>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          View detailed analytics about your listings, bookings, and earnings
        </p>
      </motion.div>
    </div>
  );
}


