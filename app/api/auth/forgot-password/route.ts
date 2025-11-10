import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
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
      .select('id, name, email, email_verified')
      .eq('email', email)
      .maybeSingle();

    // Don't reveal if email exists or not (security best practice)
    // Always return success to prevent email enumeration attacks
    if (error || !user) {
      console.log('📧 Password reset requested for non-existent email:', email);
      return NextResponse.json({
        success: true,
        message: 'If the email exists, a password reset link will be sent.',
      });
    }

    // Only allow password reset for verified emails
    if (!user.email_verified) {
      console.log('⚠️ Password reset requested for unverified email:', email);
      return NextResponse.json({
        success: true,
        message: 'If the email exists, a password reset link will be sent.',
      });
    }

    console.log('📧 Generating password reset token for:', email);

    // Generate reset token
    const resetToken = crypto.randomUUID();
    const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    console.log('🔑 Reset token generated (first 20):', resetToken.substring(0, 20) + '...');
    console.log('⏰ Token expires at:', resetTokenExpiresAt.toISOString());

    // Update user with reset token
    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        password_reset_token: resetToken,
        password_reset_token_expires_at: resetTokenExpiresAt.toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('❌ Error updating password reset token:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to generate reset token' },
        { status: 500 }
      );
    }

    console.log('✅ Password reset token saved successfully');

    // Send password reset email
    const originHeader = request.headers.get('origin');
    const origin = originHeader || request.nextUrl.origin;

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name || 'User',
        token: resetToken,
        origin,
      });
      console.log('✅ Password reset email sent successfully');
    } catch (emailError) {
      console.error('❌ Error sending password reset email:', emailError);
      // Still return success to prevent email enumeration
      // User can request another reset if email fails
    }

    return NextResponse.json({
      success: true,
      message: 'If the email exists, a password reset link will be sent to your email.',
    });
  } catch (err) {
    console.error('Error in forgot password route:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

