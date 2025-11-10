'use client';

import { motion } from 'framer-motion';

export default function EarningsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Earnings & Payouts
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage your earnings and withdrawal settings
        </p>
      </div>

      {/* Earnings Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-6"
        >
          <p className="text-sm text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
            Total Earnings
          </p>
          <p className="text-3xl font-bold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
            ₱0
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-6"
        >
          <p className="text-sm text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
            Available Balance
          </p>
          <p className="text-3xl font-bold text-[#2EC4B6]" style={{ fontFamily: 'var(--font-outfit)' }}>
            ₱0
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-6"
        >
          <p className="text-sm text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
            Pending Withdrawals
          </p>
          <p className="text-3xl font-bold text-[#FF6B6B]" style={{ fontFamily: 'var(--font-outfit)' }}>
            ₱0
          </p>
        </motion.div>
      </div>

      {/* Earnings Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
      >
        <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          No earnings yet
        </h3>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Earnings will appear here once students book your listings
        </p>
      </motion.div>
    </div>
  );
}



