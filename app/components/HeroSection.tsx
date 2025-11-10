'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentUser } from '../utils/auth';
import { getListings } from '../utils/listings';
import { getBookings } from '../utils/bookings';
import { getForumPosts, ForumPost } from '../utils/forum';
import Avatar from './Avatar';

interface HeroSectionProps {
  onOpenRegistration?: (role?: 'learner' | 'instructor') => void;
}

export default function HeroSection({ onOpenRegistration }: HeroSectionProps) {
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [activeLearners, setActiveLearners] = useState(0);
  const [totalInstructors, setTotalInstructors] = useState(0);
  const [popularPosts, setPopularPosts] = useState<ForumPost[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);

  // Load user, listings, and popular posts data
  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);

        // Load listings (bookings require auth, so handle gracefully)
        const allListings = await getListings({ status: 'active' });
        
        let allBookings: any[] = [];
        try {
          allBookings = await getBookings();
        } catch (error) {
          // If not authenticated, bookings will be empty - this is fine for public view
          console.log('Could not fetch bookings (not authenticated or error):', error);
        }

        setListings(allListings);

        // Count unique learners
        const uniqueLearners = new Set(allBookings.map(b => b.learner_id)).size;
        setActiveLearners(uniqueLearners);

        // Get unique instructors from listings
        const uniqueInstructors = new Set(allListings.map(l => l.instructor_id)).size;
        setTotalInstructors(uniqueInstructors);

        // Load popular forum posts (sorted by likes + comments)
        try {
          const allPosts = await getForumPosts();
          // Sort by engagement (likes + comments), then by date
          const sortedPosts = allPosts
            .map(post => ({
              ...post,
              engagement: post.likes_count + post.comments_count,
            }))
            .sort((a, b) => {
              if (b.engagement !== a.engagement) {
                return b.engagement - a.engagement;
              }
              return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
          // Show top 3 popular posts
          setPopularPosts(sortedPosts.slice(0, 3));
        } catch (error) {
          console.error('Error loading forum posts:', error);
          setPopularPosts([]);
        } finally {
          setIsLoadingPosts(false);
        }
      } catch (error) {
        console.error('Error loading hero data:', error);
        setIsLoadingPosts(false);
      }
    };

    loadData();
    
    // Refresh popular posts every 30 seconds
    const interval = setInterval(() => {
      const refreshPosts = async () => {
        try {
          const allPosts = await getForumPosts();
          const sortedPosts = allPosts
            .map(post => ({
              ...post,
              engagement: post.likes_count + post.comments_count,
            }))
            .sort((a, b) => {
              if (b.engagement !== a.engagement) {
                return b.engagement - a.engagement;
              }
              return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
          setPopularPosts(sortedPosts.slice(0, 3));
        } catch (error) {
          console.error('Error refreshing posts:', error);
        }
      };
      refreshPosts();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handlePostClick = (post: ForumPost) => {
    setSelectedPost(post);
  };

  const handleCloseModal = () => {
    setSelectedPost(null);
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedPost) {
        handleCloseModal();
      }
    };

    if (selectedPost) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedPost]);

  // Helper function to get time ago
  const getTimeAgo = (date: string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInSeconds = Math.floor((now.getTime() - postDate.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return postDate.toLocaleDateString();
  };

  return (
    <section id="home" className="relative pt-24 sm:pt-28 md:pt-32 lg:pt-36 pb-12 sm:pb-16 md:pb-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-[#B2EBF2]/30 via-[#F7F9FA] to-[#FFE0E0]/20">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%232EC4B6' stroke-width='0.5' stroke-dasharray='5,5' opacity='0.08'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid)' /%3E%3C/svg%3E")` }}></div>
      
      {/* Glowing teal and coral orbs with low opacity */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#2EC4B6]/15 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob -z-10" style={{ boxShadow: '0 0 100px rgba(46, 196, 182, 0.1)' }}></div>
      <div className="absolute top-40 left-10 w-96 h-96 bg-[#FF6B6B]/12 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-blob animation-delay-2000 -z-10" style={{ boxShadow: '0 0 120px rgba(255, 107, 107, 0.08)' }}></div>
      <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-[#4DD0E1]/10 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-4000 -z-10" style={{ boxShadow: '0 0 80px rgba(77, 208, 225, 0.06)' }}></div>
      
      {/* Additional subtle glowing effect */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2EC4B6]/5 rounded-full filter blur-[120px] opacity-20 -z-10"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-[600px] lg:min-h-[700px]">
          <motion.div 
            className="text-center lg:text-left order-1 w-full"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B2EBF2] border border-[#80DEEA] mb-6"
            >
              <svg className="w-4 h-4 text-[#2EC4B6]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              <span className="text-xs font-medium text-[#26A69A]" style={{ fontFamily: 'var(--font-nunito)' }}>
                Built for Local Communities
              </span>
            </motion.div>

            <h1 
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-[#1F2A37] mb-6 leading-tight tracking-tight"
              style={{ fontFamily: 'var(--font-outfit)', fontWeight: 800 }}
            >
              Learn. Share.{' '}
              <span className="bg-gradient-to-r from-[#2EC4B6] to-[#FF6B6B] bg-clip-text text-transparent">
                Grow Together.
              </span>
            </h1>
            <p 
              className="text-base sm:text-lg text-[#6B7280] mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Create your community, launch workshops, and start sharing knowledge from day one. Connect with local learners and instructors.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-6">
              {!currentUser ? (
                <>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onOpenRegistration?.('learner')}
                    className="bg-[#2EC4B6] text-white px-8 py-3 rounded-lg hover:bg-[#26A69A] transition-all shadow-lg hover:shadow-xl text-sm font-medium w-full sm:w-auto inline-flex items-center justify-center gap-2"
                    style={{ 
                      fontFamily: 'var(--font-nunito)',
                      boxShadow: '0 4px 14px 0 rgba(46, 196, 182, 0.3), 0 2px 4px 0 rgba(46, 196, 182, 0.2)'
                    }}
                  >
                    Start Free Today
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onOpenRegistration?.('instructor')}
                    className="bg-white border-2 border-[#E5E7EB] text-[#1F2A37] px-8 py-3 rounded-lg hover:border-[#FF6B6B] hover:text-[#FF6B6B] transition-all text-sm font-medium w-full sm:w-auto inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Join as Instructor
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </motion.button>
                </>
              ) : (
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.href = currentUser.role === 'instructor' ? '/instructor' : '/learner'}
                  className="bg-[#2EC4B6] text-white px-8 py-3 rounded-lg hover:bg-[#26A69A] transition-all shadow-lg hover:shadow-xl text-sm font-medium w-full sm:w-auto inline-flex items-center justify-center gap-2"
                  style={{ 
                    fontFamily: 'var(--font-nunito)',
                    boxShadow: '0 4px 14px 0 rgba(46, 196, 182, 0.3), 0 2px 4px 0 rgba(46, 196, 182, 0.2)'
                  }}
                >
                  Go to Dashboard
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </motion.button>
              )}
            </div>

            <div className="flex items-center gap-6 justify-center lg:justify-start text-sm text-[#6B7280]">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#2EC4B6] rounded-full animate-pulse"></div>
                <span style={{ fontFamily: 'var(--font-nunito)' }}>{activeLearners} Active Learners</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#FF6B6B] rounded-full animate-pulse"></div>
                <span style={{ fontFamily: 'var(--font-nunito)' }}>{totalInstructors} Instructors</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="relative w-full order-2 lg:order-2 hidden lg:block"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="relative w-full max-w-2xl mx-auto h-[600px]">
              <svg className="absolute inset-0 w-full h-full -z-10" style={{ opacity: 0.2 }}>
                <defs>
                  <pattern id="dashed-line" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                    <path d="M0,50 L100,50" stroke="#2EC4B6" strokeWidth="2" strokeDasharray="5,5" fill="none" opacity="0.2"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#dashed-line)"/>
                <line x1="20%" y1="30%" x2="50%" y2="45%" stroke="#2EC4B6" strokeWidth="2" strokeDasharray="5,5" opacity="0.15"/>
                <line x1="80%" y1="25%" x2="60%" y2="40%" stroke="#FF6B6B" strokeWidth="2" strokeDasharray="5,5" opacity="0.15"/>
                <line x1="25%" y1="70%" x2="55%" y2="55%" stroke="#4DD0E1" strokeWidth="2" strokeDasharray="5,5" opacity="0.15"/>
              </svg>

              <motion.div
                className="absolute top-0 left-0 w-80 bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] overflow-hidden"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                whileHover={{ y: -10, scale: 1.02 }}
              >
                <div className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] px-6 py-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white font-semibold text-sm" style={{ fontFamily: 'var(--font-outfit)' }}>KomuniTeach</h3>
                    <span className="text-white/80 text-xs" style={{ fontFamily: 'var(--font-nunito)' }}>Dashboard</span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-4">
                    <p className="text-sm text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {currentUser ? `Welcome back, ${currentUser.name?.split(' ')[0] || 'User'}!` : 'Welcome to KomuniTeach!'}
                    </p>
                    <p className="text-lg font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>Communities</p>
                    <p className="text-xs text-[#6B7280] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>Popular Posts</p>
                  </div>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {isLoadingPosts ? (
                      [1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-[#F7F9FA] rounded-lg animate-pulse">
                          <div className="w-10 h-10 bg-[#E5E7EB] rounded-full"></div>
                          <div className="flex-1">
                            <div className="h-3 bg-[#E5E7EB] rounded mb-2 w-3/4"></div>
                            <div className="h-2 bg-[#E5E7EB] rounded w-1/2"></div>
                          </div>
                        </div>
                      ))
                    ) : popularPosts.length > 0 ? (
                      popularPosts.map((post, index) => (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => handlePostClick(post)}
                          className="flex items-start gap-3 p-3 bg-white rounded-lg border border-[#E5E7EB] cursor-pointer transition-all hover:shadow-md hover:border-[#2EC4B6] hover:scale-[1.02] group"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Avatar 
                            name={post.instructor?.name || 'Instructor'} 
                            email={post.instructor?.email}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-sm font-semibold text-[#1F2A37] truncate" style={{ fontFamily: 'var(--font-outfit)' }}>
                                {post.instructor?.name || 'Instructor'}
                              </p>
                              <span className="text-xs text-[#6B7280] whitespace-nowrap" style={{ fontFamily: 'var(--font-nunito)' }}>
                                {getTimeAgo(post.created_at)}
                              </span>
                            </div>
                            <p className="text-xs font-medium text-[#1F2A37] line-clamp-1 mb-1 group-hover:text-[#2EC4B6] transition-colors" style={{ fontFamily: 'var(--font-outfit)' }}>
                              {post.title}
                            </p>
                            <p className="text-xs text-[#6B7280] line-clamp-2 mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                              {post.content}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-[#6B7280]">
                              <div className="flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                                <span>{post.likes_count}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <span>{post.comments_count}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          No popular posts yet
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Most Popular Post Card */}
              {popularPosts.length > 0 && (
                <motion.div
                  className="absolute top-20 right-0 w-72 bg-white rounded-xl shadow-xl border border-[#E5E7EB] p-5 cursor-pointer"
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                  whileHover={{ x: -10, scale: 1.02 }}
                  onClick={() => handlePostClick(popularPosts[0])}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar 
                      name={popularPosts[0].instructor?.name || 'Instructor'} 
                      email={popularPosts[0].instructor?.email}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1F2A37] truncate" style={{ fontFamily: 'var(--font-outfit)' }}>
                        {popularPosts[0].instructor?.name || 'Instructor'}
                      </p>
                      <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {getTimeAgo(popularPosts[0].created_at)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-[#1F2A37] mb-2 line-clamp-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {popularPosts[0].title}
                  </p>
                  <p className="text-sm text-[#6B7280] mb-3 leading-relaxed line-clamp-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {popularPosts[0].content}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-[#6B7280]">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill={popularPosts[0].isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span className="font-semibold">{popularPosts[0].likes_count}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span className="font-semibold">{popularPosts[0].comments_count}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              <motion.div
                className="absolute bottom-10 left-10 w-64 bg-white rounded-xl shadow-xl border border-[#E5E7EB] p-5"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.6 }}
                whileHover={{ y: -10, scale: 1.02 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827]" style={{ fontFamily: 'var(--font-outfit)' }}>New Workshop</p>
                    <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>Python Basics</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>Students enrolled</span>
                    <span className="font-medium text-[#1F2A37]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {listings.reduce((total, listing) => {
                        // This is a mock count - in a real scenario, you'd fetch bookings per listing
                        return total;
                      }, 0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-[#2EC4B6] to-[#FF6B6B] h-2 rounded-full" style={{ width: listings.length > 0 ? '75%' : '0%' }}></div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="absolute bottom-20 right-20 w-56 bg-gradient-to-br from-[#2EC4B6] to-[#FF6B6B] rounded-2xl shadow-2xl p-6 text-white"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1.1, duration: 0.6 }}
                whileHover={{ scale: 1.05, rotate: 2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
                <p className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>{listings.length}</p>
                <p className="text-sm opacity-90" style={{ fontFamily: 'var(--font-nunito)' }}>Active Classes</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Post Detail Modal */}
      <AnimatePresence>
        {selectedPost && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-[101] flex items-center justify-center p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Modal Header */}
                <div className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] px-6 py-5 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar 
                        name={selectedPost.instructor?.name || 'Instructor'} 
                        email={selectedPost.instructor?.email}
                        size="lg"
                      />
                      <div>
                        <h3 className="text-white font-semibold text-lg" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {selectedPost.instructor?.name || 'Instructor'}
                        </h3>
                        <p className="text-white/80 text-xs" style={{ fontFamily: 'var(--font-nunito)' }}>
                          {getTimeAgo(selectedPost.created_at)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleCloseModal}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                      aria-label="Close modal"
                    >
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Modal Content */}
                <div className="p-6">
                  <h2 className="text-xl font-bold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {selectedPost.title}
                  </h2>
                  <p className="text-sm text-[#6B7280] mb-6 leading-relaxed whitespace-pre-line" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {selectedPost.content}
                  </p>

                  <div className="flex items-center gap-4 pt-4 border-t border-[#E5E7EB]">
                    <div className="flex items-center gap-2 text-[#6B7280]">
                      <svg className="w-5 h-5" fill={selectedPost.isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span className="font-semibold">{selectedPost.likes_count} likes</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#6B7280]">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span className="font-semibold">{selectedPost.comments_count} comments</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
