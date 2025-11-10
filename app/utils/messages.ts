// Messages utilities for KomuniTeach

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  listing_id: string | null;
  message: string;
  read: boolean;
  created_at: string;
  updated_at: string;
  sender?: {
    id: string;
    name: string;
    email: string;
  };
  receiver?: {
    id: string;
    name: string;
    email: string;
  };
  listing?: {
    id: string;
    title: string;
  };
}

// Get messages
export const getMessages = async (options?: {
  receiverId?: string;
  listingId?: string;
}): Promise<Message[]> => {
  try {
    const params = new URLSearchParams();
    if (options?.receiverId) {
      params.append('receiver_id', options.receiverId);
    }
    if (options?.listingId) {
      params.append('listing_id', options.listingId);
    }

    const response = await fetch(`/api/messages?${params.toString()}`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.messages) {
      return data.messages;
    }

    return [];
  } catch (error) {
    console.error('Error getting messages:', error);
    return [];
  }
};

// Get unread message count
export const getUnreadCount = async (): Promise<number> => {
  try {
    const response = await fetch('/api/messages', {
      method: 'GET',
      credentials: 'include',
    });

    const data = await response.json();

    if (data.success && data.messages) {
      // Get current user to filter messages where user is receiver
      const authResponse = await fetch('/api/auth/me', {
        credentials: 'include',
      });
      const authData = await authResponse.json();
      
      if (authData.success && authData.user) {
        return data.messages.filter((msg: any) => msg.receiver_id === authData.user.id && !msg.read).length;
      }
    }

    return 0;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};

// Send a message
export const sendMessage = async (receiverId: string, message: string, listingId?: string): Promise<{ success: boolean; message?: Message; error?: string }> => {
  try {
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        receiver_id: receiverId,
        listing_id: listingId || null,
        message: message,
      }),
    });

    const data = await response.json();

    if (data.success && data.message) {
      return { success: true, message: data.message };
    }

    return { success: false, error: data.error || 'Failed to send message' };
  } catch (error) {
    console.error('Error sending message:', error);
    return { success: false, error: 'Network error during message sending' };
  }
};

