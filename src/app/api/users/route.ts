import { NextRequest, NextResponse } from 'next/server';
import { userStorage } from '@/lib/services/storage';
import { auditStorage } from '@/lib/services/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['age', 'location', 'budget', 'intendedUse', 'riskTolerance'];
    
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const user = await userStorage.create({
      ...body,
      healthConditions: body.healthConditions || [],
      dependents: body.dependents || 0,
      preferences: body.preferences || {
        lowPremium: false,
        comprehensive: true,
        networkHospitals: true,
        cashless: true
      }
    });

    await auditStorage.log('user_created', { 
      userId: user.id,
      age: user.age,
      location: user.location
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user profile' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const user = await userStorage.getById(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}
