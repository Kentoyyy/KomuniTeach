'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getCurrentUser } from '../../../../utils/auth';
import { getBookings, Booking } from '../../../../utils/bookings';
import { getListing, Listing } from '../../../../utils/listings';
import Avatar from '../../../../components/Avatar';

export default function ListingStudentsPage() {
  const params = useParams();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const loadData = async () => {
      if (!params?.id || typeof params.id !== 'string') {
        setIsLoading(false);
        return;
      }

      const user = await getCurrentUser();
      setCurrentUser(user);

      try {
        const [listingData, bookingsData] = await Promise.all([
          getListing(params.id),
          getBookings({ listingId: params.id }),
        ]);

        if (listingData.success && listingData.listing) {
          setListing(listingData.listing);
          
          // Verify this listing belongs to the instructor
          if (listingData.listing.instructor_id !== user?.id && user?.role !== 'admin') {
            router.push('/instructor/bookings');
            return;
          }
        }

        setBookings(bookingsData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [params?.id, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC4B6] mx-auto mb-4"></div>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Loading students...
          </p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Listing Not Found
          </h2>
          <Link
            href="/instructor/bookings"
            className="inline-block px-6 py-3 bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white rounded-lg hover:shadow-lg transition-all font-medium mt-4"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Back to Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/instructor/bookings"
            className="text-sm text-[#2EC4B6] hover:text-[#26A69A] mb-2 inline-block"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            ← Back to Bookings
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            Enrolled Students
          </h1>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            {listing.title}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-sm text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
            Total Students
          </p>
          <p className="text-2xl font-bold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
            {bookings.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-sm text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
            Confirmed
          </p>
          <p className="text-2xl font-bold text-[#2EC4B6]" style={{ fontFamily: 'var(--font-outfit)' }}>
            {bookings.filter(b => b.status === 'confirmed').length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-sm text-[#6B7280] mb-1" style={{ fontFamily: 'var(--font-nunito)' }}>
            Completed
          </p>
          <p className="text-2xl font-bold text-[#4CAF50]" style={{ fontFamily: 'var(--font-outfit)' }}>
            {bookings.filter(b => b.status === 'completed').length}
          </p>
        </div>
      </div>

      {/* Students List */}
      {bookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center"
        >
          <svg className="w-20 h-20 text-[#E5E7EB] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <h3 className="text-xl font-semibold text-[#1F2A37] mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>
            No students enrolled yet
          </h3>
          <p className="text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
            Students will appear here once they enroll in this course
          </p>
        </motion.div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F7F9FA] border-b border-[#E5E7EB]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Student
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Enrolled Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[#6B7280] uppercase" style={{ fontFamily: 'var(--font-nunito)' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#F7F9FA]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar 
                          name={booking.learner?.name || 'Unknown Learner'} 
                          email={booking.learner?.email}
                          size="md"
                        />
                        <span className="font-semibold text-[#1F2A37]" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {booking.learner?.name || 'Unknown Learner'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {booking.learner?.email || 'No email'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'confirmed' 
                          ? 'bg-[#B2EBF2] text-[#2EC4B6]' 
                          : booking.status === 'completed'
                          ? 'bg-[#C8E6C9] text-[#4CAF50]'
                          : booking.status === 'cancelled'
                          ? 'bg-[#FFE0E0] text-[#FF6B6B]'
                          : 'bg-[#E5E7EB] text-[#6B7280]'
                      }`} style={{ fontFamily: 'var(--font-nunito)' }}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                      {new Date(booking.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/instructor/messages?receiver=${booking.learner_id}&listing=${listing.id}`}
                        className="text-sm text-[#2EC4B6] hover:text-[#26A69A] font-medium"
                        style={{ fontFamily: 'var(--font-nunito)' }}
                      >
                        Message
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

