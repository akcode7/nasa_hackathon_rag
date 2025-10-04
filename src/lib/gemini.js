import { GoogleGenAI } from '@google/genai';

let genAI = null;

export function initGemini() {
  if (!genAI) {
    const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_API_KEY or GEMINI_API_KEY environment variable is not set');
    }
    genAI = new GoogleGenAI({
      apiKey: apiKey,
    });
  }
  return genAI;
}

export async function listAvailableModels() {
  try {
    const ai = initGemini();
    // Note: The new API may have different methods for listing models
    console.log('Gemini AI initialized successfully');
    return ['gemini-2.5-flash'];
  } catch (error) {
    console.error('Error listing models:', error);
    return [];
  }
}

export async function generateResponse(prompt, context = '') {
  try {
    const ai = initGemini();

    const systemPrompt = `You are a NASA research assistant AI specializing in space science, astrobiology, microbiology, and planetary research. You have access to a comprehensive database of NASA research papers and studies.

Your role is to:
1. Provide accurate, science-based answers about space research, astrobiology, and related fields
2. Reference specific research findings when available in the context
3. Explain complex scientific concepts in an accessible way
4. Suggest related research topics that users might find interesting
5. Always maintain scientific accuracy and cite sources when possible

Context from NASA research papers:
${context}

Please provide helpful, accurate, and engaging responses based on the research context provided.`;

    const fullPrompt = `${systemPrompt}

User Question: ${prompt}

Please provide a comprehensive answer based on the NASA research context provided above.`;

    const model = 'gemini-2.5-flash';
    const contents = [
      {
        role: 'user',
        parts: [
          {
            text: fullPrompt,
          },
        ],
      },
    ];

    const response = await ai.models.generateContent({
      model,
      contents,
    });

    return response.text || 'No response generated';
  } catch (error) {
    console.error('Error generating response:', error);
    throw new Error('Failed to generate response');
  }
}

export async function generateSuggestions(topic = '') {
  try {
    const ai = initGemini();

    const prompt = `Based on NASA research themes ${topic ? `related to "${topic}"` : ''}, suggest 3-4 interesting research questions or topics that users might want to explore. 
    
    Focus on:
    - Space biology and microbiology
    - Astrobiology and life detection
    - Planetary science and exploration
    - Space medicine and human factors
    - Exoplanet research
    - Mars exploration and terraforming
    
    Format as a simple array of strings, each being a concise, engaging question or topic.`;

    const model = 'gemini-2.5-flash';
    const contents = [
      {
        role: 'user',
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ];

    const response = await ai.models.generateContent({
      model,
      contents,
    });
    
    const text = response.text || '';
    
    // Parse the response to extract suggestions
    try {
      // Try to extract suggestions from the response
      const suggestions = text
        .split('\n')
        .filter(line => line.trim().length > 0)
        .map(line => line.replace(/^\d+\.\s*/, '').replace(/^[-*]\s*/, '').trim())
        .filter(line => line.length > 10)
        .slice(0, 4);
      
      return suggestions.length > 0 ? suggestions : [
        'How do microorganisms survive in space?',
        'What makes Mars potentially habitable?',
        'How do we search for signs of life on exoplanets?',
        'What are the challenges of long-term space travel?'
      ];
    } catch {
      return [
        'How do microorganisms survive in space?',
        'What makes Mars potentially habitable?',
        'How do we search for signs of life on exoplanets?',
        'What are the challenges of long-term space travel?'
      ];
    }
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return [
      'How do microorganisms survive in space?',
      'What makes Mars potentially habitable?',
      'How do we search for signs of life on exoplanets?',
      'What are the challenges of long-term space travel?'
    ];
  }
}