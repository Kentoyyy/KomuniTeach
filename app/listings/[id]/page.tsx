'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getListing, Listing } from '../../utils/listings';
import { getCurrentUser } from '../../utils/auth';
import { createBooking, getBookings } from '../../utils/bookings';
import ChatModal from '../../components/ChatModal';
import Avatar from '../../components/Avatar';
import BookingConfirmationModal from '../../components/BookingConfirmationModal';

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasBooking, setHasBooking] = useState(false);
  const [isCheckingBooking, setIsCheckingBooking] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!params?.id || typeof params.id !== 'string') {
        setError('Invalid listing ID');
        setIsLoading(false);
        return;
      }

      try {
        const [listingData, user] = await Promise.all([
          getListing(params.id),
          getCurrentUser(),
        ]);

        if (listingData.success && listingData.listing) {
          setListing(listingData.listing);
        } else {
          setError(listingData.error || 'Listing not found');
        }

        setCurrentUser(user);

        // Check if user already has a booking for this listing
        if (user && user.role === 'learner') {
          try {
            const userBookings = await getBookings({ learnerId: user.id, listingId: params.id });
            if (userBookings.length > 0) {
              setHasBooking(true);
              setBookingSuccess(true);
            }
          } catch (error) {
            console.error('Error checking booking:', error);
          }
        }
      } catch (error) {
        console.error('Error loading listing:', error);
        setError('Failed to load listing');
      } finally {
        setIsLoading(false);
        setIsCheckingBooking(false);
      }
    };

    loadData();
  }, [params?.id]);

  const handleBookNow = () => {
    if (!listing || !currentUser || isBooking) return;
    setShowBookingModal(true);
  };

  const handleConfirmBooking = async () => {
    if (!listing || !currentUser || isBooking) return;

    try {
      setIsBooking(true);
      const result = await createBooking(listing.id);

      if (result.success) {
        setBookingSuccess(true);
        setShowBookingModal(false);
        // Refresh page after 2 seconds to show updated state
        setTimeout(() => {
          router.refresh();
        }, 2000);
      } else {
        setShowBookingModal(false);
        alert(result.error || 'Failed to create booking. Please try again.');
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      setShowBookingModal(false);
      alert('Failed to create booking. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading listing...
          </p>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto px-4">
          <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="text-2xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Listing Not Found
          </h2>
          <p className="text-[#6B7280] mb-6" style={{ fontFamily: 'var(--font-nunito)' }}>
            {error || 'The listing you are looking for does not exist.'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Browse All Listings
          </Link>
        </div>
      </div>
    );
  }

  const typeIcon = listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️';
  const typeColors = {
    workshop: 'from-orange-400 to-red-500',
    course: 'from-blue-400 to-cyan-500',
    product: 'from-purple-400 to-indigo-500',
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2 text-sm text-[#6B7280] mb-4">
        <Link href="/" className="hover:text-[#2EC4B6] transition-colors" style={{ fontFamily: 'var(--font-nunito)' }}>
          Home
        </Link>
        <span>/</span>
        <Link href="/#explore-communities" className="hover:text-[#2EC4B6] transition-colors" style={{ fontFamily: 'var(--font-nunito)' }}>
          Listings
        </Link>
        <span>/</span>
        <span className="text-[#1F2A37]">{listing.title}</span>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Listing Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-[#E5E7EB] p-6 sm:p-8"
          >
            <div className="flex items-start gap-4 mb-6">
              <div className={`w-20 h-20 bg-gradient-to-br ${typeColors[listing.type]} rounded-xl flex items-center justify-center text-4xl flex-shrink-0`}>
                {typeIcon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="px-3 py-1 bg-[#B2EBF2] text-[#2EC4B6] rounded-full text-xs font-medium" style={{ fontFamily: 'var(--font-nunito)' }}>
                        {listing.category || listing.type}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        listing.status === 'active' 
                          ? 'bg-[#B2EBF2] text-[#2EC4B6]' 
                          : 'bg-[#E5E7EB] text-[#6B7280]'
                      }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                        {listing.status}
                      </span>
                      {listing.is_online && (
                        <span className="px-3 py-1 bg-[#B2EBF2] text-[#2EC4B6] rounded-full text-xs font-medium" style={{ fontFamily: 'var(--font-nunito)' }}>
                          Online
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                      {listing.title}
                    </h1>
                    <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      by <span className="font-semibold text-[#1F2A37]">{listing.instructor?.name || 'Instructor'}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-[#2EC4B6] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                      ₱{listing.price.toFixed(2)}
                    </p>
                    <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {listing.type}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {listing.description && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-[#1F2A37] mb-3" style={{ fontFamily: 'var(--font-outfit)' }}>
                  Description
                </h2>
                <p className="text-[#6B7280] leading-relaxed whitespace-pre-line" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {listing.description}
                </p>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#E5E7EB]">
              {listing.duration && (
                <div>
                  <p className="text-xs text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Duration
                  </p>
                  <p className="text-sm font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {listing.duration}
                  </p>
                </div>
              )}
              {listing.max_students && (
                <div>
                  <p className="text-xs text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Max Students
                  </p>
                  <p className="text-sm font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {listing.max_students}
                  </p>
                </div>
              )}
              {listing.location && !listing.is_online && (
                <div>
                  <p className="text-xs text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Location
                  </p>
                  <p className="text-sm font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {listing.location}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                  Type
                </p>
                <p className="text-sm font-semibold text-[#1F2A37] capitalize" style={{ fontFamily: 'var(--font-outfit)' }}>
                  {listing.type}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Instructor Info */}
          {listing.instructor && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-[#E5E7EB] p-6"
            >
              <h2 className="text-lg font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
                About the Instructor
              </h2>
              <div className="flex items-center gap-4">
                <Avatar 
                  name={listing.instructor.name} 
                  email={listing.instructor.email}
                  size="xl"
                />
                <div>
                  <p className="text-lg font-semibold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {listing.instructor.name}
                  </p>
                  <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {listing.instructor.email}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column - Booking Card */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl border border-[#E5E7EB] p-6 sticky top-24"
          >
            <div className="text-center mb-6">
              <p className="text-3xl font-bold text-[#2EC4B6] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                ₱{listing.price.toFixed(2)}
              </p>
              <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                per {listing.type}
              </p>
            </div>

            {listing.status === 'active' && currentUser?.role === 'learner' && currentUser.id !== listing.instructor_id ? (
              <div className="space-y-4">
                {isCheckingBooking ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2EC4B6] mx-auto mb-2"></div>
                    <p className="text-xs text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      Checking enrollment...
                    </p>
                  </div>
                ) : hasBooking || bookingSuccess ? (
                  <div className="text-center py-4">
                    <div className="w-16 h-16 bg-[#B2EBF2] rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-[#2EC4B6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-[#1F2A37] mb-1" style={{ fontFamily: 'var(--font-outfit)' }}>
                      You're Enrolled!
                    </p>
                    <p className="text-xs text-[#6B7280] mb-4" style={{ fontFamily: 'var(--font-nunito)' }}>
                      You can now access course materials and chat with the instructor
                    </p>
                    <button
                      className="w-full px-6 py-3 border-2 border-[#2EC4B6] text-[#2EC4B6] rounded-lg hover:bg-[#2EC4B6] hover:text-white transition-all font-medium"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                      onClick={() => setIsChatOpen(true)}
                    >
                      Contact Instructor
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      className="w-full px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                      onClick={handleBookNow}
                      disabled={isBooking}
                    >
                      {isBooking ? 'Booking...' : 'Book Now'}
                    </button>
                    <button
                      className="w-full px-6 py-3 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                      onClick={() => setIsChatOpen(true)}
                    >
                      Contact Instructor
                    </button>
                  </>
                )}
              </div>
            ) : listing.status === 'active' && !currentUser ? (
              <div className="space-y-4">
                <button
                  className="w-full px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                  onClick={() => {
                    router.push('/?login=true');
                  }}
                >
                  Sign In to Book
                </button>
                <button
                  className="w-full px-6 py-3 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                  onClick={() => {
                    router.push('/?login=true');
                  }}
                >
                  Sign In to Contact Instructor
                </button>
              </div>
            ) : listing.status === 'active' && currentUser?.id === listing.instructor_id ? (
              <div className="text-center py-4">
                <p className="text-sm text-[#6B7280] mb-4" style={{ fontFamily: 'var(--font-nunito)' }}>
                  This is your listing. Learners can book this course.
                </p>
                <Link
                  href="/instructor/listings"
                  className="inline-block px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Manage Listings
                </Link>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-[#6B7280] mb-4" style={{ fontFamily: 'var(--font-nunito)' }}>
                  This listing is currently {listing.status}.
                </p>
                <Link
                  href="/"
                  className="inline-block px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Browse Other Listings
                </Link>
              </div>
            )}

            {/* Additional Info */}
            <div className="mt-6 pt-6 border-t border-[#E5E7EB] space-y-3">
              {listing.duration && (
                <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span style={{ fontFamily: 'var(--font-nunito)' }}>{listing.duration}</span>
                </div>
              )}
              {listing.max_students && (
                <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span style={{ fontFamily: 'var(--font-nunito)' }}>Max {listing.max_students} students</span>
                </div>
              )}
              {listing.location && !listing.is_online && (
                <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span style={{ fontFamily: 'var(--font-nunito)' }}>{listing.location}</span>
                </div>
              )}
              {listing.is_online && (
                <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span style={{ fontFamily: 'var(--font-nunito)' }}>Online Class</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Chat Modal */}
      {listing.instructor && (
        <ChatModal
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          receiverId={listing.instructor.id}
          receiverName={listing.instructor.name}
          listingId={listing.id}
          listingTitle={listing.title}
        />
      )}

      {/* Booking Confirmation Modal */}
      {listing && (
        <BookingConfirmationModal
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          onConfirm={handleConfirmBooking}
          listingTitle={listing.title}
          price={listing.price}
          isLoading={isBooking}
        />
      )}
    </div>
  );
}

