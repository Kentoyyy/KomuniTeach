// Forum utilities for KomuniTeach

export interface ForumPost {
  id: string;
  instructor_id: string;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  instructor?: {
    id: string;
    name: string;
    email: string;
  };
  isLiked?: boolean;
}

export interface ForumComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

// Get all forum posts (works for both authenticated and unauthenticated users)
export const getForumPosts = async (): Promise<ForumPost[]> => {
  try {
    const response = await fetch('/api/forum/posts', {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      console.error('Error fetching forum posts:', response.status);
      return [];
    }

    const data = await response.json();

    if (data.success && data.posts) {
      return data.posts;
    }

    return [];
  } catch (error) {
    console.error('Error getting forum posts:', error);
    return [];
  }
};

// Create a new forum post
export const createForumPost = async (postData: {
  title: string;
  content: string;
}): Promise<{ success: boolean; post?: ForumPost; error?: string }> => {
  try {
    const response = await fetch('/api/forum/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(postData),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || `HTTP ${response.status}: Failed to create post` };
    }

    if (data.success && data.post) {
      return { success: true, post: data.post };
    }

    return { success: false, error: data.error || 'Failed to create post' };
  } catch (error) {
    console.error('Error creating forum post:', error);
    return { success: false, error: 'Network error during post creation' };
  }
};

// Toggle like on a post
export const togglePostLike = async (postId: string): Promise<{ success: boolean; liked?: boolean; error?: string }> => {
  try {
    const response = await fetch(`/api/forum/posts/${postId}/like`, {
      method: 'POST',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success) {
      return { success: true, liked: data.liked };
    }

    return { success: false, error: data.error || 'Failed to toggle like' };
  } catch (error) {
    console.error('Error toggling post like:', error);
    return { success: false, error: 'Network error during like toggle' };
  }
};

// Get comments for a post
export const getPostComments = async (postId: string): Promise<ForumComment[]> => {
  try {
    const response = await fetch(`/api/forum/posts/${postId}/comments`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.comments) {
      return data.comments;
    }

    return [];
  } catch (error) {
    console.error('Error getting post comments:', error);
    return [];
  }
};

// Create a new comment
export const createComment = async (postId: string, content: string): Promise<{ success: boolean; comment?: ForumComment; error?: string }> => {
  try {
    const response = await fetch(`/api/forum/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ content }),
    });

    const data = await response.json();

    if (data.success && data.comment) {
      return { success: true, comment: data.comment };
    }

    return { success: false, error: data.error || 'Failed to create comment' };
  } catch (error) {
    console.error('Error creating comment:', error);
    return { success: false, error: 'Network error during comment creation' };
  }
};

