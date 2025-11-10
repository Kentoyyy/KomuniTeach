'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { getListings } from '../utils/listings';
import Link from 'next/link';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: {
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  } | null;
}

export default function CategoryModal({ isOpen, onClose, category }: CategoryModalProps) {
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && category) {
      loadListings();
    } else {
      setListings([]);
    }
  }, [isOpen, category]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const loadListings = async () => {
    if (!category) return;
    
    setIsLoading(true);
    try {
      // Get active listings and filter by category name
      const allListings = await getListings({ status: 'active' });
      
      // Filter listings by category (case-insensitive match with fuzzy matching)
      const categoryListings = allListings.filter((listing: any) => {
        const listingCategory = (listing.category || '').toLowerCase().trim();
        const categoryName = category.name.toLowerCase().trim();
        
        // Direct match
        if (listingCategory === categoryName) return true;
        
        // Fuzzy matching for common category variations
        const categoryMap: { [key: string]: string[] } = {
          'arts & creativity': ['arts', 'creativity', 'craft', 'art', 'painting', 'drawing', 'creative'],
          'cooking': ['cooking', 'culinary', 'food', 'chef', 'baking', 'kitchen'],
          'music': ['music', 'instrument', 'guitar', 'piano', 'musical', 'song', 'audio'],
          'tech': ['tech', 'technology', 'programming', 'coding', 'computer', 'software', 'development', 'code', 'digital'],
        };
        
        // Check if category name matches any mapped keywords
        for (const [key, keywords] of Object.entries(categoryMap)) {
          const categoryFirstWord = categoryName.split('&')[0].trim();
          if (categoryName.includes(key) || key.includes(categoryFirstWord)) {
            return keywords.some(keyword => listingCategory.includes(keyword));
          }
        }
        
        // Fallback: check if listing category contains category name or vice versa
        return listingCategory.includes(categoryName) || categoryName.includes(listingCategory);
      });
      
      setListings(categoryListings);
    } catch (error) {
      console.error('Error loading listings:', error);
      setListings([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!category) return null;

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
              className="pointer-events-auto w-full max-w-4xl"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className={`bg-gradient-to-br ${category.color} p-6 text-white relative overflow-hidden flex-shrink-0`}>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
                  <div className="relative z-10 flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        {category.icon}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {category.name}
                        </h2>
                        <p className="text-white/90 text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
                          {category.description}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-all flex-shrink-0"
                      aria-label="Close modal"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  {isLoading ? (
                    <div className="text-center py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
                      <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Loading classes...
                      </p>
                    </div>
                  ) : listings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {listings.map((listing) => {
                        const typeIcon = listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️';
                        return (
                          <Link
                            key={listing.id}
                            href={`/listings/${listing.id}`}
                            onClick={onClose}
                          >
                            <motion.div
                              whileHover={{ y: -4, scale: 1.02 }}
                              className="bg-white border-2 border-[#E5E7EB] rounded-xl p-4 hover:border-[#2EC4B6] hover:shadow-lg transition-all cursor-pointer"
                            >
                              <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 bg-gradient-to-br ${category.color} rounded-lg flex items-center justify-center text-2xl flex-shrink-0`}>
                                  {typeIcon}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-lg font-semibold text-[#1F2A37] mb-1 line-clamp-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                                    {listing.title}
                                  </h3>
                                  <p className="text-sm text-[#6B7280] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                                    by {listing.instructor?.name || 'Instructor'}
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-lg font-bold text-[#2EC4B6]" style={{ fontFamily: 'var(--font-outfit)' }}>
                                      ₱{listing.price.toFixed(2)}
                                    </span>
                                    {listing.is_online && (
                                      <span className="text-xs bg-[#B2EBF2] text-[#2EC4B6] px-2 py-1 rounded-full" style={{ fontFamily: 'var(--font-nunito)' }}>
                                        Online
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className={`w-20 h-20 bg-gradient-to-br ${category.color} opacity-20 rounded-full flex items-center justify-center mx-auto mb-4`}>
                        <div className="text-[#6B7280]">
                          {category.icon}
                        </div>
                      </div>
                      <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                        No classes available yet
                      </h3>
                      <p className="text-[#6B7280] mb-6 max-w-md mx-auto" style={{ fontFamily: 'var(--font-nunito)' }}>
                        There are no {category.name.toLowerCase()} classes available at the moment. Instructors are working on creating new classes - check back soon!
                      </p>
                      <Link
                        href="/"
                        onClick={onClose}
                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        Browse All Categories
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
