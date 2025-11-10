import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Get all forum posts (public, but user info needed for likes)
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');
    let currentUser = null;

    if (session) {
      try {
        currentUser = JSON.parse(session.value);
      } catch (e) {
        // Invalid session, treat as unauthenticated
        currentUser = null;
      }
    }

    // Fetch posts with instructor details
    const { data: posts, error: postsError } = await supabaseAdmin
      .from('forum_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (postsError) {
      console.error('Error fetching forum posts:', postsError);
      // If table doesn't exist, return empty array instead of error
      if (postsError.message?.includes('does not exist') || postsError.code === '42P01') {
        return NextResponse.json({ success: true, posts: [] });
      }
      return NextResponse.json(
        { success: false, error: `Failed to fetch posts: ${postsError.message}` },
        { status: 500 }
      );
    }

    if (!posts || posts.length === 0) {
      return NextResponse.json({ success: true, posts: [] });
    }

    // Fetch instructor details - filter out null/invalid instructor_ids
    const instructorIds = [...new Set(posts.map((p: any) => p.instructor_id).filter((id: any) => id != null))];
    
    let instructorsMap = new Map();
    if (instructorIds.length > 0) {
      const { data: instructors, error: instructorsError } = await supabaseAdmin
        .from('users')
        .select('id, name, email')
        .in('id', instructorIds);

      if (instructorsError) {
        console.error('Error fetching instructors:', instructorsError);
        // Don't fail the request, just log the error and continue without instructor details
      } else {
        instructorsMap = new Map(instructors?.map((i: any) => [i.id, i]) || []);
      }
    }

    // Check if current user liked each post (only if user is authenticated)
    let likedPostIds = new Set();
    if (currentUser && currentUser.id) {
      try {
        const postIds = posts.map((p: any) => p.id).filter((id: any) => id != null);
        if (postIds.length > 0) {
          const { data: userLikes, error: likesError } = await supabaseAdmin
            .from('forum_post_likes')
            .select('post_id')
            .eq('user_id', currentUser.id)
            .in('post_id', postIds);

          if (likesError) {
            console.error('Error fetching user likes:', likesError);
            // Don't fail the request, just continue without like status
          } else {
            likedPostIds = new Set(userLikes?.map((l: any) => l.post_id) || []);
          }
        }
      } catch (likesErr) {
        console.error('Error processing user likes:', likesErr);
        // Continue without like status
      }
    }

    const postsWithDetails = posts.map((post: any) => ({
      ...post,
      instructor: instructorsMap.get(post.instructor_id) || null,
      isLiked: likedPostIds.has(post.id) || false,
    }));

    return NextResponse.json({ success: true, posts: postsWithDetails });
  } catch (error: any) {
    console.error('Error in forum posts GET route:', error);
    return NextResponse.json(
      { success: false, error: `Internal server error: ${error?.message || 'Unknown error'}` },
      { status: 500 }
    );
  }
}

// Create a new forum post (instructors only)
export async function POST(request: NextRequest) {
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

    // Only instructors can create posts
    if (currentUser.role !== 'instructor' || !currentUser.approved) {
      return NextResponse.json(
        { success: false, error: 'Only approved instructors can create forum posts' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Title and content are required' },
        { status: 400 }
      );
    }

    // Create post
    const { data: post, error } = await supabaseAdmin
      .from('forum_posts')
      .insert({
        instructor_id: currentUser.id,
        title,
        content,
        likes_count: 0,
        comments_count: 0,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating forum post:', error);
      return NextResponse.json(
        { success: false, error: `Failed to create post: ${error.message}` },
        { status: 500 }
      );
    }

    // Fetch instructor details
    const { data: instructor } = await supabaseAdmin
      .from('users')
      .select('id, name, email')
      .eq('id', currentUser.id)
      .single();

    return NextResponse.json({
      success: true,
      post: {
        ...post,
        instructor: instructor || null,
        isLiked: false,
      },
    });
  } catch (error) {
    console.error('Error in forum posts POST route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

