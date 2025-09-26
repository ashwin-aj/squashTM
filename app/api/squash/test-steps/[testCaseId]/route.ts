import { NextRequest, NextResponse } from 'next/server';
import { squashApi } from '@/lib/squash-api';

export async function GET(
  request: NextRequest,
  { params }: { params: { testCaseId: string } }
) {
  try {
    const testCaseId = parseInt(params.testCaseId);
    const data = await squashApi.getTestSteps(testCaseId);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching test steps:', error);
    return NextResponse.json(
      { error: 'Failed to fetch test steps' },
      { status: 500 }
    );
  }
}