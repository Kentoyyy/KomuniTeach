'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { register } from '../utils/auth';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: 'learner' | 'instructor';
  onSwitchToLogin?: () => void;
}

export default function RegistrationModal({ isOpen, onClose, defaultRole = 'learner', onSwitchToLogin }: RegistrationModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: defaultRole as 'learner' | 'instructor',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (successMessage) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Register user using auth utility
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      if (result.success) {
        setSuccessMessage(
          result.message ||
            'Registration successful! Please check your email to verify your account.'
        );
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: defaultRole,
        });
        setErrors({});
        setIsSubmitting(false);
        return;
      }

      setErrors(prev => ({
        ...prev,
        email: result.error || 'Registration failed',
      }));
      setIsSubmitting(false);
    } catch (error) {
      console.error('Registration error:', error);
      setErrors(prev => ({
        ...prev,
        email: 'Registration failed. Please try again.'
      }));
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: defaultRole,
      });
      setErrors({});
      setSuccessMessage(null);
      onClose();
    }
  };

  const handleGoToLogin = () => {
    handleClose();
    if (onSwitchToLogin) {
      setTimeout(() => {
        onSwitchToLogin();
      }, 50);
    }
  };

  // Handle ESC key and body scroll lock
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) {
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
  }, [isOpen, isSubmitting]);

  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        role: defaultRole,
      }));
      setErrors({});
      setSuccessMessage(null);
    }
  }, [isOpen, defaultRole]);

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
                      Create Account
                    </h2>
                    <p className="text-white/80 text-sm mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                      Join KomuniTeach community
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
              <div className="p-6">
                {successMessage ? (
                  <div className="space-y-6">
                    <div
                      className="rounded-2xl border border-[#B2EBF2] bg-[#E0F7FA] px-4 py-4 text-sm text-[#1F2A37]"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      <p className="font-semibold text-[#00695C] mb-2">
                        Verify your email
                      </p>
                      <p className="text-sm text-[#1F2A37]">{successMessage}</p>
                      <p className="text-xs text-[#4B5563] mt-3">
                        Didn&apos;t receive an email? Check your spam folder or
                        request a new verification link from the login modal.
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <button
                        type="button"
                        onClick={handleGoToLogin}
                        className="w-full px-4 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        Go to Login
                      </button>
                      <button
                        type="button"
                        onClick={handleClose}
                        className="w-full px-4 py-3 border border-[#E5E7EB] text-[#1F2A37] rounded-lg font-medium hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                {/* Role Selection */}
                <div>
                  <label className="block text-sm font-medium text-[#1F2A37] mb-3" style={{ fontFamily: 'var(--font-outfit)' }}>
                    I want to join as: *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, role: 'learner' }))}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.role === 'learner'
                          ? 'border-[#2EC4B6] bg-[#B2EBF2]'
                          : 'border-[#E5E7EB] hover:border-[#2EC4B6]'
                      }`}
                    >
                      <div className="text-2xl mb-2">👩‍🎓</div>
                      <div className="text-sm font-medium text-[#1F2A37]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Learner
                      </div>
                      <div className="text-xs text-[#6B7280] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Browse & enroll
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, role: 'instructor' }))}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.role === 'instructor'
                          ? 'border-[#FF6B6B] bg-[#FFE0E0]'
                          : 'border-[#E5E7EB] hover:border-[#FF6B6B]'
                      }`}
                    >
                      <div className="text-2xl mb-2">🧑‍🏫</div>
                      <div className="text-sm font-medium text-[#1F2A37]" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Instructor
                      </div>
                      <div className="text-xs text-[#6B7280] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                        Teach & earn
                      </div>
                    </button>
                  </div>
                  {formData.role === 'instructor' && (
                    <p className="text-xs text-[#FF6B6B] mt-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                      ⚠️ Instructor accounts require admin approval before you can create listings
                    </p>
                  )}
                </div>

                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent ${
                      errors.name ? 'border-[#FF6B6B]' : 'border-[#E5E7EB]'
                    }`}
                    placeholder="Enter your full name"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                  {errors.name && (
                    <p className="text-xs text-[#FF6B6B] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {errors.name}
                    </p>
                  )}
                </div>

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
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent ${
                      errors.email ? 'border-[#FF6B6B]' : 'border-[#E5E7EB]'
                    }`}
                    placeholder="your@email.com"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#FF6B6B] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Password *
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent ${
                      errors.password ? 'border-[#FF6B6B]' : 'border-[#E5E7EB]'
                    }`}
                    placeholder="At least 6 characters"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                  {errors.password && (
                    <p className="text-xs text-[#FF6B6B] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent ${
                      errors.confirmPassword ? 'border-[#FF6B6B]' : 'border-[#E5E7EB]'
                    }`}
                    placeholder="Confirm your password"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                  {errors.confirmPassword && (
                    <p className="text-xs text-[#FF6B6B] mt-1" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Form Actions */}
                <div className="flex flex-col gap-3 pt-4 border-t border-[#E5E7EB]">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleClose}
                      disabled={isSubmitting}
                      className="flex-1 px-4 py-2.5 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium disabled:opacity-50"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`flex-1 px-4 py-2.5 bg-gradient-to-r ${
                        formData.role === 'instructor' 
                          ? 'from-[#FF6B6B] to-[#FF8E8E]' 
                          : 'from-[#2EC4B6] to-[#26A69A]'
                      } text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed`}
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      {isSubmitting ? 'Creating Account...' : 'Create Account'}
                    </button>
                  </div>
                  {onSwitchToLogin && (
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onSwitchToLogin();
                      }}
                      className="w-full px-4 py-2.5 border-2 border-[#E5E7EB] text-[#1F2A37] rounded-lg hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all font-medium text-sm"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      Already have an account? Sign In
                    </button>
                  )}
                </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

