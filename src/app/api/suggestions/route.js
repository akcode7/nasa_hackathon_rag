import { NextResponse } from 'next/server';
import { generateSuggestions } from '@/lib/gemini';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const topic = searchParams.get('topic') || '';

    const suggestions = await generateSuggestions(topic);

    return NextResponse.json({
      suggestions
    });

  } catch (error) {
    console.error('Suggestions API Error:', error);
    
    // Return fallback suggestions if generation fails
    const fallbackSuggestions = [
      'How do microorganisms survive in the harsh conditions of space?',
      'What evidence do we have for past life on Mars?',
      'How do scientists search for habitable exoplanets?',
      'What are the biological challenges of long-term space travel?',
      'How might life exist in the subsurface oceans of Europa and Enceladus?',
      'What role does radiation play in space biology research?'
    ];

    return NextResponse.json({
      suggestions: fallbackSuggestions,
      error: 'Using fallback suggestions'
    });
  }
}

export async function POST(request) {
  try {
    const { topic } = await request.json();
    const suggestions = await generateSuggestions(topic || '');

    return NextResponse.json({
      suggestions
    });

  } catch (error) {
    console.error('Suggestions POST API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate suggestions' },
      { status: 500 }
    );
  }
}