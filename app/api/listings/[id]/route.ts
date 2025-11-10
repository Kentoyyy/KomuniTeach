import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

// Get a single listing by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    const { id } = await params;

    // Fetch listing
    const { data: listing, error: listingError } = await supabaseAdmin
      .from('listings')
      .select('*')
      .eq('id', id)
      .single();

    if (listingError || !listing) {
      console.error('Error fetching listing:', listingError);
      return NextResponse.json(
        { success: false, error: 'Listing not found' },
        { status: 404 }
      );
    }

    // Fetch instructor details
    const { data: instructor } = await supabaseAdmin
      .from('users')
      .select('id, name, email')
      .eq('id', listing.instructor_id)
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
    console.error('Error in listings GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}


