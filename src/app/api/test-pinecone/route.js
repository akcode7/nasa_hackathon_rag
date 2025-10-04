import { NextResponse } from 'next/server';
import { initPinecone } from '@/lib/pinecone';

export async function GET() {
  try {
    console.log('Testing Pinecone connection...');
    
    // Test basic connection
    const pc = await initPinecone();
    console.log('Pinecone client initialized');
    
    // Test index connection
    const indexName = process.env.PINECONE_INDEX_NAME;
    if (!indexName) {
      return NextResponse.json({
        status: 'error',
        error: 'PINECONE_INDEX_NAME not set'
      }, { status: 500 });
    }
    
    const index = pc.index(indexName);
    console.log(`Connected to index: ${indexName}`);
    
    // Test index stats instead of query (since query requires vector or ID)
    try {
      const stats = await index.describeIndexStats();
      
      return NextResponse.json({
        status: 'success',
        indexName,
        indexStats: {
          totalVectorCount: stats.totalVectorCount,
          dimension: stats.dimension,
          indexFullness: stats.indexFullness,
          namespaces: stats.namespaces
        },
        note: 'Pinecone connection successful. Query operations require vectors or IDs.'
      });
    } catch (queryError) {
      console.error('Query error:', queryError);
      return NextResponse.json({
        status: 'connection_ok_query_failed',
        indexName,
        error: queryError.message,
        suggestion: 'Index may be empty or require vector queries'
      });
    }
    
  } catch (error) {
    console.error('Pinecone test error:', error);
    return NextResponse.json({
      status: 'error',
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}