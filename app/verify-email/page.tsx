'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { resendVerification } from '../utils/auth';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email'); // Optional: email from URL

  const [status, setStatus] = useState<Status>(token ? 'loading' : 'idle');
  const [message, setMessage] = useState(
    token
      ? 'Verifying your email...'
      : 'Missing verification token. Please use the link from your email.'
  );
  const [userEmail, setUserEmail] = useState<string>(email || '');
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    const verifyEmail = async () => {
      try {
        const response = await fetch(
          `/api/auth/verify-email?token=${encodeURIComponent(token)}`
        );
        const data = await response.json();

        if (response.ok && data.success) {
          setStatus('success');
          if (data.alreadyVerified) {
            setMessage('Your email is already verified! You can now log in.');
          } else {
            setMessage(data.message || 'Email verified successfully! You can now log in.');
          }
        } else {
          setStatus('error');
          setMessage(
            data.error ||
              'Verification failed. Please request a new verification email.'
          );
        }
      } catch (error) {
        console.error('Error verifying email:', error);
        setStatus('error');
        setMessage('Something went wrong. Please try again later.');
      }
    };

    verifyEmail();
  }, [token]);

  const statusStyles: Record<Status, string> = {
    idle: 'bg-[#FFF3CD] text-[#8C6B1F]',
    loading: 'bg-[#E0F2F1] text-[#00695C]',
    success: 'bg-[#E8F5E9] text-[#1B5E20]',
    error: 'bg-[#FFEBEE] text-[#C62828]',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9FA] via-[#F7F9FA] to-[#F7F9FA] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="bg-white shadow-xl rounded-3xl border border-[#E5E7EB] overflow-hidden">
          <div className="bg-gradient-to-r from-[#2EC4B6] via-[#26A69A] to-[#1BA58D] px-6 py-8">
            <h1
              className="text-2xl sm:text-3xl font-bold text-white mb-2"
              style={{ fontFamily: 'var(--font-outfit)' }}
            >
              Email Verification
            </h1>
            <p
              className="text-white/80 text-sm sm:text-base"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              We&apos;re securing your KomuniTeach account.
            </p>
          </div>

          <div className="px-6 py-8 space-y-6">
            <div
              className={`rounded-2xl px-4 py-3 text-sm sm:text-base ${statusStyles[status]}`}
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              {message}
            </div>

            {status === 'loading' && (
              <div className="flex items-center gap-2 text-[#2EC4B6]">
                <span className="h-2 w-2 bg-[#2EC4B6] rounded-full animate-bounce" />
                <span className="h-2 w-2 bg-[#2EC4B6] rounded-full animate-bounce delay-150" />
                <span className="h-2 w-2 bg-[#2EC4B6] rounded-full animate-bounce delay-300" />
                <span className="text-xs sm:text-sm">
                  Verifying your email, please wait...
                </span>
              </div>
            )}

            {/* Resend Verification Section - Only show on error */}
            {status === 'error' && (
              <div className="space-y-4 border-t border-[#E5E7EB] pt-4">
                <div className="space-y-2">
                  <label 
                    htmlFor="resend-email" 
                    className="block text-sm font-medium text-[#1F2A37]"
                    style={{ fontFamily: 'var(--font-outfit)' }}
                  >
                    Email Address
                  </label>
                  <input
                    id="resend-email"
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-4 py-2.5 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  />
                </div>
                <button
                  onClick={async () => {
                    if (!userEmail) {
                      setResendMessage('Please enter your email address.');
                      return;
                    }
                    setIsResending(true);
                    setResendMessage('');
                    try {
                      const result = await resendVerification(userEmail);
                      if (result.success) {
                        setResendMessage(result.message || 'Verification email sent! Please check your inbox and spam folder.');
                      } else {
                        setResendMessage(result.error || 'Failed to resend verification email.');
                      }
                    } catch (error) {
                      console.error('Error resending verification:', error);
                      setResendMessage('Failed to resend verification email. Please try again.');
                    } finally {
                      setIsResending(false);
                    }
                  }}
                  disabled={isResending || !userEmail}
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
                {resendMessage && (
                  <div className={`rounded-lg p-3 text-sm ${
                    resendMessage.includes('sent') || resendMessage.includes('success')
                      ? 'bg-[#E8F5E9] text-[#1B5E20]'
                      : 'bg-[#FFEBEE] text-[#C62828]'
                  }`}>
                    {resendMessage}
                  </div>
                )}
              </div>
            )}

            {(status === 'success' || status === 'error') && (
              <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
                <Link
                  href="/?openLogin=1"
                  className="block text-center px-4 py-3 rounded-lg bg-[#2EC4B6] text-white font-semibold hover:bg-[#26A69A] transition-all"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Go to Login
                </Link>
                <Link
                  href="/"
                  className="block text-center px-4 py-3 rounded-lg border border-[#E5E7EB] text-[#1F2A37] hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Back to Home
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


