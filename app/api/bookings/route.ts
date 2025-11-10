import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

// Get bookings
export async function GET(request: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);
    const { searchParams } = new URL(request.url);
    const instructorId = searchParams.get('instructor_id');
    const learnerId = searchParams.get('learner_id');
    const listingId = searchParams.get('listing_id');

    let query = supabaseAdmin
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    // Filter by role
    if (currentUser.role === 'instructor') {
      // Get bookings for instructor's listings
      const { data: listings } = await supabaseAdmin
        .from('listings')
        .select('id')
        .eq('instructor_id', instructorId || currentUser.id);

      if (listings && listings.length > 0) {
        const listingIds = listings.map(l => l.id);
        query = query.in('listing_id', listingIds);
      } else {
        return NextResponse.json({
          success: true,
          bookings: [],
        });
      }
    } else if (currentUser.role === 'learner') {
      // Learner viewing their own bookings
      query = query.eq('learner_id', learnerId || currentUser.id);
    } else if (currentUser.role === 'admin') {
      // Admin can see all bookings
      if (instructorId) {
        const { data: listings } = await supabaseAdmin
          .from('listings')
          .select('id')
          .eq('instructor_id', instructorId);

        if (listings && listings.length > 0) {
          const listingIds = listings.map(l => l.id);
          query = query.in('listing_id', listingIds);
        } else {
          return NextResponse.json({
            success: true,
            bookings: [],
          });
        }
      }
      if (learnerId) {
        query = query.eq('learner_id', learnerId);
      }
    }

    if (listingId) {
      query = query.eq('listing_id', listingId);
    }

    const { data: bookings, error } = await query;

    if (error) {
      console.error('Error fetching bookings:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch bookings' },
        { status: 500 }
      );
    }

    // Fetch listing and user details for each booking
    if (bookings && bookings.length > 0) {
      const listingIds = [...new Set(bookings.map((b: any) => b.listing_id))];
      const learnerIds = [...new Set(bookings.map((b: any) => b.learner_id))];

      const [listingsData, learnersData] = await Promise.all([
        supabaseAdmin.from('listings').select('*').in('id', listingIds),
        supabaseAdmin.from('users').select('id, name, email').in('id', learnerIds),
      ]);

      const listingsMap = new Map(listingsData.data?.map((l: any) => [l.id, l]) || []);
      const learnersMap = new Map(learnersData.data?.map((u: any) => [u.id, u]) || []);

      // Get instructor IDs from listings
      const instructorIds = [...new Set(listingsData.data?.map((l: any) => l.instructor_id) || [])];
      const instructorsData = await supabaseAdmin
        .from('users')
        .select('id, name, email')
        .in('id', instructorIds);

      const instructorsMap = new Map(instructorsData.data?.map((u: any) => [u.id, u]) || []);

      const bookingsWithDetails = bookings.map((booking: any) => {
        const listing = listingsMap.get(booking.listing_id);
        return {
          ...booking,
          listing: listing || null,
          learner: learnersMap.get(booking.learner_id) || null,
          instructor: listing ? instructorsMap.get(listing.instructor_id) || null : null,
        };
      });

      return NextResponse.json({
        success: true,
        bookings: bookingsWithDetails,
      });
    }

    return NextResponse.json({
      success: true,
      bookings: [],
    });
  } catch (error) {
    console.error('Error in bookings GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new booking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { listing_id } = body;

    if (!listing_id) {
      return NextResponse.json(
        { success: false, error: 'Listing ID is required' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);

    if (currentUser.role !== 'learner') {
      return NextResponse.json(
        { success: false, error: 'Only learners can create bookings' },
        { status: 403 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Check if listing exists and is active
    const { data: listing, error: listingError } = await supabaseAdmin
      .from('listings')
      .select('*')
      .eq('id', listing_id)
      .eq('status', 'active')
      .single();

    if (listingError || !listing) {
      return NextResponse.json(
        { success: false, error: 'Listing not found or not available' },
        { status: 404 }
      );
    }

    // Check if user already has a booking for this listing
    const { data: existingBooking } = await supabaseAdmin
      .from('bookings')
      .select('id')
      .eq('learner_id', currentUser.id)
      .eq('listing_id', listing_id)
      .single();

    if (existingBooking) {
      return NextResponse.json(
        { success: false, error: 'You already have a booking for this listing' },
        { status: 400 }
      );
    }

    // Create booking
    const { data: booking, error } = await supabaseAdmin
      .from('bookings')
      .insert({
        learner_id: currentUser.id,
        listing_id: listing_id,
        status: 'confirmed', // Auto-confirm for now
      })
      .select('*')
      .single();

    if (error) {
      console.error('Error creating booking:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create booking' },
        { status: 500 }
      );
    }

    // Fetch listing and learner details
    const [listingData, learnerData] = await Promise.all([
      supabaseAdmin.from('listings').select('*').eq('id', listing_id).single(),
      supabaseAdmin.from('users').select('id, name, email').eq('id', currentUser.id).single(),
    ]);

    return NextResponse.json({
      success: true,
      booking: {
        ...booking,
        listing: listingData.data || null,
        learner: learnerData.data || null,
      },
    });
  } catch (error) {
    console.error('Error in bookings POST route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

