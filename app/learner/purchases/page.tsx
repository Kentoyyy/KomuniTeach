'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser } from '../../utils/auth';

export default function MyPurchasesPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [purchases, setPurchases] = useState<any[]>([]);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      setIsLoading(false);
    };
    loadUser();

    // TODO: Fetch purchases from API
    setPurchases([]);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading purchases...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          My Purchases
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          View your purchased products and resources.
        </p>
      </motion.div>

      {purchases.length > 0 ? (
        <div className="space-y-4">
          {/* Purchases list will be rendered here */}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
        >
          <svg className="w-16 h-16 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h3 className="text-lg font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            No purchases yet
          </h3>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            You haven't purchased any products or resources yet.
          </p>
        </motion.div>
      )}
    </div>
  );
}


