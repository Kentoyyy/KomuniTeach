'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getListings, Listing } from '../../utils/listings';

export default function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'draft'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadListings = async () => {
      try {
        const allListings = await getListings({ status: 'all' });
        setListings(allListings);
      } catch (error) {
        console.error('Error loading listings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadListings();
  }, []);

  const filteredListings = listings.filter(listing => {
    const matchesFilter = filter === 'all' || listing.status === filter;
    const matchesSearch = 
      listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.instructor?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.category?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-[#B2EBF2] text-[#2EC4B6]';
      case 'inactive':
        return 'bg-[#FFE0E0] text-[#FF6B6B]';
      case 'draft':
        return 'bg-[#E5E7EB] text-[#6B7280]';
      default:
        return 'bg-[#E5E7EB] text-[#6B7280]';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading listings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
          All Listings
        </h1>
        <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
          Manage and moderate all classes, workshops, and products created by instructors.
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="bg-white rounded-xl border border-[#E5E7EB] p-4"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by title, instructor, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent outline-none"
              style={{ fontFamily: 'var(--font-nunito)' }}
            />
          </div>
          <div className="flex gap-2">
            {['all', 'active', 'inactive', 'draft'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                  filter === status
                    ? 'bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white shadow-md'
                    : 'bg-white text-[#6B7280] hover:bg-[#F7F9FA] border border-[#E5E7EB]'
                }`}
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Listings List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        {filteredListings.length > 0 ? (
          <div className="space-y-4">
            {filteredListings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                className="bg-white rounded-xl border border-[#E5E7EB] p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {listing.title}
                        </h3>
                        <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                          by {listing.instructor?.name || 'Unknown Instructor'}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(listing.status)}`} style={{ fontFamily: 'var(--font-nunito)' }}>
                        {listing.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      <span className="font-semibold text-[#2EC4B6]">₱{listing.price.toFixed(2)}</span>
                      {listing.category && (
                        <span className="px-2 py-1 bg-[#B2EBF2] text-[#2EC4B6] rounded-full text-xs">
                          {listing.category}
                        </span>
                      )}
                      <span className="capitalize">{listing.type}</span>
                      {listing.is_online && (
                        <span className="px-2 py-1 bg-[#B2EBF2] text-[#2EC4B6] rounded-full text-xs">
                          Online
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white border border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:bg-[#F7F9FA] transition-all text-sm font-medium" style={{ fontFamily: 'var(--font-nunito)' }}>
                      View Details
                    </button>
                    {listing.status === 'active' && (
                      <button className="px-4 py-2 bg-[#FFE0E0] border border-[#FF6B6B] text-[#FF6B6B] rounded-lg hover:bg-[#FFCDD2] transition-all text-sm font-medium" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center">
            <svg className="w-16 h-16 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
              No listings found
            </h3>
            <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
              {searchTerm ? 'Try adjusting your search terms' : 'No listings have been created yet'}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
