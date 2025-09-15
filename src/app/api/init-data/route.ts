import { NextResponse } from 'next/server';
import { initializeSampleData } from '@/lib/data/initSampleData';

export async function POST() {
  try {
    await initializeSampleData();
    return NextResponse.json({ message: 'Sample data initialized successfully' });
  } catch (error) {
    console.error('Error initializing sample data:', error);
    return NextResponse.json(
      { error: 'Failed to initialize sample data' },
      { status: 500 }
    );
  }
}
