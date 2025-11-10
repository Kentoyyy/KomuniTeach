import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    // First, check if environment variables exist
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({
        success: false,
        error: 'Environment variables not set',
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseKey,
        urlPreview: supabaseUrl?.substring(0, 30) + '...',
      });
    }

    // Test 1: Try to reach Supabase REST API directly
    try {
      const testUrl = `${supabaseUrl}/rest/v1/`;
      const response = await fetch(testUrl, {
        method: 'GET',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
        },
        // Add timeout
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });
      
      if (!response.ok) {
        return NextResponse.json({
          success: false,
          error: `Supabase API returned status ${response.status}: ${response.statusText}`,
          url: supabaseUrl,
          testUrl: testUrl,
        });
      }
    } catch (fetchError: any) {
      return NextResponse.json({
        success: false,
        error: `Cannot reach Supabase API: ${fetchError.message}`,
        url: supabaseUrl,
        details: fetchError.cause?.message || 'Network error',
        suggestion: 'Check if: 1) Supabase project is active, 2) URL is correct, 3) Internet connection is working',
      });
    }

    // Test 2: Try using Supabase client
    if (!supabaseAdmin) {
      return NextResponse.json({
        success: false,
        error: 'Supabase client not initialized',
        url: supabaseUrl,
      });
    }

    // Test connection by querying a simple table
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id')
      .limit(1);

    if (error) {
      // If table doesn't exist, that's a schema issue, not a connection issue
      if (error.code === '42P01') {
        return NextResponse.json({
          success: false,
          error: 'Database connection works, but tables not found',
          code: error.code,
          message: error.message,
          hint: 'Please run the database schema (supabase/schema-simple.sql) in Supabase SQL Editor',
        });
      }
      
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Connection successful!',
      url: supabaseUrl.substring(0, 40) + '...',
      tablesExist: true,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message || 'Unknown error',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      cause: error.cause?.message,
    });
  }
}

