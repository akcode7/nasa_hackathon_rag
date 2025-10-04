import { NextResponse } from 'next/server';
import { searchNASAResearch } from '@/lib/pinecone';
import { generateResponse } from '@/lib/gemini';

export async function POST(request) {
  try {
    const { message, conversationHistory } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      );
    }

    // Search for relevant NASA research papers in the vector database
    console.log('Searching for relevant research...');
    let relevantResearch = [];
    
    try {
      relevantResearch = await searchNASAResearch(message, 5);
      console.log(`Found ${relevantResearch.length} relevant research papers`);
    } catch (searchError) {
      console.error('Pinecone search failed:', searchError.message);
      // Continue with empty results - AI can still provide general knowledge
    }

    // Extract context from the search results
    let context = '';
    if (relevantResearch && relevantResearch.length > 0) {
      context = relevantResearch
        .map((match, index) => {
          const metadata = match.metadata || {};
          return `Research Paper ${index + 1}:
          Title: ${metadata.title || 'Unknown Title'}
          Abstract: ${metadata.abstract || metadata.content || 'No abstract available'}
          Score: ${match.score || 'N/A'}
          `;
        })
        .join('\n\n');
    }

    // If no relevant research found, provide a fallback context
    if (!context) {
      context = `No specific research papers found for this query. Please provide general knowledge about NASA research, space science, astrobiology, or related fields.`;
    }

    // Generate response using Gemini with the retrieved context
    console.log('Generating response...');
    const response = await generateResponse(message, context);

    return NextResponse.json({
      message: response,
      sources: relevantResearch.map(match => ({
        title: match.metadata?.title || 'NASA Research Paper',
        score: match.score,
        id: match.id
      }))
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process your message', 
        details: process.env.NODE_ENV === 'development' ? error.message : undefined 
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'NASA Research Chat API is running',
    endpoints: {
      POST: '/api/chat - Send a message to get AI responses with NASA research context'
    }
  });
}