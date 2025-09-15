import { NextRequest, NextResponse } from 'next/server';
import { userStorage } from '@/lib/services/storage';
import { auditStorage } from '@/lib/services/storage';
import { sessionStorage } from '@/lib/services/sessionStorage';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // For demo purposes, we'll use simple email-based auth
    // In production, you'd hash passwords and use proper authentication
    const users = await userStorage.getAll();
    let user = users.find(u => u.email === email);

    // If user doesn't exist, create a new one (demo behavior)
    if (!user) {
      user = await userStorage.create({
        email,
        age: 25, // Default values for demo
        location: 'Kathmandu, Nepal',
        healthConditions: [],
        budget: 10000,
        currency: 'NPR',
        preferences: {
          lowPremium: false,
          comprehensive: true,
          networkHospitals: true,
          cashless: true
        },
        intendedUse: 'self',
        riskTolerance: 'medium',
        dependents: 0
      });
    }

    // Create session
    const session = await sessionStorage.createSession(user.id, user.email);

    await auditStorage.log('user_login', { 
      userId: user.id,
      email: user.email,
      sessionId: session.id,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    });

    // Set session cookie
    const response = NextResponse.json({ 
      success: true, 
      user: { 
        id: user.id, 
        email: user.email,
        age: user.age,
        location: user.location,
        budget: user.budget,
        currency: user.currency
      },
      message: 'Login successful'
    });

    response.cookies.set('session-token', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 // 24 hours
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
