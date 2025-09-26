import { NextRequest, NextResponse } from 'next/server';
import { squashApi } from '@/lib/squash-api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const size = parseInt(searchParams.get('size') || '20');

    const data = await squashApi.getTestCases(page, size);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching test cases:', error);
    return NextResponse.json(
      { error: 'Failed to fetch test cases' },
      { status: 500 }
    );
  }
}