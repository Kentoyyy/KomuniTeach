import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password } = body;

    if (!token || !password) {
      return NextResponse.json(
        { success: false, error: 'Token and password are required' },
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
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Clean up the token
    const cleanToken = token.trim();

    console.log('🔍 Validating password reset token (first 10):', cleanToken.substring(0, 10) + '...');

    // Find user by reset token
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, password_reset_token, password_reset_token_expires_at')
      .eq('password_reset_token', cleanToken)
      .maybeSingle();

    if (error) {
      console.error('❌ Error fetching user for password reset:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to reset password. Please try again.' },
        { status: 500 }
      );
    }

    if (!user) {
      console.log('⚠️ No user found with reset token');
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid or expired reset token. Please request a new password reset.',
        },
        { status: 400 }
      );
    }

    console.log('✅ User found for password reset:', user.email);

    // Check if token is expired
    if (user.password_reset_token_expires_at) {
      const expiresAt = new Date(user.password_reset_token_expires_at);
      const now = new Date();
      console.log('⏰ Token expires at:', expiresAt.toISOString());
      console.log('⏰ Current time:', now.toISOString());

      if (expiresAt < now) {
        console.log('❌ Password reset token expired');
        return NextResponse.json(
          {
            success: false,
            error: 'Reset token has expired. Please request a new password reset.',
          },
          { status: 400 }
        );
      }
    }

    // Hash new password
    const passwordHash = bcrypt.hashSync(password, 10);

    console.log('✅ Updating user password...');

    // Update password and clear reset token
    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        password_hash: passwordHash,
        password_reset_token: null,
        password_reset_token_expires_at: null,
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('❌ Error updating password:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to reset password. Please try again.' },
        { status: 500 }
      );
    }

    console.log('✅ Password reset successfully for:', user.email);

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (err) {
    console.error('Error in reset password route:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

