// Demo script to test NASA RAG Chatbot functionality
// Run this after setting up your API keys in .env.local

const testQueries = [
  "How do microorganisms survive in space?",
  "What makes Mars potentially habitable?", 
  "How do scientists search for signs of life on exoplanets?",
  "What are the biological challenges of long-term space travel?",
  "Tell me about astrobiology research at NASA"
];

async function testChatAPI() {
  console.log("🚀 Testing NASA Research Chat API...\n");
  
  for (const query of testQueries) {
    console.log(`\n📝 Query: ${query}`);
    
    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Response received (${data.sources?.length || 0} sources)`);
        console.log(`💬 Preview: ${data.message.substring(0, 150)}...`);
      } else {
        console.log(`❌ Error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.log(`❌ Network Error: ${error.message}`);
    }
  }
}

async function testSuggestionsAPI() {
  console.log("\n🔍 Testing Suggestions API...\n");
  
  const topics = ['astrobiology', 'mars', 'exoplanets', 'space-medicine'];
  
  for (const topic of topics) {
    try {
      const response = await fetch(`http://localhost:3000/api/suggestions?topic=${topic}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${topic}: ${data.suggestions?.length || 0} suggestions`);
      } else {
        console.log(`❌ ${topic}: Error ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ ${topic}: ${error.message}`);
    }
  }
}

// Usage instructions
console.log(`
🌟 NASA RAG Chatbot Setup Complete!

📋 Next Steps:
1. Update your .env.local file with actual API keys:
   - PINECONE_API_KEY=your_key_here
   - PINECONE_INDEX_NAME=your_index_name
   - GOOGLE_API_KEY=your_gemini_key

2. Ensure your Pinecone index contains NASA research data

3. Visit http://localhost:3000 to start chatting!

🧪 To test APIs programmatically:
   node test-demo.js

🎯 Features to explore:
   - Ask questions about NASA research
   - Use suggestion tabs for topic exploration  
   - View source citations in responses
   - Try different research categories

📚 Example questions:
   ${testQueries.map(q => `   • ${q}`).join('\n')}
`);

// Uncomment to run tests automatically
// testChatAPI().then(() => testSuggestionsAPI());

export { testChatAPI, testSuggestionsAPI };