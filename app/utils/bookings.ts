// Bookings utilities for KomuniTeach

export interface Booking {
  id: string;
  learner_id: string;
  listing_id: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  created_at: string;
  updated_at: string;
  listing?: {
    id: string;
    title: string;
    price: number;
    type: string;
    instructor_id: string;
  };
  learner?: {
    id: string;
    name: string;
    email: string;
  };
  instructor?: {
    id: string;
    name: string;
    email: string;
  };
}

// Get bookings
export const getBookings = async (options?: {
  instructorId?: string;
  learnerId?: string;
  listingId?: string;
}): Promise<Booking[]> => {
  try {
    const params = new URLSearchParams();
    if (options?.instructorId) {
      params.append('instructor_id', options.instructorId);
    }
    if (options?.learnerId) {
      params.append('learner_id', options.learnerId);
    }
    if (options?.listingId) {
      params.append('listing_id', options.listingId);
    }

    const response = await fetch(`/api/bookings?${params.toString()}`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.bookings) {
      return data.bookings;
    }

    return [];
  } catch (error) {
    console.error('Error getting bookings:', error);
    return [];
  }
};

// Create a booking
export const createBooking = async (listingId: string): Promise<{ success: boolean; booking?: Booking; error?: string }> => {
  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ listing_id: listingId }),
    });

    const data = await response.json();

    if (data.success && data.booking) {
      return { success: true, booking: data.booking };
    }

    return { success: false, error: data.error || 'Failed to create booking' };
  } catch (error) {
    console.error('Error creating booking:', error);
    return { success: false, error: 'Network error during booking creation' };
  }
};


