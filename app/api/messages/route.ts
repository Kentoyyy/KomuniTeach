import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

// Get messages
export async function GET(request: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get('listing_id');
    const receiverId = searchParams.get('receiver_id');

    // Get messages where user is sender or receiver
    let query = supabaseAdmin
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`)
      .order('created_at', { ascending: true });

    if (listingId) {
      query = query.eq('listing_id', listingId);
    }

    if (receiverId) {
      // Get conversation between current user and receiver
      query = query.or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${currentUser.id})`);
    }

    // If no receiverId specified, get all conversations
    // We'll filter and group them on the client side

    const { data: messages, error } = await query;

    if (error) {
      console.error('Error fetching messages:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch messages' },
        { status: 500 }
      );
    }

    // Fetch user details for senders and receivers
    if (messages && messages.length > 0) {
      const userIds = [...new Set([
        ...messages.map((m: any) => m.sender_id),
        ...messages.map((m: any) => m.receiver_id),
      ])];

      const { data: users } = await supabaseAdmin
        .from('users')
        .select('id, name, email')
        .in('id', userIds);

      const usersMap = new Map(users?.map((u: any) => [u.id, u]) || []);

      // Fetch listing details if listing_id exists
      const listingIds = [...new Set(messages.map((m: any) => m.listing_id).filter(Boolean))];
      let listingsMap = new Map();
      
      if (listingIds.length > 0) {
        const { data: listings } = await supabaseAdmin
          .from('listings')
          .select('id, title')
          .in('id', listingIds);
        
        listingsMap = new Map(listings?.map((l: any) => [l.id, l]) || []);
      }

      // Add user and listing details to messages
      const messagesWithDetails = messages.map((msg: any) => ({
        ...msg,
        sender: usersMap.get(msg.sender_id) || null,
        receiver: usersMap.get(msg.receiver_id) || null,
        listing: msg.listing_id ? listingsMap.get(msg.listing_id) || null : null,
      }));

      // Mark messages as read only if viewing a specific conversation
      if (receiverId) {
        const unreadIds = messagesWithDetails
          .filter((m: any) => m.receiver_id === currentUser.id && !m.read)
          .map((m: any) => m.id);

        if (unreadIds.length > 0) {
          await supabaseAdmin
            .from('messages')
            .update({ read: true })
            .in('id', unreadIds);
          
          // Update local messages to mark as read
          messagesWithDetails.forEach((msg: any) => {
            if (unreadIds.includes(msg.id)) {
              msg.read = true;
            }
          });
        }
      }

      return NextResponse.json({
        success: true,
        messages: messagesWithDetails,
      });
    }

    return NextResponse.json({
      success: true,
      messages: [],
    });
  } catch (error) {
    console.error('Error in messages GET route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Send a message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { receiver_id, listing_id, message } = body;

    if (!receiver_id || !message) {
      return NextResponse.json(
        { success: false, error: 'Receiver ID and message are required' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const currentUser = JSON.parse(session.value);

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Create message
    const { data: newMessage, error } = await supabaseAdmin
      .from('messages')
      .insert({
        sender_id: currentUser.id,
        receiver_id: receiver_id,
        listing_id: listing_id || null,
        message: message,
        read: false,
      })
      .select('*')
      .single();

    if (error) {
      console.error('Error creating message:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to send message' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: newMessage,
    });
  } catch (error) {
    console.error('Error in messages POST route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

