import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

// Get materials for a listing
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

    // Fetch materials (we'll use a JSON field in listings table for now)
    const { data: listing, error } = await supabaseAdmin
      .from('listings')
      .select('materials')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching materials:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch materials' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      materials: listing?.materials || [],
    });
  } catch (error) {
    console.error('Error in materials GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Upload material for a listing
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);

    if (currentUser.role !== 'instructor' && currentUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Only instructors can upload materials' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { name, url, type } = body;

    if (!name || !url) {
      return NextResponse.json(
        { success: false, error: 'Name and URL are required' },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Verify the listing belongs to the instructor
    const { data: listing, error: listingError } = await supabaseAdmin
      .from('listings')
      .select('id, instructor_id, materials')
      .eq('id', id)
      .single();

    if (listingError || !listing) {
      return NextResponse.json(
        { success: false, error: 'Listing not found' },
        { status: 404 }
      );
    }

    if (listing.instructor_id !== currentUser.id && currentUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Add material to the materials array
    const materials = listing.materials || [];
    const newMaterial = {
      id: crypto.randomUUID(),
      name,
      url,
      type: type || 'file',
      uploaded_at: new Date().toISOString(),
    };

    materials.push(newMaterial);

    // Update listing with new materials
    const { error: updateError } = await supabaseAdmin
      .from('listings')
      .update({ materials })
      .eq('id', id);

    if (updateError) {
      console.error('Error updating materials:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to upload material' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      material: newMaterial,
    });
  } catch (error) {
    console.error('Error in materials POST route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Delete material
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);

    if (currentUser.role !== 'instructor' && currentUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const materialId = searchParams.get('material_id');

    if (!materialId) {
      return NextResponse.json(
        { success: false, error: 'Material ID is required' },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Verify the listing belongs to the instructor
    const { data: listing, error: listingError } = await supabaseAdmin
      .from('listings')
      .select('id, instructor_id, materials')
      .eq('id', id)
      .single();

    if (listingError || !listing) {
      return NextResponse.json(
        { success: false, error: 'Listing not found' },
        { status: 404 }
      );
    }

    if (listing.instructor_id !== currentUser.id && currentUser.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Remove material from the materials array
    const materials = (listing.materials || []).filter((m: any) => m.id !== materialId);

    // Update listing
    const { error: updateError } = await supabaseAdmin
      .from('listings')
      .update({ materials })
      .eq('id', id);

    if (updateError) {
      console.error('Error deleting material:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to delete material' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Error in materials DELETE route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}


