'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser } from '../../utils/auth';

export default function CommunityForumPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      setIsLoading(false);
    };
    loadUser();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading community...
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
          Community Forum
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Connect with other learners, ask questions, and share knowledge.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
      >
        <svg className="w-16 h-16 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
        <h3 className="text-lg font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Community Forum Coming Soon
        </h3>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          The community forum feature is under development. Check back soon!
        </p>
      </motion.div>
    </div>
  );
}


