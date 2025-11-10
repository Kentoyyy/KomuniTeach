import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { sendVerificationEmail } from '@/lib/email';

if (!supabaseAdmin) {
  console.error('Supabase admin client not initialized');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role } = body;

    // Validate input
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!['learner', 'instructor'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      console.error('❌ Supabase admin client is null');
      console.error('Environment variables:', {
        hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      });
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database not configured. Please check your environment variables and restart the server.' 
        },
        { status: 500 }
      );
    }

    // Note: We'll skip connection test to avoid extra fetch calls
    // The actual insert will fail with a better error message if there's an issue

    // Check if email already exists
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing user:', checkError);
      return NextResponse.json(
        { success: false, error: `Database error: ${checkError.message}` },
        { status: 500 }
      );
    }

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 400 }
      );
    }

    // Hash password (bcryptjs uses sync methods by default)
    const passwordHash = bcrypt.hashSync(password, 10);

    const verificationToken = crypto.randomUUID();
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    console.log('📝 Creating user with verification token');
    console.log('🔑 Token (first 20 chars):', verificationToken.substring(0, 20) + '...');
    console.log('⏰ Expires at:', verificationExpiresAt.toISOString());

    // Create user
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert({
        name,
        email,
        password_hash: passwordHash,
        role,
        approved: role === 'learner', // Learners are auto-approved
        email_verified: false,
        verification_token: verificationToken,
        verification_token_expires_at: verificationExpiresAt.toISOString(),
      })
      .select('id, email, email_verified, verification_token, verification_token_expires_at')
      .single();

    if (user) {
      console.log('✅ User created successfully');
      console.log('🔑 Stored token (first 20 chars):', user.verification_token?.substring(0, 20) + '...');
      console.log('📧 Email:', user.email);
      console.log('✅ Email verified:', user.email_verified);
    }

    if (error) {
      console.error('Error creating user:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      console.error('Error hint:', error.hint);
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to create user';
      if (error.code === '42P01') {
        errorMessage = 'Database table not found. Please run the database schema first.';
      } else if (error.code === '23505') {
        errorMessage = 'Email already exists';
      } else if (error.message?.includes('fetch failed')) {
        errorMessage = 'Cannot connect to database. Please check your internet connection and Supabase project status.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorMessage 
        },
        { status: 500 }
      );
    }

    try {
      const originHeader = request.headers.get('origin');
      const origin = originHeader || request.nextUrl.origin;

      await sendVerificationEmail({
        to: email,
        name,
        token: verificationToken,
        origin,
      });
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
      return NextResponse.json(
        {
          success: false,
          error:
            'Account created but failed to send verification email. Please contact support.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      requiresVerification: true,
      message:
        'Registration successful. Please check your email to verify your account.',
    });
  } catch (error: any) {
    console.error('Error in register route:', error);
    console.error('Error stack:', error.stack);
    
    // Provide more detailed error message
    let errorMessage = 'Internal server error';
    if (error.message) {
      errorMessage = error.message;
    } else if (error.cause) {
      errorMessage = error.cause.message || 'Connection error';
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

