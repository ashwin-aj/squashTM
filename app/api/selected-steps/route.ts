import { NextRequest, NextResponse } from 'next/server';
import { SelectedStep } from '@/types/squash';

// In a real application, this would be stored in a database
let selectedSteps: SelectedStep[] = [];

export async function GET() {
  return NextResponse.json({ steps: selectedSteps });
}

export async function POST(request: NextRequest) {
  try {
    const { steps }: { steps: SelectedStep[] } = await request.json();
    selectedSteps = steps;
    return NextResponse.json({ success: true, steps: selectedSteps });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save selected steps' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  selectedSteps = [];
  return NextResponse.json({ success: true, steps: [] });
}