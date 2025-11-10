'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getListings, Listing } from '../utils/listings';
import ListingDetailModalWithBooking from './ListingDetailModalWithBooking';

export default function ExploreCommunities() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const loadListings = async () => {
      try {
        // Get active listings (limit to 8 for display)
        const activeListings = await getListings({ status: 'active' });
        setListings(activeListings.slice(0, 8));
      } catch (error) {
        console.error('Error loading listings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadListings();
  }, []);

  // Group listings by category or show featured ones
  const featuredListings = listings.slice(0, 4);

  return (
    <section id="explore-communities" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1F2A37] mb-4 tracking-tight"
            style={{ fontFamily: 'var(--font-outfit)', fontWeight: 700 }}
          >
            Explore Communities
          </h2>
          <p 
            className="text-base text-[#6B7280] font-normal max-w-2xl mx-auto"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Join local educators, creators, and learners in thriving learning communities
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl border-2 border-[#E5E7EB] p-6 animate-pulse">
                <div className="w-16 h-16 bg-[#E5E7EB] rounded-xl mb-4"></div>
                <div className="h-4 bg-[#E5E7EB] rounded mb-2"></div>
                <div className="h-3 bg-[#E5E7EB] rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : featuredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredListings.map((listing, index) => {
              const colors = [
                'from-pink-400 to-rose-500',
                'from-orange-400 to-red-500',
                'from-purple-400 to-indigo-500',
                'from-blue-400 to-cyan-500',
              ];
              const color = colors[index % colors.length];
              const typeIcon = listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️';
              
              return (
                <motion.div
                  key={listing.id}
                  onClick={() => {
                    setSelectedListing(listing);
                    setIsModalOpen(true);
                  }}
                  className="group relative bg-white rounded-xl border-2 border-[#E5E7EB] p-6 hover:border-[#2EC4B6] hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                    {listing.image_url ? (
                      <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                        <img
                          src={listing.image_url}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}></div>
                    )}
                    <div className="relative z-10">
                      {listing.image_url ? (
                        <div className="w-16 h-16 rounded-xl overflow-hidden mb-4 shadow-lg ring-2 ring-white/20">
                          <img
                            src={listing.image_url}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className={`w-16 h-16 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center text-white font-bold text-2xl mb-4 shadow-lg`}>
                          {typeIcon}
                        </div>
                      )}
                      <h3 
                        className="text-lg font-semibold text-[#1F2A37] mb-2 line-clamp-2"
                        style={{ fontFamily: 'var(--font-outfit)' }}
                      >
                        {listing.title}
                      </h3>
                      <p 
                        className="text-sm text-[#6B7280] mb-2"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        by {listing.instructor?.name || 'Instructor'}
                      </p>
                      <p 
                        className="text-lg font-bold text-[#2EC4B6] mb-4"
                        style={{ fontFamily: 'var(--font-outfit)' }}
                      >
                        ₱{listing.price.toFixed(2)}
                      </p>
                      <div className="flex items-center gap-2 text-[#2EC4B6] text-sm font-medium group-hover:gap-3 transition-all">
                        <span style={{ fontFamily: 'var(--font-nunito)' }}>View Details</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </div>
                    </div>
                  </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              No classes available yet. Check back soon!
            </p>
          </div>
        )}

        {/* Listing Detail Modal with Booking */}
        <ListingDetailModalWithBooking
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedListing(null);
          }}
          listing={selectedListing}
        />

        <motion.div 
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white border-2 border-[#2EC4B6] text-[#2EC4B6] px-8 py-3 rounded-lg hover:bg-[#2EC4B6] hover:text-white transition-all text-sm font-medium inline-flex items-center gap-2 shadow-md hover:shadow-lg"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            View All Communities
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
