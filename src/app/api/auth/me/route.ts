import { NextRequest, NextResponse } from 'next/server';
import { userStorage } from '@/lib/services/storage';
import { sessionStorage } from '@/lib/services/sessionStorage';

export async function GET(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get('session-token')?.value;
    
    if (!sessionToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const session = await sessionStorage.getSession(sessionToken);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Invalid session' },
        { status: 401 }
      );
    }

    const user = await userStorage.getById(session.userId);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      user: { 
        id: user.id, 
        email: user.email,
        age: user.age,
        location: user.location,
        budget: user.budget,
        currency: user.currency
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Failed to get user' },
      { status: 500 }
    );
  }
}
