import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  let token = request.nextUrl.searchParams.get('token');

  if (!token) {
    console.error('❌ No token provided in URL');
    return NextResponse.json(
      { success: false, error: 'Verification token is required.' },
      { status: 400 }
    );
  }

  // Clean up the token: trim whitespace
  // Note: searchParams.get() automatically URL-decodes the parameter
  token = token.trim();
  
  // Log the raw token from URL (first/last 10 chars for security)
  console.log('🔍 Token from URL (first 10):', token.substring(0, 10));
  console.log('🔍 Token from URL (last 10):', token.substring(token.length - 10));
  console.log('🔍 Token length:', token.length);
  console.log('🔍 Token format (UUID-like):', /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token));

  if (!supabaseAdmin) {
    console.error('❌ Supabase admin client is null');
    return NextResponse.json(
      {
        success: false,
        error: 'Database not configured. Please contact support.',
      },
      { status: 500 }
    );
  }

  // First, try exact match
  let { data: user, error } = await supabaseAdmin
    .from('users')
    .select(
      'id, email, email_verified, verification_token, verification_token_expires_at'
    )
    .eq('verification_token', token)
    .maybeSingle();

  // If no exact match, try to find users with non-null verification tokens for debugging
  if (!user && error) {
    console.error('❌ Error fetching user for verification:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify email. Please try again.' },
      { status: 500 }
    );
  }

  // If still no user, check if there are any users with verification tokens (for debugging)
  if (!user) {
    console.log('⚠️ No user found with exact token match');
    
    // Check if token was already used (user is verified but token was cleared)
    const { data: verifiedUsers } = await supabaseAdmin
      .from('users')
      .select('id, email, email_verified, verification_token')
      .eq('email_verified', true)
      .limit(5);
    
    if (verifiedUsers && verifiedUsers.length > 0) {
      console.log('📋 Found verified users (token may have been used):');
      verifiedUsers.forEach(u => {
        console.log(`  - Email: ${u.email}, Has token: ${!!u.verification_token}`);
      });
    }
    
    // Try to find users with pending verification to help debug
    const { data: pendingUsers } = await supabaseAdmin
      .from('users')
      .select('id, email, email_verified, verification_token, verification_token_expires_at')
      .eq('email_verified', false)
      .not('verification_token', 'is', null)
      .limit(10);
    
    if (pendingUsers && pendingUsers.length > 0) {
      console.log('📋 Found pending verifications:');
      pendingUsers.forEach(u => {
        const dbToken = u.verification_token || '';
        const urlToken = token;
        const tokensMatch = dbToken === urlToken;
        const tokenLengthsMatch = dbToken.length === urlToken.length;
        
        console.log(`  - Email: ${u.email}`);
        console.log(`    DB Token (first 20): ${dbToken.substring(0, 20)}...`);
        console.log(`    URL Token (first 20): ${urlToken.substring(0, 20)}...`);
        console.log(`    Tokens match: ${tokensMatch}`);
        console.log(`    Lengths match: ${tokenLengthsMatch} (DB: ${dbToken.length}, URL: ${urlToken.length})`);
        if (u.verification_token_expires_at) {
          const expiresAt = new Date(u.verification_token_expires_at);
          const now = new Date();
          console.log(`    Expires at: ${expiresAt.toISOString()}`);
          console.log(`    Is expired: ${expiresAt < now}`);
        }
      });
      
      // Check if token might be expired
      const expiredTokens = pendingUsers.filter(u => {
        if (!u.verification_token_expires_at) return false;
        const expiresAt = new Date(u.verification_token_expires_at);
        return expiresAt < new Date();
      });
      
      if (expiredTokens.length > 0) {
        console.log('⏰ Found expired tokens:', expiredTokens.map(u => u.email));
      }
    } else {
      console.log('⚠️ No pending verifications found in database');
      console.log('💡 This might mean:');
      console.log('   1. All users are already verified');
      console.log('   2. Tokens were cleared (check migration scripts)');
      console.log('   3. The token in the URL is completely wrong or expired');
      console.log('   4. User already verified their email (token was cleared after verification)');
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Invalid or expired verification token. The token may have expired, been used already, or is incorrect. Please click "Resend verification email" to get a new link.',
        canResend: true,
      },
      { status: 400 }
    );
  }

  console.log('✅ User found:', user.email);

  if (user.email_verified) {
    console.log('ℹ️ Email already verified');
    return NextResponse.json({
      success: true,
      alreadyVerified: true,
      message: 'Your email is already verified. You can now log in.',
    });
  }

  // Check token expiration
  if (user.verification_token_expires_at) {
    const expiresAt = new Date(user.verification_token_expires_at);
    const now = new Date();
    console.log('⏰ Token expires at:', expiresAt.toISOString());
    console.log('⏰ Current time:', now.toISOString());
    
    if (expiresAt < now) {
      console.log('❌ Token expired');
      return NextResponse.json(
        {
          success: false,
          error: 'Verification token has expired. Please request a new one.',
        },
        { status: 400 }
      );
    }
  }

  // Update user verification status
  console.log('✅ Updating user verification status...');
  const { error: updateError } = await supabaseAdmin
    .from('users')
    .update({
      email_verified: true,
      verification_token: null,
      verification_token_expires_at: null,
    })
    .eq('id', user.id);

  if (updateError) {
    console.error('❌ Error updating user verification status:', updateError);
    return NextResponse.json(
      { success: false, error: 'Failed to verify email. Please try again.' },
      { status: 500 }
    );
  }

  console.log('✅ Email verified successfully for:', user.email);
  return NextResponse.json({
    success: true,
    message: 'Email verified successfully! You can now log in.',
  });
}


