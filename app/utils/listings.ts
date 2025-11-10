// Listings utilities for KomuniTeach

export interface Listing {
  id: string;
  instructor_id: string;
  title: string;
  type: 'workshop' | 'course' | 'product';
  description: string | null;
  price: number;
  category: string | null;
  duration: string | null;
  max_students: number | null;
  location: string | null;
  is_online: boolean;
  status: 'active' | 'inactive' | 'draft';
  image_url: string | null;
  created_at: string;
  updated_at: string;
  instructor?: {
    id: string;
    name: string;
    email: string;
  };
}

// Get all listings
export const getListings = async (options?: {
  status?: string;
  instructorId?: string;
}): Promise<Listing[]> => {
  try {
    const params = new URLSearchParams();
    if (options?.status) {
      params.append('status', options.status);
    } else if (!options?.instructorId) {
      // Default to active if not fetching by instructor
      params.append('status', 'active');
    }
    if (options?.instructorId) {
      params.append('instructor_id', options.instructorId);
      // If fetching by instructor and no status specified, fetch all
      if (!options?.status) {
        params.append('status', 'all');
      }
    }

    const response = await fetch(`/api/listings?${params.toString()}`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.listings) {
      return data.listings;
    }

    return [];
  } catch (error) {
    console.error('Error getting listings:', error);
    return [];
  }
};

// Get a single listing by ID
export const getListing = async (id: string): Promise<{ success: boolean; listing?: Listing; error?: string }> => {
  try {
    const response = await fetch(`/api/listings/${id}`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.listing) {
      return { success: true, listing: data.listing };
    }

    return { success: false, error: data.error || 'Listing not found' };
  } catch (error) {
    console.error('Error getting listing:', error);
    return { success: false, error: 'Network error during listing fetch' };
  }
};

// Create a new listing
export const createListing = async (listingData: {
  title: string;
  type: 'workshop' | 'course' | 'product';
  description?: string;
  price: number;
  category?: string;
  duration?: string;
  max_students?: number;
  location?: string;
  is_online?: boolean;
  image_url?: string;
}): Promise<{ success: boolean; listing?: Listing; error?: string }> => {
  try {
    const response = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(listingData),
    });

    const data = await response.json();

    if (data.success && data.listing) {
      return { success: true, listing: data.listing };
    }

    return { success: false, error: data.error || 'Failed to create listing' };
  } catch (error) {
    console.error('Error creating listing:', error);
    return { success: false, error: 'Network error during listing creation' };
  }
};


