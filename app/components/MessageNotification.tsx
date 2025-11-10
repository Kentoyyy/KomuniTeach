'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { getUnreadCount, getMessages } from '../utils/messages';
import ChatModal from './ChatModal';
import Avatar from './Avatar';

interface MessageNotificationProps {
  currentUserId: string;
  role: 'learner' | 'instructor' | 'admin';
}

export default function MessageNotification({ currentUserId, role }: MessageNotificationProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<{ receiverId: string; receiverName: string; listingId?: string; listingTitle?: string } | null>(null);

  useEffect(() => {
    loadUnreadCount();
    // Poll for new messages every 5 seconds
    const interval = setInterval(loadUnreadCount, 5000);
    return () => clearInterval(interval);
  }, [currentUserId]);

  const loadUnreadCount = async () => {
    try {
      const messages = await getMessages();
      // Filter unread messages where current user is receiver
      const unread = messages.filter(msg => msg.receiver_id === currentUserId && !msg.read);
      setUnreadCount(unread.length);
      
      // Get recent conversations
      const conversations = getRecentConversations(messages, currentUserId);
      setRecentMessages(conversations);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  const getRecentConversations = (messages: any[], userId: string) => {
    // Group messages by sender/receiver
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      const otherUserId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
      const key = `${otherUserId}-${msg.listing_id || 'general'}`;
      
      const otherUser = msg.sender_id === userId ? msg.receiver : msg.sender;
      const existing = conversationsMap.get(key);
      
      if (!existing || new Date(msg.created_at) > new Date(existing.lastMessage)) {
        conversationsMap.set(key, {
          otherUserId,
          otherUserName: otherUser?.name || 'User',
          listingId: msg.listing_id,
          listingTitle: msg.listing?.title,
          lastMessage: msg.created_at,
          unread: msg.receiver_id === userId && !msg.read,
          lastMessageText: msg.message,
        });
      } else if (msg.receiver_id === userId && !msg.read) {
        // Update unread status
        existing.unread = true;
      }
    });
    
    // Sort by last message time and return top 5
    return Array.from(conversationsMap.values())
      .sort((a, b) => new Date(b.lastMessage).getTime() - new Date(a.lastMessage).getTime())
      .slice(0, 5);
  };

  // Always show notification bell, even if no messages
  // Users can click to see messages page

  return (
    <>
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-[#6B7280] hover:text-[#1F2A37] transition-colors"
        aria-label="Messages"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-[#E5E7EB] z-50 max-h-96 overflow-y-auto"
            >
              <div className="p-4 border-b border-[#E5E7EB]">
                <h3 className="font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                  Messages {unreadCount > 0 && `(${unreadCount} unread)`}
                </h3>
              </div>
              <div className="divide-y divide-[#E5E7EB]">
                {recentMessages.length === 0 ? (
                  <div className="p-4 text-center text-sm text-[#6B7280]">
                    No messages yet
                  </div>
                ) : (
                  recentMessages.map((conv, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSelectedConversation({
                          receiverId: conv.otherUserId,
                          receiverName: conv.otherUserName,
                          listingId: conv.listingId,
                          listingTitle: conv.listingTitle,
                        });
                        setIsOpen(false);
                      }}
                      className="w-full p-4 text-left hover:bg-[#F7F9FA] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar 
                          name={conv.otherUserName} 
                          size="md"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#1F2A37] truncate" style={{ fontFamily: 'var(--font-outfit)' }}>
                            {conv.otherUserName}
                          </p>
                          {conv.listingTitle && (
                            <p className="text-xs text-[#6B7280] truncate" style={{ fontFamily: 'var(--font-nunito)' }}>
                              {conv.listingTitle}
                            </p>
                          )}
                        </div>
                        {conv.unread && (
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        )}
                      </div>
                    </button>
                  ))
                )}
                <Link
                  href={role === 'instructor' ? '/instructor/messages' : '/learner/messages'}
                  className="block p-4 text-center text-sm text-[#2EC4B6] hover:bg-[#F7F9FA] transition-colors font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                  onClick={() => setIsOpen(false)}
                >
                  View All Messages →
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Chat Modal */}
      {selectedConversation && (
        <ChatModal
          isOpen={!!selectedConversation}
          onClose={() => setSelectedConversation(null)}
          receiverId={selectedConversation.receiverId}
          receiverName={selectedConversation.receiverName}
          listingId={selectedConversation.listingId}
          listingTitle={selectedConversation.listingTitle}
        />
      )}
    </>
  );
}

