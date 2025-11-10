'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser } from '../../utils/auth';
import { getMessages, Message } from '../../utils/messages';
import ChatModal from '../../components/ChatModal';
import Avatar from '../../components/Avatar';

export default function InstructorMessagesPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<{
    receiverId: string;
    receiverName: string;
    listingId?: string;
    listingTitle?: string;
  } | null>(null);

  // Group messages by conversation
  const conversations = messages.reduce((acc, msg: any) => {
    if (!currentUser) return acc;
    
    const otherUserId = msg.sender_id === currentUser.id ? msg.receiver_id : msg.sender_id;
    const key = `${otherUserId}-${msg.listing_id || 'general'}`;

    if (!acc[key]) {
      acc[key] = {
        otherUserId,
        otherUserName: (msg.sender_id === currentUser.id ? msg.receiver : msg.sender)?.name || 'User',
        listingId: msg.listing_id,
        listingTitle: msg.listing?.title,
        lastMessage: msg.message,
        lastMessageTime: msg.created_at,
        unread: msg.receiver_id === currentUser.id && !msg.read,
        messages: [],
      };
    }

    acc[key].messages.push(msg);
    if (new Date(msg.created_at) > new Date(acc[key].lastMessageTime)) {
      acc[key].lastMessage = msg.message;
      acc[key].lastMessageTime = msg.created_at;
    }
    if (msg.receiver_id === currentUser.id && !msg.read) {
      acc[key].unread = true;
    }

    return acc;
  }, {} as Record<string, any>);

  const conversationList = Object.values(conversations).sort((a: any, b: any) =>
    new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
  );

  useEffect(() => {
    const loadData = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);

      try {
        const allMessages = await getMessages();
        setMessages(allMessages);
      } catch (error) {
        console.error('Error loading messages:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
    
    // Poll for new messages every 5 seconds
    const interval = setInterval(loadData, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Check for URL params to open specific conversation (only once)
  useEffect(() => {
    if (typeof window !== 'undefined' && messages.length > 0 && currentUser && !selectedConversation) {
      const params = new URLSearchParams(window.location.search);
      const receiverId = params.get('receiver');
      const listingId = params.get('listing');
      
      if (receiverId && conversationList.length > 0) {
        const conv = conversationList.find((c: any) => 
          c.otherUserId === receiverId && (!listingId || c.listingId === listingId)
        );
        if (conv) {
          setSelectedConversation({
            receiverId: conv.otherUserId,
            receiverName: conv.otherUserName,
            listingId: conv.listingId,
            listingTitle: conv.listingTitle,
          });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, currentUser?.id, selectedConversation]);

  const unreadCount = conversationList.filter((c: any) => c.unread).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Messages
            {unreadCount > 0 && (
              <span className="ml-2 px-3 py-1 bg-red-500 text-white text-sm rounded-full">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Chat with your students
          </p>
        </div>
      </div>

      {/* Conversations List */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading messages...
          </p>
        </div>
      ) : conversationList.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
        >
          <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            No messages yet
          </h3>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Messages from students will appear here
          </p>
        </motion.div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
          {conversationList.map((conv: any, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedConversation({
                receiverId: conv.otherUserId,
                receiverName: conv.otherUserName,
                listingId: conv.listingId,
                listingTitle: conv.listingTitle,
              })}
              className={`w-full p-4 text-left hover:bg-[#F7F9FA] transition-colors ${conv.unread ? 'bg-[#B2EBF2]/20' : ''}`}
            >
              <div className="flex items-center gap-4">
                <Avatar 
                  name={conv.otherUserName} 
                  size="lg"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-[#1F2A37] truncate" style={{ fontFamily: 'var(--font-outfit)' }}>
                      {conv.otherUserName}
                    </p>
                    {conv.unread && (
                      <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></span>
                    )}
                  </div>
                  {conv.listingTitle && (
                    <p className="text-xs text-[#6B7280] mb-1 truncate" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {conv.listingTitle}
                    </p>
                  )}
                  <p className={`text-sm truncate ${conv.unread ? 'font-semibold text-[#1F2A37]' : 'text-[#6B7280]'}`} style={{ fontFamily: 'var(--font-nunito)' }}>
                    {conv.lastMessage}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {new Date(conv.lastMessageTime).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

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
    </div>
  );
}

