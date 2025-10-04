import { NextResponse } from 'next/server';
import { initGemini, listAvailableModels } from '@/lib/gemini';

export async function GET() {
  try {
    console.log('Testing Gemini connection...');
    
    // Test basic connection
    const ai = initGemini();
    
    // Try to list models
    const models = await listAvailableModels();
    
    // Test the new gemini-2.5-flash model
    const testResults = {};
    
    try {
      const model = 'gemini-2.5-flash';
      const contents = [
        {
          role: 'user',
          parts: [
            {
              text: 'Say hello and confirm you are working correctly.',
            },
          ],
        },
      ];

      const response = await ai.models.generateContent({
        model,
        contents,
      });

      testResults['gemini-2.5-flash'] = {
        success: true,
        response: response.text?.substring(0, 100) || 'No response text'
      };
    } catch (error) {
      testResults['gemini-2.5-flash'] = {
        success: false,
        error: error.message
      };
    }
    
    return NextResponse.json({
      status: 'success',
      availableModels: models,
      testResults
    });
    
  } catch (error) {
    console.error('Gemini test error:', error);
    return NextResponse.json({
      status: 'error',
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}