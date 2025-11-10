'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { login, resendVerification } from '../utils/auth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToRegister?: () => void;
}

export default function LoginModal({ isOpen, onClose, onSwitchToRegister }: LoginModalProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [requiresVerification, setRequiresVerification] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error and verification flag when user starts typing
    if (error) {
      setError('');
      setRequiresVerification(false);
    }
    if (info) {
      setInfo('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setRequiresVerification(false);
    setIsSubmitting(true);

    try {
      // Login user
      const result = await login(formData.email, formData.password);

      if (result.success && result.user) {
        // Update localStorage first
        if (typeof window !== 'undefined') {
          localStorage.setItem('komuniteach_current_user', JSON.stringify(result.user));
        }
        
        // Close modal
        onClose();
        
        // Small delay to ensure state updates, then redirect
        setTimeout(() => {
          if (result.user.role === 'admin') {
            window.location.href = '/admin';
          } else if (result.user.role === 'instructor') {
            window.location.href = '/instructor';
          } else {
            window.location.href = '/learner';
          }
        }, 100);
      } else {
        const errorMessage =
          result.error ||
          (result.requiresVerification
            ? 'Please verify your email address before logging in. Check your inbox for the verification link.'
            : 'Login failed');
        setError(errorMessage);
        setRequiresVerification(result.requiresVerification || false);
        setInfo('');
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Login failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        email: '',
        password: '',
      });
      setError('');
      setInfo('');
      setRequiresVerification(false);
      onClose();
    }
  };


  // Handle ESC key and body scroll lock
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting && !isResending) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isSubmitting, isResending]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] px-6 py-5 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-white font-semibold text-xl" style={{ fontFamily: 'var(--font-outfit)' }}>
                      Welcome Back
                    </h2>
                    <p className="text-white/80 text-sm mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                      Sign in to your account
                    </p>
                  </div>
                  <button
                    onClick={handleClose}
                    disabled={isSubmitting}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors disabled:opacity-50"
                    aria-label="Close modal"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#FFE0E0] border-2 border-[#FF6B6B] rounded-lg p-3"
                  >
                    <p className="text-sm text-[#FF6B6B]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {error}
                    </p>
                  </motion.div>
                )}
                {/* Info Message */}
                {info && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#E0F7FA] border-2 border-[#80DEEA] rounded-lg p-3"
                  >
                    <p className="text-sm text-[#00695C]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {info}
                    </p>
                  </motion.div>
                )}

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                    placeholder="your@email.com"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-sm font-medium text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                      Password *
                    </label>
                    <Link
                      href="/forgot-password"
                      onClick={() => onClose()}
                      className="text-sm text-[#2EC4B6] hover:text-[#26A69A] transition-colors"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                    placeholder="Enter your password"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                </div>

                {/* Admin Login Hint */}
                <div className="bg-[#B2EBF2] border border-[#80DEEA] rounded-lg p-3">
                  <p className="text-xs text-[#2EC4B6]" style={{ fontFamily: 'var(--font-nunito)' }}>
                    <strong>Admin Login:</strong> admin@komuniteach.com / admin123
                  </p>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col gap-3 pt-4 border-t border-[#E5E7EB]">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full px-4 py-2.5 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    {isSubmitting ? 'Signing In...' : 'Sign In'}
                  </button>
                  {/* Resend verification CTA - Show when email verification is required */}
                  {(requiresVerification || error.toLowerCase().includes('verify')) && formData.email && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2"
                    >
                      <button
                        type="button"
                        disabled={isResending || isSubmitting}
                        onClick={async () => {
                          setIsResending(true);
                          setInfo('');
                          setError('');
                          try {
                            const res = await resendVerification(formData.email);
                            if (res.success) {
                              setInfo(res.message || 'Verification email sent! Please check your inbox and spam folder.');
                              setError('');
                              setRequiresVerification(false);
                            } else {
                              setError(res.error || 'Failed to resend verification email. Please try again.');
                            }
                          } catch (err) {
                            console.error('Error resending verification:', err);
                            setError('Failed to resend verification email. Please try again.');
                          } finally {
                            setIsResending(false);
                          }
                        }}
                        className="w-full px-4 py-2.5 bg-[#E0F7FA] border-2 border-[#2EC4B6] text-[#2EC4B6] rounded-lg hover:bg-[#B2EBF2] hover:border-[#26A69A] transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        {isResending ? (
                          <>
                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span>Resend Verification Email</span>
                          </>
                        )}
                      </button>
                      <p className="text-xs text-[#6B7280] text-center" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Didn't receive the email? Check your spam folder or click the button above to resend.
                      </p>
                    </motion.div>
                  )}
                  {onSwitchToRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onSwitchToRegister();
                      }}
                      className="w-full px-4 py-2.5 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      Don't have an account? Sign Up
                    </button>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

