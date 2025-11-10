import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import crypto from 'crypto';
import { sendVerificationEmail } from '@/lib/email';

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
      .select('id, name, email, email_verified, role')
      .eq('email', email)
      .maybeSingle();

    if (error || !user) {
      // Don't reveal if email exists or not (security best practice)
      return NextResponse.json(
        { success: true, message: 'If the email exists, a verification link will be sent.' }
      );
    }

    // Admins should always be verified - don't resend verification for admins
    if (user.role === 'admin') {
      console.log('ℹ️ Admin user requested verification resend - skipping');
      return NextResponse.json({
        success: true,
        message: 'Admin accounts are automatically verified. You can log in directly.',
      });
    }

    // If already verified BUT no token (legacy/backfilled), allow re-verification by issuing a fresh token.
    // This covers the case where earlier migration marked rows verified without tokens.

    console.log('📧 Resending verification email for:', email);
    console.log('📧 Current verified status:', user.email_verified);

    // Generate new token
    const verificationToken = crypto.randomUUID();
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    console.log('🔑 New token generated (first 20):', verificationToken.substring(0, 20) + '...');
    console.log('⏰ Token expires at:', verificationExpiresAt.toISOString());

    const { error: updateError, data: updatedUser } = await supabaseAdmin
      .from('users')
      .update({
        email_verified: false, // Set to false so user must verify
        verification_token: verificationToken,
        verification_token_expires_at: verificationExpiresAt.toISOString(),
      })
      .eq('id', user.id)
      .select('id, email, email_verified, verification_token')
      .single();

    if (updateError) {
      console.error('❌ Error updating verification token:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to generate new token' },
        { status: 500 }
      );
    }

    console.log('✅ User updated successfully');
    console.log('📧 Verified status after update:', updatedUser?.email_verified);
    console.log('🔑 Token stored (first 20):', updatedUser?.verification_token?.substring(0, 20) + '...');

    const originHeader = request.headers.get('origin');
    const origin = originHeader || request.nextUrl.origin;

    try {
      await sendVerificationEmail({
        to: user.email,
        name: user.name || 'User',
        token: verificationToken,
        origin,
      });
      console.log('✅ Verification email sent successfully');
    } catch (emailError) {
      console.error('❌ Error sending verification email:', emailError);
      // Still return success because token was generated and saved
      // User can request another resend if email fails
    }

    return NextResponse.json({
      success: true,
      message: 'Verification email sent. Please check your inbox.',
    });
  } catch (err) {
    console.error('Error in resend verification route:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}


