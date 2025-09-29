// Alternative AI Services for text enhancement
// Multiple options to avoid rate limits and costs

// 1. Groq API (Fast and often free)
export const groqEnhance = async (text, context) => {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
  
  if (!GROQ_API_KEY) {
    throw new Error('Groq API key not found');
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant', // Updated model name
        messages: [
          {
            role: 'system',
            content: `You are a professional Hinglish translator. Convert Hindi-English mix text to proper professional English.

Examples:
- Input: aaj bahut thak gya hu isliye kaam ni kiya
  Output: Today I am very tired, therefore could not work
- Input: bug fix kiya successfully  
  Output: Successfully fixed the bug
- Input: meeting attend karna hai tomorrow
  Output: Need to attend meeting tomorrow
- Input: testing pending hai
  Output: Testing is pending

Important: Respond with ONLY the English translation. Do NOT use quotation marks. Do NOT add extra formatting. ${context}`
          },
          {
            role: 'user',
            content: text
          }
        ],
        max_tokens: 50,
        temperature: 0.2
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    let result = data.choices[0]?.message?.content?.trim() || text;
    
    // Remove unwanted quotation marks from the response
    result = result.replace(/^["']|["']$/g, '');
    
    return result;
  } catch (error) {
    throw error;
  }
};

// Note: Claude API removed due to CORS restrictions in browser environments

// Removed other AI models - keeping only Groq

// Local enhancement removed - using AI APIs only

// Main enhancement function with AI APIs only
export const enhanceWithAlternatives = async (text, fieldType = 'general') => {
  if (!text || text.trim().length < 3) return text;
  
  const context = `This is a ${fieldType} field in a daily work report.`;
  
  // Only using Groq API
  const apiMethods = [
    { name: 'Groq', method: groqEnhance, key: 'VITE_GROQ_API_KEY' }
  ];
  
  // Try each API that has a key configured
  for (const api of apiMethods) {
    if (import.meta.env[api.key]) {
      try {
        const result = await api.method(text, context);
        return result;
      } catch (error) {
        continue;
      }
    }
  }
  
  // If all APIs fail, return original text
  return text;
};
