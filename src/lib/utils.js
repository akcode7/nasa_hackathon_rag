// Configuration validation utility
export function validateEnvironmentConfig() {
  const requiredVars = [
    'PINECONE_API_KEY',
    'PINECONE_INDEX_NAME', 
    'GOOGLE_API_KEY'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  return true;
}

// Error handling utility for API responses
export function handleAPIError(error, context = '') {
  const errorMessage = {
    message: error.message || 'An unknown error occurred',
    context,
    timestamp: new Date().toISOString()
  };

  // Log error details for debugging
  console.error(`API Error in ${context}:`, {
    error: error.message,
    stack: error.stack,
    timestamp: errorMessage.timestamp
  });

  // Return user-friendly error based on error type
  if (error.message.includes('API key') || error.message.includes('authentication')) {
    return {
      ...errorMessage,
      message: 'Authentication failed. Please check your API keys.',
      userMessage: 'There seems to be an issue with the API configuration. Please try again later.'
    };
  }

  if (error.message.includes('network') || error.message.includes('fetch')) {
    return {
      ...errorMessage,
      message: 'Network error occurred',
      userMessage: 'Unable to connect to the service. Please check your internet connection and try again.'
    };
  }

  if (error.message.includes('rate limit') || error.message.includes('quota')) {
    return {
      ...errorMessage,
      message: 'Rate limit exceeded',
      userMessage: 'Too many requests. Please wait a moment before trying again.'
    };
  }

  return {
    ...errorMessage,
    userMessage: 'Something went wrong. Please try again later.'
  };
}

// NASA research topic categorization utility  
export function categorizeQuery(query) {
  const categories = {
    astrobiology: ['life', 'microb', 'organism', 'biology', 'biosignature', 'extremophile'],
    mars: ['mars', 'martian', 'red planet', 'perseverance', 'rover'],
    exoplanets: ['exoplanet', 'planet', 'kepler', 'transit', 'habitable zone'],
    spaceMedicine: ['astronaut', 'space medicine', 'human', 'radiation', 'bone loss', 'muscle'],
    planetary: ['planet', 'solar system', 'jupiter', 'saturn', 'venus', 'mercury'],
    technology: ['instrument', 'telescope', 'satellite', 'mission', 'spacecraft']
  };

  const lowerQuery = query.toLowerCase();
  const scores = {};

  Object.entries(categories).forEach(([category, keywords]) => {
    scores[category] = keywords.reduce((score, keyword) => {
      return score + (lowerQuery.includes(keyword) ? 1 : 0);
    }, 0);
  });

  // Return the category with the highest score, or 'general' if none match
  const topCategory = Object.entries(scores).reduce((a, b) => 
    scores[a[0]] > scores[b[0]] ? a : b
  );

  return topCategory[1] > 0 ? topCategory[0] : 'general';
}

// Format research results for display
export function formatResearchResults(results) {
  return results.map(result => ({
    id: result.id,
    title: result.metadata?.title || 'NASA Research Paper',
    abstract: result.metadata?.abstract || result.metadata?.content || 'No abstract available',
    score: Math.round((result.score || 0) * 1000) / 1000,
    authors: result.metadata?.authors || [],
    year: result.metadata?.year || 'Unknown',
    journal: result.metadata?.journal || result.metadata?.source || 'NASA Research',
    topics: result.metadata?.topics || []
  }));
}