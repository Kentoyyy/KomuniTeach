'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentUser } from '../utils/auth';
import Avatar from './Avatar';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiverId: string;
  receiverName: string;
  listingId?: string;
  listingTitle?: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  read: boolean;
  created_at: string;
}

export default function ChatModal({ isOpen, onClose, receiverId, receiverName, listingId, listingTitle }: ChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (isOpen && currentUser) {
      loadMessages();
      // Poll for new messages every 3 seconds when modal is open
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen, currentUser, receiverId, listingId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    if (!currentUser) return;

    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.append('receiver_id', receiverId);
      if (listingId) {
        params.append('listing_id', listingId);
      }

      const response = await fetch(`/api/messages?${params.toString()}`, {
        method: 'GET',
        credentials: 'include',
      });

      const data = await response.json();
      if (data.success && data.messages) {
        setMessages(data.messages);
        
        // Mark messages as read when modal is open
        const unreadIds = data.messages
          .filter((msg: any) => msg.receiver_id === currentUser.id && !msg.read)
          .map((msg: any) => msg.id);
        
        if (unreadIds.length > 0) {
          // Messages are automatically marked as read by the API when receiverId is provided
          // But we'll refresh to update the UI
          setTimeout(loadMessages, 500);
        }
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || isSending) return;

    try {
      setIsSending(true);
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          receiver_id: receiverId,
          listing_id: listingId || null,
          message: newMessage.trim(),
        }),
      });

      const data = await response.json();
      if (data.success && data.message) {
        setMessages(prev => [...prev, data.message]);
        setNewMessage('');
      } else {
        alert(data.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!currentUser) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto w-full max-w-2xl h-[80vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] p-4 text-white flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <Avatar name={receiverName} size="md" />
                  <div>
                    <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-outfit)' }}>
                      {receiverName}
                    </h2>
                    {listingTitle && (
                      <p className="text-sm text-white/90" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {listingTitle}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-all"
                  aria-label="Close modal"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {isLoading && messages.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2EC4B6] mx-auto mb-2"></div>
                    <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      Loading messages...
                    </p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      No messages yet. Start the conversation!
                    </p>
                  </div>
                ) : (
                  messages.map((msg: any) => {
                    const isOwn = msg.sender_id === currentUser.id;
                    const senderName = isOwn ? currentUser.name : (msg.sender?.name || receiverName);
                    const senderEmail = isOwn ? currentUser.email : (msg.sender?.email);
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'} gap-2 items-end`}
                      >
                        {!isOwn && (
                          <Avatar name={senderName} size="sm" email={senderEmail} />
                        )}
                        <div
                          className={`max-w-[75%] rounded-lg px-4 py-2 ${
                            isOwn
                              ? 'bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] text-white'
                              : 'bg-white border border-[#E5E7EB] text-[#1F2A37]'
                          }`}
                        >
                          <p className="text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
                            {msg.message}
                          </p>
                          <p
                            className={`text-xs mt-1 ${
                              isOwn ? 'text-white/70' : 'text-[#6B7280]'
                            }`}
                            style={{ fontFamily: 'var(--font-nunito)' }}
                          >
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        {isOwn && (
                          <Avatar name={currentUser.name} size="sm" email={currentUser.email} />
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t border-[#E5E7EB] bg-white flex-shrink-0">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                    disabled={isSending}
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || isSending}
                    className="px-6 py-2 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    {isSending ? 'Sending...' : 'Send'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

