import { NextRequest, NextResponse } from 'next/server';
import { comparisonService } from '@/lib/services/comparisonService';
import { userStorage } from '@/lib/services/storage';
import { auditStorage } from '@/lib/services/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productType = 'health' } = body;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    // Get user profile
    const user = await userStorage.getById(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Generate comparison
    const comparison = await comparisonService.generateComparison(user, productType);

    await auditStorage.log('comparison_generated', { 
      userId,
      productType,
      productCount: comparison.alternatives.length + 1,
      confidenceScore: comparison.confidenceScore
    });

    return NextResponse.json({ comparison });
  } catch (error) {
    console.error('Error generating comparison:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate comparison' },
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

    // For now, return a simple message
    // In a full implementation, you'd fetch user's comparison history
    return NextResponse.json({ 
      message: 'Comparison history not implemented yet',
      userId 
    });
  } catch (error) {
    console.error('Error fetching comparisons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comparisons' },
      { status: 500 }
    );
  }
}
