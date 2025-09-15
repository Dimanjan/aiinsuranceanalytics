import { NextRequest, NextResponse } from 'next/server';
import { auditStorage } from '@/lib/services/storage';
import { sessionStorage } from '@/lib/services/sessionStorage';

export async function POST(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get('session-token')?.value;
    
    if (sessionToken) {
      const session = await sessionStorage.getSession(sessionToken);
      
      if (session) {
        await auditStorage.log('user_logout', { 
          userId: session.userId,
          sessionId: session.id,
          ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
        });
      }

      await sessionStorage.deleteSession(sessionToken);
    }

    const response = NextResponse.json({ 
      success: true, 
      message: 'Logout successful' 
    });

    // Clear session cookie
    response.cookies.set('session-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0 // Expire immediately
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Logout failed' },
      { status: 500 }
    );
  }
}
