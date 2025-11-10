import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Get comments for a post
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  const { postId } = await params;
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Fetch comments with user details
    const { data: comments, error } = await supabaseAdmin
      .from('forum_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching comments:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch comments' },
        { status: 500 }
      );
    }

    if (!comments || comments.length === 0) {
      return NextResponse.json({ success: true, comments: [] });
    }

    // Fetch user details
    const userIds = [...new Set(comments.map((c: any) => c.user_id))];
    const { data: users } = await supabaseAdmin
      .from('users')
      .select('id, name, email, role')
      .in('id', userIds);

    const usersMap = new Map(users?.map((u: any) => [u.id, u]) || []);

    const commentsWithDetails = comments.map((comment: any) => ({
      ...comment,
      user: usersMap.get(comment.user_id) || null,
    }));

    return NextResponse.json({ success: true, comments: commentsWithDetails });
  } catch (error) {
    console.error('Error in forum comments GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new comment (learners and instructors can comment)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  const { postId } = await params;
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

    const body = await request.json();
    const { content } = body;

    if (!content || !content.trim()) {
      return NextResponse.json(
        { success: false, error: 'Comment content is required' },
        { status: 400 }
      );
    }

    // Create comment
    const { data: comment, error } = await supabaseAdmin
      .from('forum_comments')
      .insert({
        post_id: postId,
        user_id: currentUser.id,
        content: content.trim(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating comment:', error);
      return NextResponse.json(
        { success: false, error: `Failed to create comment: ${error.message}` },
        { status: 500 }
      );
    }

    // Fetch user details
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id, name, email, role')
      .eq('id', currentUser.id)
      .single();

    return NextResponse.json({
      success: true,
      comment: {
        ...comment,
        user: user || null,
      },
    });
  } catch (error) {
    console.error('Error in forum comments POST route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

