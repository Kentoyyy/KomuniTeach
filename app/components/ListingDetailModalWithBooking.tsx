'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Listing } from '../utils/listings';
import { getCurrentUser } from '../utils/auth';
import { createBooking, getBookings } from '../utils/bookings';
import Avatar from './Avatar';
import BookingConfirmationModal from './BookingConfirmationModal';
import ChatModal from './ChatModal';

interface ListingDetailModalWithBookingProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
}

export default function ListingDetailModalWithBooking({ isOpen, onClose, listing }: ListingDetailModalWithBookingProps) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasBooking, setHasBooking] = useState(false);
  const [isCheckingBooking, setIsCheckingBooking] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    if (isOpen && listing) {
      const loadUser = async () => {
        const user = await getCurrentUser();
        setCurrentUser(user);

        if (user?.id && listing.id) {
          try {
            const bookings = await getBookings({ learnerId: user.id, listingId: listing.id });
            setHasBooking(bookings.length > 0);
          } catch (error) {
            console.error('Error checking booking:', error);
          } finally {
            setIsCheckingBooking(false);
          }
        } else {
          setIsCheckingBooking(false);
        }
      };
      loadUser();
    } else if (!isOpen) {
      // Reset states when modal closes
      setHasBooking(false);
      setBookingSuccess(false);
      setIsCheckingBooking(true);
      setShowBookingModal(false);
    }
  }, [isOpen, listing]);

  // Handle ESC key to close modal
  useEffect(() => {
    if (!isOpen) return;
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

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
        setHasBooking(true);
        setShowBookingModal(false);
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

  // Early return after hooks
  if (!listing) return null;

  const typeIcon = listing.type === 'workshop' ? '🎯' : listing.type === 'course' ? '📚' : '🛍️';
  const typeColors = {
    workshop: 'from-orange-400 to-red-500',
    course: 'from-blue-400 to-cyan-500',
    product: 'from-purple-400 to-indigo-500',
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/50 z-[90] backdrop-blur-sm"
            />

            {/* Modal */}
            <div className="fixed inset-0 z-[91] flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
              >
                <div className="flex flex-col lg:flex-row">
                  {/* Left Column - Listing Details */}
                  <div className="lg:w-2/3 p-6 space-y-6">
                    {/* Header */}
                    <div className="bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] p-6 text-white rounded-xl relative overflow-hidden -m-6 mb-6">
                      {listing.image_url && (
                        <div className="absolute inset-0 opacity-20">
                          <img
                            src={listing.image_url}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
                      <div className="relative z-10 flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          {listing.image_url ? (
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl overflow-hidden flex-shrink-0">
                              <img
                                src={listing.image_url}
                                alt={listing.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className={`w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-3xl flex-shrink-0`}>
                              {typeIcon}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium">
                                {listing.category || listing.type}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                listing.status === 'active' 
                                  ? 'bg-white/20 backdrop-blur-sm' 
                                  : 'bg-white/10'
                              }`}>
                                {listing.status}
                              </span>
                              {listing.is_online && (
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium">
                                  Online
                                </span>
                              )}
                            </div>
                            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                              {listing.title}
                            </h2>
                            <p className="text-white/90 text-sm" style={{ fontFamily: 'var(--font-nunito)' }}>
                              by {listing.instructor?.name || 'Instructor'}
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

                    {/* Description */}
                    {listing.description && (
                      <div>
                        <h3 className="text-lg font-semibold text-[#1F2A37] mb-3" style={{ fontFamily: 'var(--font-outfit)' }}>
                          Description
                        </h3>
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

                    {/* Instructor Info */}
                    {listing.instructor && (
                      <div className="pt-6 border-t border-[#E5E7EB]">
                        <h3 className="text-lg font-semibold text-[#1F2A37] mb-4" style={{ fontFamily: 'var(--font-outfit)' }}>
                          About the Instructor
                        </h3>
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
                      </div>
                    )}
                  </div>

                  {/* Right Column - Booking Card */}
                  <div className="lg:w-1/3 lg:border-l lg:border-[#E5E7EB] p-6">
                    <div className="sticky top-6">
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
                              onClose();
                              router.push('/?login=true');
                            }}
                          >
                            Sign In to Book
                          </button>
                          <button
                            className="w-full px-6 py-3 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium"
                            style={{ fontFamily: 'var(--font-nunito)' }}
                            onClick={() => {
                              onClose();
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
                          <button
                            onClick={() => {
                              onClose();
                              router.push('/instructor/listings');
                            }}
                            className="w-full px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium"
                            style={{ fontFamily: 'var(--font-nunito)' }}
                          >
                            Manage Listings
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                            This listing is not available for booking.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Chat Modal */}
      {listing?.instructor && (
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
    </>
  );
}

