'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface BookingConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  listingTitle: string;
  price: number;
  isLoading?: boolean;
}

export default function BookingConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  listingTitle,
  price,
  isLoading = false,
}: BookingConfirmationModalProps) {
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
            className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-br from-[#2EC4B6] to-[#26A69A] p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Confirm Booking
                  </h2>
                  <button
                    onClick={onClose}
                    disabled={isLoading}
                    className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-all disabled:opacity-50"
                    aria-label="Close modal"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="mb-6">
                  <p className="text-[#6B7280] mb-4" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Are you sure you want to book this course?
                  </p>
                  <div className="bg-[#F7F9FA] rounded-lg p-4 mb-4">
                    <p className="font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                      {listingTitle}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Price:
                      </span>
                      <span className="text-lg font-bold text-[#2EC4B6]" style={{ fontFamily: 'var(--font-outfit)' }}>
                        ₱{price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-[#6B7280]">
                    <svg className="w-5 h-5 text-[#2EC4B6] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p style={{ fontFamily: 'var(--font-nunito)' }}>
                      You'll be enrolled immediately and can start learning right away
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    disabled={isLoading}
                    className="flex-1 px-6 py-3 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#6B7280] hover:text-[#6B7280] transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onConfirm}
                    disabled={isLoading}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>Booking...</span>
                      </>
                    ) : (
                      'Confirm Booking'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}



