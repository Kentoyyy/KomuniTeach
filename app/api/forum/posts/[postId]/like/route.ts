import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Toggle like on a post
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

    // Check if user already liked this post
    const { data: existingLike } = await supabaseAdmin
      .from('forum_post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', currentUser.id)
      .single();

    if (existingLike) {
      // Unlike: delete the like
      const { error } = await supabaseAdmin
        .from('forum_post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', currentUser.id);

      if (error) {
        console.error('Error unliking post:', error);
        return NextResponse.json(
          { success: false, error: 'Failed to unlike post' },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true, liked: false });
    } else {
      // Like: create the like
      const { error } = await supabaseAdmin
        .from('forum_post_likes')
        .insert({
          post_id: postId,
          user_id: currentUser.id,
        });

      if (error) {
        console.error('Error liking post:', error);
        return NextResponse.json(
          { success: false, error: 'Failed to like post' },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true, liked: true });
    }
  } catch (error) {
    console.error('Error in forum post like route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

