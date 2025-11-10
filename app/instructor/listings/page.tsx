'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getCurrentUser } from '../../utils/auth';
import { getListings, Listing } from '../../utils/listings';
import ListingDetailModal from '../../components/ListingDetailModal';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  createdAt: string;
}

export default function ListingsPage() {
  const [isApproved, setIsApproved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
      setIsApproved(user?.approved ?? false);
      
      if (user?.approved && user?.id) {
        // Load instructor's listings (all statuses)
        const instructorListings = await getListings({ instructorId: user.id, status: 'all' });
        setListings(instructorListings);
      }
      
      setIsLoading(false);
    };
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            My Listings
          </h1>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Manage your courses, workshops, and products
          </p>
        </div>
        {isApproved ? (
          <Link href="/instructor/listings/create">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium inline-flex items-center gap-2"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create New Listing
            </motion.button>
          </Link>
        ) : (
          <div className="bg-[#FFE0E0] border-2 border-[#FF6B6B] rounded-lg px-4 py-2 inline-flex items-center gap-2">
            <svg className="w-5 h-5 text-[#FF6B6B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="text-sm font-medium text-[#FF6B6B]" style={{ fontFamily: 'var(--font-nunito)' }}>
              Waiting for admin approval
            </span>
          </div>
        )}
      </div>

      {/* Listings Grid */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading listings...
          </p>
        </div>
      ) : listings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
        >
          <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            No listings yet
          </h3>
          <p className="text-[#6B7280] mb-6" style={{ fontFamily: 'var(--font-nunito)' }}>
            Create your first listing to start sharing your skills with the community
          </p>
          {isApproved && (
            <Link href="/instructor/listings/create">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                Create Your First Listing
              </motion.button>
            </Link>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {listings.map((listing, index) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="h-24 sm:h-32 bg-gradient-to-br from-[#2EC4B6]/20 to-[#26A69A]/20 relative overflow-hidden">
                {listing.image_url ? (
                  <img
                    src={listing.image_url}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to gradient if image fails to load
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-3xl sm:text-4xl">
                      {listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️'}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-3 sm:p-4">
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className="text-xs font-medium text-[#2EC4B6] bg-[#B2EBF2] px-2 py-1 rounded-full truncate" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {listing.category || listing.type}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                    listing.status === 'active' 
                      ? 'bg-[#B2EBF2] text-[#2EC4B6]' 
                      : listing.status === 'draft'
                      ? 'bg-[#E5E7EB] text-[#6B7280]'
                      : 'bg-[#FFE0E0] text-[#FF6B6B]'
                  }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                    {listing.status}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-[#1F2A37] mb-2 line-clamp-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                  {listing.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] mb-3 line-clamp-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {listing.description || 'No description'}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base sm:text-lg font-bold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                    ₱{listing.price.toFixed(2)}
                  </span>
                  <button 
                    onClick={() => {
                      setSelectedListing(listing);
                      setIsModalOpen(true);
                    }}
                    className="text-xs sm:text-sm text-[#2EC4B6] hover:text-[#26A69A] font-medium whitespace-nowrap" 
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    View Details →
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Listing Detail Modal */}
      <ListingDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedListing(null);
        }}
        listing={selectedListing}
        showBookingActions={false}
      />
    </div>
  );
}

