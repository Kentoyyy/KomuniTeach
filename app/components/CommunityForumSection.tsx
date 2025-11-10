'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentUser } from '../utils/auth';
import { getForumPosts, createForumPost, togglePostLike, getPostComments, createComment, ForumPost, ForumComment } from '../utils/forum';
import Avatar from './Avatar';

export default function CommunityForumSection() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);
        const forumPosts = await getForumPosts();
        setPosts(forumPosts);
      } catch (error) {
        console.error('Error loading forum data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleLikePost = async (postId: string) => {
    if (!currentUser) return;

    try {
      const result = await togglePostLike(postId);
      if (result.success) {
        // Update posts list
        setPosts(prevPosts =>
          prevPosts.map(post => {
            if (post.id === postId) {
              return {
                ...post,
                isLiked: result.liked,
                likes_count: result.liked ? post.likes_count + 1 : post.likes_count - 1,
              };
            }
            return post;
          })
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleOpenPost = async (post: ForumPost) => {
    setSelectedPost(post);
    setIsCommentsLoading(true);
    try {
      const postComments = await getPostComments(post.id);
      setComments(postComments);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setIsCommentsLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !newComment.trim() || !currentUser || isSubmittingComment) return;

    try {
      setIsSubmittingComment(true);
      const result = await createComment(selectedPost.id, newComment);
      if (result.success && result.comment) {
        setComments(prev => [...prev, result.comment!]);
        setNewComment('');
        // Update comments count
        setPosts(prevPosts =>
          prevPosts.map(post => {
            if (post.id === selectedPost.id) {
              return {
                ...post,
                comments_count: post.comments_count + 1,
              };
            }
            return post;
          })
        );
        if (selectedPost) {
          setSelectedPost({
            ...selectedPost,
            comments_count: selectedPost.comments_count + 1,
          });
        }
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      alert('Failed to submit comment. Please try again.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim() || !currentUser || isSubmittingPost) return;

    try {
      setIsSubmittingPost(true);
      const result = await createForumPost({
        title: newPostTitle.trim(),
        content: newPostContent.trim(),
      });
      if (result.success && result.post) {
        setPosts(prev => [result.post!, ...prev]);
        setNewPostTitle('');
        setNewPostContent('');
        setShowPostModal(false);
        setIsSubmittingPost(false);
      } else {
        const errorMessage = result.error || 'Failed to create post. Please try again.';
        alert(errorMessage);
        setIsSubmittingPost(false);
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Network error. Please check your connection and try again.');
      setIsSubmittingPost(false);
    }
  };

  // Show only first 3 posts on landing page
  const displayedPosts = posts.slice(0, 3);

  return (
    <section id="community-forum" className="relative py-20 sm:py-24 md:py-28 lg:py-32 bg-gradient-to-br from-[#F7F9FA] via-white to-[#F0FDFF] overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-[#2EC4B6]/10 to-[#26A69A]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-br from-[#B2EBF2]/10 to-[#2EC4B6]/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-[#E0F7FA]/20 to-transparent rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#2EC4B6]/10 to-[#26A69A]/10 border border-[#2EC4B6]/20 rounded-full mb-6"
          >
            <svg className="w-5 h-5 text-[#2EC4B6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span className="text-sm font-semibold text-[#2EC4B6]" style={{ fontFamily: 'var(--font-nunito)' }}>
              Community Discussions
            </span>
          </motion.div>

          <h2 
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 tracking-tight bg-gradient-to-r from-[#1F2A37] via-[#2EC4B6] to-[#1F2A37] bg-clip-text text-transparent"
            style={{ fontFamily: 'var(--font-outfit)', fontWeight: 800 }}
          >
            Community Forum
          </h2>
          <p 
            className="text-lg sm:text-xl text-[#6B7280] font-medium max-w-3xl mx-auto leading-relaxed"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Join the conversation! Instructors share insights and learners ask questions. Be part of our vibrant learning community.
          </p>
        </motion.div>

        {/* Create Post Button (for instructors) */}
        {currentUser?.role === 'instructor' && currentUser?.approved && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12 flex justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPostModal(true)}
              className="group relative px-8 py-4 bg-gradient-to-r from-[#2EC4B6] via-[#26A69A] to-[#2EC4B6] text-white rounded-2xl hover:shadow-2xl hover:shadow-[#2EC4B6]/50 transition-all duration-300 font-semibold inline-flex items-center gap-3 overflow-hidden"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              <svg className="w-6 h-6 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span className="relative z-10 text-base">Create New Post</span>
              <svg className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </motion.button>
          </motion.div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#E5E7EB]/50 p-6 animate-pulse shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-[#E5E7EB] rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-[#E5E7EB] rounded mb-2 w-3/4"></div>
                    <div className="h-3 bg-[#E5E7EB] rounded w-1/2"></div>
                  </div>
                </div>
                <div className="h-5 bg-[#E5E7EB] rounded mb-3"></div>
                <div className="h-3 bg-[#E5E7EB] rounded mb-2"></div>
                <div className="h-3 bg-[#E5E7EB] rounded w-5/6"></div>
              </div>
            ))}
          </div>
        ) : displayedPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5, type: "spring" }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative bg-white/90 backdrop-blur-sm rounded-2xl border border-[#E5E7EB]/50 p-6 hover:shadow-2xl hover:shadow-[#2EC4B6]/20 hover:border-[#2EC4B6]/30 transition-all duration-300 cursor-pointer overflow-hidden"
                onClick={() => handleOpenPost(post)}
              >
                {/* Gradient Overlay on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#2EC4B6]/0 via-[#2EC4B6]/0 to-[#26A69A]/0 group-hover:from-[#2EC4B6]/5 group-hover:via-[#2EC4B6]/3 group-hover:to-[#26A69A]/5 transition-all duration-300 pointer-events-none"></div>
                
                {/* Decorative Corner */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#2EC4B6]/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="relative">
                      <Avatar 
                        name={post.instructor?.name || 'Instructor'} 
                        email={post.instructor?.email}
                        size="lg"
                      />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] rounded-full border-2 border-white flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-bold text-[#1F2A37] text-sm" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {post.instructor?.name || 'Instructor'}
                        </p>
                        <span className="px-2.5 py-0.5 bg-gradient-to-r from-[#B2EBF2] to-[#E0F7FA] text-[#2EC4B6] text-xs font-semibold rounded-full border border-[#2EC4B6]/20" style={{ fontFamily: 'var(--font-nunito)' }}>
                          Instructor
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-[#1F2A37] mb-3 line-clamp-2 group-hover:text-[#2EC4B6] transition-colors duration-300" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {post.title}
                  </h3>

                  {/* Content Preview */}
                  <p className="text-sm text-[#6B7280] line-clamp-3 mb-5 leading-relaxed" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {post.content}
                  </p>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-[#E5E7EB]/50">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLikePost(post.id);
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                        post.isLiked
                          ? 'bg-gradient-to-r from-[#FFE0E0] to-[#FFCDD2] text-[#FF6B6B] shadow-md'
                          : 'bg-[#F7F9FA] text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#FF6B6B]'
                      }`}
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      <motion.svg 
                        className="w-5 h-5" 
                        fill={post.isLiked ? 'currentColor' : 'none'} 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                        animate={post.isLiked ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ duration: 0.3 }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </motion.svg>
                      <span className="text-sm font-semibold">{post.likes_count}</span>
                    </button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-[#F7F9FA] rounded-xl text-[#6B7280]">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {post.comments_count}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#2EC4B6] group-hover:translate-x-1 transition-transform duration-300">
                      <span className="text-xs font-semibold" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Read more
                      </span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-dashed border-[#E5E7EB] p-16 text-center"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-[#E5E7EB] to-[#F3F4F6] rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <svg className="w-10 h-10 text-[#9CA3AF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              No posts yet
            </h3>
            <p className="text-[#6B7280] mb-6" style={{ fontFamily: 'var(--font-nunito)' }}>
              Be the first to start a conversation in our community!
            </p>
            {currentUser?.role === 'instructor' && currentUser?.approved && (
              <button
                onClick={() => setShowPostModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-xl hover:shadow-lg transition-all font-semibold inline-flex items-center gap-2"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create First Post
              </button>
            )}
          </motion.div>
        )}

        {/* Post Detail Modal with Comments */}
        <AnimatePresence>
          {selectedPost && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  setSelectedPost(null);
                  setComments([]);
                  setNewComment('');
                }}
                className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
              />
              <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="pointer-events-auto w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-[#E5E7EB]/50"
                >
                  {/* Gradient Header */}
                  <div className="relative p-8 bg-gradient-to-br from-[#2EC4B6]/10 via-[#E0F7FA]/5 to-white border-b border-[#E5E7EB]/50">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#2EC4B6]/5 to-transparent rounded-full -mr-32 -mt-32"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="relative">
                            <Avatar 
                              name={selectedPost.instructor?.name || 'Instructor'} 
                              email={selectedPost.instructor?.email}
                              size="xl"
                            />
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] rounded-full border-2 border-white flex items-center justify-center">
                              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <p className="font-bold text-lg text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                                {selectedPost.instructor?.name || 'Instructor'}
                              </p>
                              <span className="px-3 py-1 bg-gradient-to-r from-[#B2EBF2] to-[#E0F7FA] text-[#2EC4B6] text-xs font-semibold rounded-full border border-[#2EC4B6]/30" style={{ fontFamily: 'var(--font-nunito)' }}>
                                Instructor
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span>{new Date(selectedPost.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                              <span>•</span>
                              <span>{new Date(selectedPost.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedPost(null);
                            setComments([]);
                            setNewComment('');
                          }}
                          className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-[#E5E7EB] transition-all border border-[#E5E7EB]/50 shadow-sm hover:shadow-md"
                          aria-label="Close modal"
                        >
                          <svg className="w-5 h-5 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <h2 className="text-3xl font-bold text-[#1F2A37] mb-4 leading-tight" style={{ fontFamily: 'var(--font-outfit)' }}>
                        {selectedPost.title}
                      </h2>
                      <p className="text-base text-[#6B7280] whitespace-pre-line mb-6 leading-relaxed" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {selectedPost.content}
                      </p>
                      <div className="flex items-center gap-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleLikePost(selectedPost.id)}
                          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
                            selectedPost.isLiked
                              ? 'bg-gradient-to-r from-[#FFE0E0] to-[#FFCDD2] text-[#FF6B6B] shadow-md'
                              : 'bg-[#F7F9FA] text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#FF6B6B]'
                          }`}
                          style={{ fontFamily: 'var(--font-nunito)' }}
                        >
                          <motion.svg 
                            className="w-5 h-5" 
                            fill={selectedPost.isLiked ? 'currentColor' : 'none'} 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                            animate={selectedPost.isLiked ? { scale: [1, 1.3, 1] } : {}}
                            transition={{ duration: 0.3 }}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </motion.svg>
                          <span className="font-semibold">{selectedPost.likes_count}</span>
                        </motion.button>
                        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#F7F9FA] rounded-xl text-[#6B7280]">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                          <span className="font-semibold" style={{ fontFamily: 'var(--font-nunito)' }}>
                            {selectedPost.comments_count} {selectedPost.comments_count === 1 ? 'comment' : 'comments'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div className="p-8 bg-white">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-1 h-6 bg-gradient-to-b from-[#2EC4B6] to-[#26A69A] rounded-full"></div>
                      <h3 className="text-xl font-bold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                        Comments
                      </h3>
                      <span className="px-3 py-1 bg-[#F7F9FA] text-[#6B7280] text-sm font-semibold rounded-full" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {selectedPost.comments_count}
                      </span>
                    </div>
                    {isCommentsLoading ? (
                      <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-3 border-[#2EC4B6] border-t-transparent mx-auto mb-4"></div>
                        <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          Loading comments...
                        </p>
                      </div>
                    ) : comments.length > 0 ? (
                      <div className="space-y-5 mb-6">
                        {comments.map((comment, index) => (
                          <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-start gap-4 p-4 bg-[#F7F9FA]/50 rounded-xl hover:bg-[#F7F9FA] transition-colors border border-transparent hover:border-[#E5E7EB]"
                          >
                            <Avatar 
                              name={comment.user?.name || 'User'} 
                              email={comment.user?.email}
                              size="md"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <p className="font-bold text-[#1F2A37] text-sm" style={{ fontFamily: 'var(--font-outfit)' }}>
                                  {comment.user?.name || 'User'}
                                </p>
                                <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                                  comment.user?.role === 'instructor'
                                    ? 'bg-gradient-to-r from-[#B2EBF2] to-[#E0F7FA] text-[#2EC4B6] border border-[#2EC4B6]/20'
                                    : 'bg-[#E5E7EB] text-[#6B7280]'
                                }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                                  {comment.user?.role === 'instructor' ? 'Instructor' : 'Learner'}
                                </span>
                                <span className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                                  {new Date(comment.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                              </div>
                              <p className="text-sm text-[#6B7280] leading-relaxed" style={{ fontFamily: 'var(--font-nunito)' }}>
                                {comment.content}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 mb-6 bg-[#F7F9FA]/30 rounded-xl border-2 border-dashed border-[#E5E7EB]">
                        <svg className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <p className="text-sm font-medium text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          No comments yet. Be the first to comment!
                        </p>
                      </div>
                    )}

                    {/* Comment Form (for learners and instructors) */}
                    {currentUser && (
                      <form onSubmit={handleSubmitComment} className="border-t border-[#E5E7EB]/50 pt-6 mt-6">
                        <div className="flex items-start gap-4">
                          <Avatar 
                            name={currentUser.name} 
                            email={currentUser.email}
                            size="md"
                          />
                          <div className="flex-1">
                            <textarea
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              placeholder="Write a comment..."
                              rows={4}
                              className="w-full px-4 py-3 border-2 border-[#E5E7EB] rounded-xl focus:ring-2 focus:ring-[#2EC4B6] focus:border-[#2EC4B6] resize-none transition-all bg-white hover:border-[#2EC4B6]/50"
                              style={{ fontFamily: 'var(--font-nunito)' }}
                              disabled={isSubmittingComment}
                            />
                            <div className="flex justify-end mt-3">
                              <motion.button
                                type="submit"
                                disabled={!newComment.trim() || isSubmittingComment}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-6 py-2.5 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-xl hover:shadow-lg hover:shadow-[#2EC4B6]/30 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                                style={{ fontFamily: 'var(--font-nunito)' }}
                              >
                                {isSubmittingComment ? (
                                  <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Posting...</span>
                                  </>
                                ) : (
                                  <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                    <span>Post Comment</span>
                                  </>
                                )}
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>

        {/* Create Post Modal */}
        <AnimatePresence>
          {showPostModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  setShowPostModal(false);
                  setNewPostTitle('');
                  setNewPostContent('');
                }}
                className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
              />
              <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="pointer-events-auto w-full max-w-2xl bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-[#E5E7EB]/50"
                >
                  {/* Gradient Header */}
                  <div className="relative p-6 bg-gradient-to-br from-[#2EC4B6]/10 via-[#E0F7FA]/5 to-white border-b border-[#E5E7EB]/50">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[#2EC4B6]/5 to-transparent rounded-full -mr-24 -mt-24"></div>
                    <div className="relative flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                          Create New Post
                        </h2>
                        <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          Share your thoughts with the community
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setShowPostModal(false);
                          setNewPostTitle('');
                          setNewPostContent('');
                        }}
                        className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-[#E5E7EB] transition-all border border-[#E5E7EB]/50 shadow-sm hover:shadow-md"
                        aria-label="Close modal"
                      >
                        <svg className="w-5 h-5 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <form onSubmit={handleCreatePost} className="p-6">
                    <div className="space-y-5">
                      <div>
                        <label htmlFor="post-title" className="block text-sm font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                          Title
                        </label>
                        <input
                          id="post-title"
                          type="text"
                          value={newPostTitle}
                          onChange={(e) => setNewPostTitle(e.target.value)}
                          placeholder="Enter post title..."
                          className="w-full px-4 py-3 border-2 border-[#E5E7EB] rounded-xl focus:ring-2 focus:ring-[#2EC4B6] focus:border-[#2EC4B6] transition-all hover:border-[#2EC4B6]/50"
                          style={{ fontFamily: 'var(--font-nunito)' }}
                          required
                          disabled={isSubmittingPost}
                        />
                      </div>
                      <div>
                        <label htmlFor="post-content" className="block text-sm font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                          Content
                        </label>
                        <textarea
                          id="post-content"
                          value={newPostContent}
                          onChange={(e) => setNewPostContent(e.target.value)}
                          placeholder="Write your post content..."
                          rows={8}
                          className="w-full px-4 py-3 border-2 border-[#E5E7EB] rounded-xl focus:ring-2 focus:ring-[#2EC4B6] focus:border-[#2EC4B6] resize-none transition-all hover:border-[#2EC4B6]/50"
                          style={{ fontFamily: 'var(--font-nunito)' }}
                          required
                          disabled={isSubmittingPost}
                        />
                      </div>
                      <div className="flex justify-end gap-3 pt-2">
                        <motion.button
                          type="button"
                          onClick={() => {
                            setShowPostModal(false);
                            setNewPostTitle('');
                            setNewPostContent('');
                          }}
                          disabled={isSubmittingPost}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-5 py-2.5 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-xl hover:bg-[#F7F9FA] transition-all font-semibold disabled:opacity-50"
                          style={{ fontFamily: 'var(--font-nunito)' }}
                        >
                          Cancel
                        </motion.button>
                        <motion.button
                          type="submit"
                          disabled={!newPostTitle.trim() || !newPostContent.trim() || isSubmittingPost}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-6 py-2.5 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-xl hover:shadow-lg hover:shadow-[#2EC4B6]/30 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                          style={{ fontFamily: 'var(--font-nunito)' }}
                        >
                          {isSubmittingPost ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                              <span>Posting...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                              </svg>
                              <span>Publish Post</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </form>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

