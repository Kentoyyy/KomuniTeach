import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Find user by email
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check password
    if (!user.password_hash) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Compare password (bcryptjs uses sync methods by default)
    const isValidPassword = bcrypt.compareSync(password, user.password_hash);

    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // STRICT CHECK: Email must be verified before login
    // Check if email_verified is explicitly true (not null, not undefined, not false)
    const isEmailVerified = user.email_verified === true;
    
    console.log('🔐 Login attempt for:', email);
    console.log('📧 Email verified status:', user.email_verified);
    console.log('✅ Is verified:', isEmailVerified);
    
    if (!isEmailVerified) {
      console.log('❌ Login blocked: Email not verified');
      return NextResponse.json(
        {
          success: false,
          error:
            'Please verify your email address before logging in. Check your inbox for the verification link.',
          requiresVerification: true,
        },
        { status: 403 }
      );
    }
    
    console.log('✅ Login allowed: Email verified');

    // Remove sensitive fields from response
    const {
      password_hash: _,
      verification_token: __,
      verification_token_expires_at: ___,
      ...userWithoutPassword
    } = user;

    // Set session cookie (Next.js 15+ requires await)
    const cookieStore = await cookies();
    cookieStore.set('user_session', JSON.stringify(userWithoutPassword), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({
      success: true,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Error in login route:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

