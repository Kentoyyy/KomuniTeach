'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser } from '../../utils/auth';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  created_at: string;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  requirement: string;
}

export default function AchievementsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      setIsLoading(false);
    };
    loadUser();
  }, []);

  // Badges data (placeholder - will be fetched from API later)
  const badges: Badge[] = [
    {
      id: '1',
      name: 'Active Learner',
      description: 'Attend 5 classes',
      icon: '🧑‍🎓',
      unlocked: false,
      progress: 0,
      requirement: '5 classes attended',
    },
    {
      id: '2',
      name: 'Community Helper',
      description: 'Make 10 forum posts',
      icon: '💬',
      unlocked: false,
      progress: 0,
      requirement: '10 forum posts',
    },
    {
      id: '3',
      name: 'Top Reviewer',
      description: 'Write 3 reviews',
      icon: '🌟',
      unlocked: false,
      progress: 0,
      requirement: '3 reviews written',
    },
    {
      id: '4',
      name: 'Early Bird',
      description: 'Book your first class',
      icon: '🐦',
      unlocked: false,
      progress: 0,
      requirement: '1 class booked',
    },
    {
      id: '5',
      name: 'Dedicated Learner',
      description: 'Complete 10 classes',
      icon: '📚',
      unlocked: false,
      progress: 0,
      requirement: '10 classes completed',
    },
    {
      id: '6',
      name: 'Social Butterfly',
      description: 'Join 5 community discussions',
      icon: '🦋',
      unlocked: false,
      progress: 0,
      requirement: '5 discussions joined',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading achievements...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          Achievements & Badges
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Track your progress and unlock badges as you learn and engage with the community.
        </p>
      </motion.div>

      {/* Points Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] rounded-xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/80 mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
              Total Points
            </p>
            <p className="text-4xl font-bold" style={{ fontFamily: 'var(--font-outfit)' }}>
              {totalPoints}
            </p>
          </div>
          <div className="text-6xl">⭐</div>
        </div>
      </motion.div>

      {/* Badges Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <h2 className="text-xl font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
          Your Badges
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
              className={`bg-white rounded-xl border-2 p-6 ${
                badge.unlocked
                  ? 'border-[#2EC4B6] shadow-lg'
                  : 'border-[#E5E7EB] opacity-60'
              }`}
            >
              <div className="text-center">
                <div className={`text-6xl mb-4 ${badge.unlocked ? '' : 'grayscale'}`}>
                  {badge.icon}
                </div>
                <h3 className="text-lg font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                  {badge.name}
                </h3>
                <p className="text-sm text-[#6B7280] mb-4" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {badge.description}
                </p>
                {badge.unlocked ? (
                  <div className="bg-[#B2EBF2] text-[#2EC4B6] px-3 py-1 rounded-full text-xs font-medium inline-block" style={{ fontFamily: 'var(--font-nunito)' }}>
                    ✓ Unlocked
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="bg-[#E5E7EB] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] h-full transition-all duration-500"
                        style={{ width: `${badge.progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {badge.requirement}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Progress Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-6"
      >
        <h2 className="text-xl font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
          Next Milestone
        </h2>
        <div className="space-y-4">
          {badges.filter(b => !b.unlocked).slice(0, 3).map((badge) => (
            <div key={badge.id} className="flex items-center gap-4">
              <div className="text-3xl">{badge.icon}</div>
              <div className="flex-1">
                <p className="font-medium text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                  {badge.name}
                </p>
                <div className="bg-[#E5E7EB] rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] h-full transition-all duration-500"
                    style={{ width: `${badge.progress}%` }}
                  />
                </div>
                <p className="text-xs text-[#6B7280] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {badge.requirement}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}


