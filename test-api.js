// Simple test script to verify API functionality
const testChat = async () => {
  try {
    console.log('Testing chat API...');
    
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Hello, can you tell me about NASA research?'
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Chat API working!');
      console.log('Response:', data.message.substring(0, 100) + '...');
    } else {
      console.log('❌ Chat API error:', data.error);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
};

const testSuggestions = async () => {
  try {
    console.log('Testing suggestions API...');
    
    const response = await fetch('http://localhost:3000/api/suggestions?topic=astrobiology');
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Suggestions API working!');
      console.log('Suggestions:', data.suggestions);
    } else {
      console.log('❌ Suggestions API error:', data.error);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
  }
};

// Run tests
testChat();
testSuggestions();