import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

// Get all listings
export async function GET(request: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const instructorId = searchParams.get('instructor_id');

    // Fetch listings
    let query = supabaseAdmin
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    // Apply status filter (if specified and not 'all')
    if (status && status !== 'all') {
      query = query.eq('status', status);
    } else if (!status && !instructorId) {
      // Default to active if no status and not fetching by instructor
      query = query.eq('status', 'active');
    }

    // Apply instructor filter
    if (instructorId) {
      query = query.eq('instructor_id', instructorId);
    }

    const { data: listings, error: listingsError } = await query;

    if (listingsError) {
      console.error('Error fetching listings:', listingsError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch listings' },
        { status: 500 }
      );
    }

    // Fetch instructor details separately if we have listings
    if (listings && listings.length > 0) {
      const instructorIds = [...new Set(listings.map((l: any) => l.instructor_id))];
      const { data: instructors } = await supabaseAdmin
        .from('users')
        .select('id, name, email')
        .in('id', instructorIds);

      const instructorMap = new Map(instructors?.map((i: any) => [i.id, i]) || []);

      const listingsWithInstructors = listings.map((listing: any) => ({
        ...listing,
        instructor: instructorMap.get(listing.instructor_id),
      }));

      return NextResponse.json({
        success: true,
        listings: listingsWithInstructors,
      });
    }

    return NextResponse.json({
      success: true,
      listings: [],
    });
  } catch (error) {
    console.error('Error in listings GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new listing
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      type,
      description,
      price,
      category,
      duration,
      max_students,
      location,
      is_online,
      image_url,
    } = body;

    // Validate input
    if (!title || !type || !price) {
      return NextResponse.json(
        { success: false, error: 'Title, type, and price are required' },
        { status: 400 }
      );
    }

    // Get current user from session
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);

    // Check if user is instructor and approved
    if (currentUser.role !== 'instructor' && currentUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Only instructors can create listings' },
        { status: 403 }
      );
    }

    if (currentUser.role === 'instructor' && !currentUser.approved) {
      return NextResponse.json(
        { success: false, error: 'Instructor account not approved' },
        { status: 403 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Create listing
    const { data: listing, error } = await supabaseAdmin
      .from('listings')
      .insert({
        instructor_id: currentUser.id,
        title,
        type,
        description: description || null,
        price: parseFloat(price) || 0,
        category: category || null,
        duration: duration || null,
        max_students: max_students ? parseInt(max_students) : null,
        location: location || null,
        is_online: is_online || false,
        image_url: image_url || null,
        status: 'active',
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating listing:', error);
      return NextResponse.json(
        { success: false, error: `Failed to create listing: ${error.message}` },
        { status: 500 }
      );
    }

    // Fetch instructor details
    const { data: instructor } = await supabaseAdmin
      .from('users')
      .select('id, name, email')
      .eq('id', currentUser.id)
      .single();

    const listingWithInstructor = {
      ...listing,
      instructor: instructor || null,
    };

    return NextResponse.json({
      success: true,
      listing: listingWithInstructor,
    });
  } catch (error) {
    console.error('Error in listings POST route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
