import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Get forum notifications for instructor (new comments and likes on their posts)
export async function GET(request: NextRequest) {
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

    // Only instructors get notifications for their posts
    if (currentUser.role !== 'instructor') {
      return NextResponse.json({ success: true, notifications: [] });
    }

    // Get all posts by this instructor
    const { data: instructorPosts } = await supabaseAdmin
      .from('forum_posts')
      .select('id')
      .eq('instructor_id', currentUser.id);

    if (!instructorPosts || instructorPosts.length === 0) {
      return NextResponse.json({ success: true, notifications: [] });
    }

    const postIds = instructorPosts.map(p => p.id);

    // Get recent comments on instructor's posts (last 24 hours)
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 24);

    const { data: recentComments } = await supabaseAdmin
      .from('forum_comments')
      .select('*, forum_posts!inner(id, title, instructor_id)')
      .in('post_id', postIds)
      .gte('created_at', yesterday.toISOString())
      .order('created_at', { ascending: false });

    // Get recent likes on instructor's posts (last 24 hours)
    const { data: recentLikes } = await supabaseAdmin
      .from('forum_post_likes')
      .select('*, forum_posts!inner(id, title, instructor_id)')
      .in('post_id', postIds)
      .gte('created_at', yesterday.toISOString())
      .order('created_at', { ascending: false });

    // Fetch user details for comments and likes
    const userIds = new Set<string>();
    recentComments?.forEach((c: any) => userIds.add(c.user_id));
    recentLikes?.forEach((l: any) => userIds.add(l.user_id));

    const { data: users } = await supabaseAdmin
      .from('users')
      .select('id, name, email')
      .in('id', Array.from(userIds));

    const usersMap = new Map(users?.map((u: any) => [u.id, u]) || []);

    // Format notifications
    const notifications: any[] = [];

    recentComments?.forEach((comment: any) => {
      if (comment.user_id !== currentUser.id) {
        notifications.push({
          id: `comment-${comment.id}`,
          type: 'comment',
          postId: comment.post_id,
          postTitle: comment.forum_posts?.title || 'Your post',
          userId: comment.user_id,
          userName: usersMap.get(comment.user_id)?.name || 'Someone',
          createdAt: comment.created_at,
        });
      }
    });

    recentLikes?.forEach((like: any) => {
      if (like.user_id !== currentUser.id) {
        notifications.push({
          id: `like-${like.id}`,
          type: 'like',
          postId: like.post_id,
          postTitle: like.forum_posts?.title || 'Your post',
          userId: like.user_id,
          userName: usersMap.get(like.user_id)?.name || 'Someone',
          createdAt: like.created_at,
        });
      }
    });

    // Sort by created_at descending
    notifications.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return NextResponse.json({ success: true, notifications });
  } catch (error) {
    console.error('Error in forum notifications GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}



