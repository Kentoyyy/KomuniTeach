'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setMessage(data.message || 'If the email exists, a password reset link will be sent to your email.');
      } else {
        setError(data.error || 'Failed to send password reset email. Please try again.');
      }
    } catch (error) {
      console.error('Error sending password reset request:', error);
      setError('Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9FA] via-[#F7F9FA] to-[#F7F9FA] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white shadow-xl rounded-3xl border border-[#E5E7EB] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#2EC4B6] via-[#26A69A] to-[#1BA58D] px-6 py-8">
            <h1
              className="text-2xl sm:text-3xl font-bold text-white mb-2"
              style={{ fontFamily: 'var(--font-outfit)' }}
            >
              Forgot Password?
            </h1>
            <p
              className="text-white/80 text-sm sm:text-base"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              No worries! Enter your email and we'll send you a reset link.
            </p>
          </div>

          {/* Content */}
          <div className="px-6 py-8 space-y-6">
            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="bg-[#E8F5E9] border-2 border-[#4CAF50] rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-6 h-6 text-[#4CAF50] mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <div>
                      <p
                        className="text-[#1B5E20] font-medium"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        Check your email!
                      </p>
                      <p
                        className="text-[#2E7D32] text-sm mt-1"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        {message}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <Link
                    href="/?openLogin=1"
                    className="block text-center px-4 py-3 rounded-lg bg-[#2EC4B6] text-white font-semibold hover:bg-[#26A69A] transition-all"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Back to Login
                  </Link>
                  <Link
                    href="/"
                    className="block text-center px-4 py-3 rounded-lg border border-[#E5E7EB] text-[#1F2A37] hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Back to Home
                  </Link>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#FFE0E0] border-2 border-[#FF6B6B] rounded-lg p-3"
                  >
                    <p
                      className="text-sm text-[#FF6B6B]"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      {error}
                    </p>
                  </motion.div>
                )}

                {/* Email Input */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-[#1F2A37] mb-2"
                    style={{ fontFamily: 'var(--font-outfit)' }}
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                    placeholder="your@email.com"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full px-4 py-2.5 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span>Sending...</span>
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>

                {/* Back to Login Link */}
                <div className="text-center pt-4 border-t border-[#E5E7EB]">
                  <Link
                    href="/?openLogin=1"
                    className="text-sm text-[#2EC4B6] hover:text-[#26A69A] transition-colors"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    ← Back to Login
                  </Link>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

