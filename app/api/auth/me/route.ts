import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('user_session');

    if (!session) {
      return NextResponse.json({ success: false, user: null }, { status: 200 });
    }

    const user = JSON.parse(session.value);

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Error in me route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}


