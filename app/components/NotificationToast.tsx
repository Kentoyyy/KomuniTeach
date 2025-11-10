'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';

export interface Notification {
  id: string;
  type: 'enrollment' | 'message' | 'booking' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  link?: string;
}

interface NotificationToastProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

export default function NotificationToast({ notifications, onDismiss }: NotificationToastProps) {
  // Auto-dismiss notifications after 8 seconds
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    notifications.forEach((notification) => {
      const timer = setTimeout(() => {
        onDismiss(notification.id);
      }, 8000);
      timers.push(timer);
    });
    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [notifications, onDismiss]);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 300, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="bg-white rounded-lg shadow-2xl border border-[#E5E7EB] p-4 flex items-start gap-3 pointer-events-auto"
          >
            {/* Icon with Animation */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse ${
              notification.type === 'enrollment' 
                ? 'bg-[#B2EBF2]' 
                : notification.type === 'message'
                ? 'bg-[#C8E6C9]'
                : 'bg-[#FFF9C4]'
            }`}>
              {notification.type === 'enrollment' ? (
                <svg className="w-5 h-5 text-[#2EC4B6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : notification.type === 'message' ? (
                <svg className="w-5 h-5 text-[#4CAF50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-[#F57F17]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-[#1F2A37] text-sm mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                {notification.title}
              </h4>
              <p className="text-xs text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                {notification.message}
              </p>
              <p className="text-xs text-[#9CA3AF]" style={{ fontFamily: 'var(--font-nunito)' }}>
                {notification.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
              {notification.link && (
                <a
                  href={notification.link}
                  className="text-xs text-[#2EC4B6] hover:text-[#26A69A] font-medium mt-1 inline-block"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  View →
                </a>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={() => onDismiss(notification.id)}
              className="text-[#9CA3AF] hover:text-[#6B7280] transition-colors flex-shrink-0"
              aria-label="Dismiss notification"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

