import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

// Get all users (admin only)
export async function GET(request: NextRequest) {
  try {
    // Check if user is admin
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const user = JSON.parse(session.value);

    if (user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, role, approved, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch users' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Error in users route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

