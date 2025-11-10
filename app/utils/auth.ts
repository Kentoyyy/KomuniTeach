// Authentication utilities for KomuniTeach (Using Supabase)

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'instructor' | 'admin';
  approved: boolean;
  email_verified?: boolean;
  created_at: string;
  updated_at?: string;
}

// Register a new user
export const register = async (userData: {
  name: string;
  email: string;
  password: string;
  role: 'learner' | 'instructor';
}): Promise<{
  success: boolean;
  user?: User;
  requiresVerification?: boolean;
  message?: string;
  error?: string;
}> => {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (data.success) {
      return {
        success: true,
        user: data.user,
        requiresVerification: data.requiresVerification,
        message: data.message,
      };
    }

    return { success: false, error: data.error || 'Registration failed' };
  } catch (error) {
    console.error('Error registering user:', error);
    return { success: false, error: 'Failed to register user' };
  }
};

// Login user
export const login = async (
  email: string,
  password: string
): Promise<{
  success: boolean;
  user?: User;
  error?: string;
  requiresVerification?: boolean;
}> => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include', // Include cookies
    });

    const data = await response.json();

    if (data.success && data.user) {
      // Set user in localStorage for client-side access
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'komuniteach_current_user',
          JSON.stringify(data.user)
        );
      }
      return { success: true, user: data.user };
    }

    // Check if email verification is required
    const needsVerification = data.requiresVerification || 
      (data.error && (
        data.error.toLowerCase().includes('verify') || 
        data.error.toLowerCase().includes('email')
      ));

    return {
      success: false,
      error: data.error || 'Login failed',
      requiresVerification: needsVerification,
    };
  } catch (error) {
    console.error('Error logging in user:', error);
    return { success: false, error: 'Failed to login' };
  }
};

// Logout user
export const logout = async (): Promise<void> => {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });

    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('komuniteach_current_user');
      localStorage.removeItem('komuniteach_session');
    }

    // Redirect to home
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  } catch (error) {
    console.error('Error logging out:', error);
    // Still clear localStorage and redirect even if API call fails
    if (typeof window !== 'undefined') {
      localStorage.removeItem('komuniteach_current_user');
      localStorage.removeItem('komuniteach_session');
      window.location.href = '/';
    }
  }
};

// Get current user from session
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    // First try to get from API (server-side session)
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
    });

    if (response.ok) {
      const data = await response.json();
      if (data.user) {
        // Update localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('komuniteach_current_user', JSON.stringify(data.user));
        }
        return data.user;
      }
    }

    // Fallback to localStorage (for client-side)
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('komuniteach_current_user');
      return user ? JSON.parse(user) : null;
    }

    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    // Fallback to localStorage
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('komuniteach_current_user');
      return user ? JSON.parse(user) : null;
    }
    return null;
  }
};

// Get current user synchronously (from localStorage)
export const getCurrentUserSync = (): User | null => {
  if (typeof window === 'undefined') return null;

  try {
    const user = localStorage.getItem('komuniteach_current_user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Check if user is authenticated (async)
export const isAuthenticated = async (): Promise<boolean> => {
  const user = await getCurrentUser();
  return user !== null;
};

// Check if user is authenticated (sync - from localStorage)
export const isAuthenticatedSync = (): boolean => {
  return getCurrentUserSync() !== null;
};

// Check if user has specific role
export const hasRole = (role: 'learner' | 'instructor' | 'admin'): boolean => {
  const user = getCurrentUserSync();
  return user?.role === role;
};

// Resend verification email
export const resendVerification = async (
  email: string
): Promise<{ success: boolean; message?: string; error?: string }> => {
  try {
    const response = await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    if (response.ok && data.success) {
      return { success: true, message: data.message };
    }
    return { success: false, error: data.error || 'Failed to resend email' };
  } catch (error) {
    console.error('Error resending verification:', error);
    return { success: false, error: 'Network error' };
  }
};

// Check if instructor is approved
export const isInstructorApproved = (): boolean => {
  const user = getCurrentUserSync();
  return user?.role === 'instructor' && user?.approved === true;
};

// Get all users (admin only)
export const getUsers = async (): Promise<User[]> => {
  try {
    const response = await fetch('/api/auth/users', {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.users) {
      return data.users;
    }

    return [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

// Approve instructor
export const approveInstructor = async (
  userId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`/api/auth/users/${userId}/approve`, {
      method: 'POST',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success) {
      return { success: true };
    }

    return { success: false, error: data.error || 'Failed to approve instructor' };
  } catch (error) {
    console.error('Error approving instructor:', error);
    return { success: false, error: 'Failed to approve instructor' };
  }
};

// Reject instructor
export const rejectInstructor = async (
  userId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`/api/auth/users/${userId}/reject`, {
      method: 'POST',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success) {
      return { success: true };
    }

    return { success: false, error: data.error || 'Failed to reject instructor' };
  } catch (error) {
    console.error('Error rejecting instructor:', error);
    return { success: false, error: 'Failed to reject instructor' };
  }
};

// Update user profile
export const updateProfile = async (data: {
  name: string;
  location?: string;
}): Promise<{ success: boolean; user?: User; error?: string }> => {
  try {
    const response = await fetch('/api/auth/update-profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    const result = await response.json();
    
    if (result.success && result.user) {
      // Update localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('komuniteach_current_user', JSON.stringify(result.user));
      }
    }
    
    return result;
  } catch (error) {
    console.error('API UpdateProfile Error:', error);
    return { success: false, error: 'Network error during profile update' };
  }
};

// Change password
export const changePassword = async (data: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('API ChangePassword Error:', error);
    return { success: false, error: 'Network error during password change' };
  }
};

// Initialize auth (no longer needed, but kept for compatibility)
export const initializeAuth = () => {
  // No-op: Supabase handles initialization
};
