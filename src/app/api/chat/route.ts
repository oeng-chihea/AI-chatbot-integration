import { NextResponse } from 'next/server';

// Type definitions
interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
}

// API endpoints
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Demo responses when no API key is set
function getDemoResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return "Hello! 👋 I'm your AI assistant. I'm currently running in demo mode. To get real AI responses, please set up your free API key (Gemini or Groq recommended) in the .env.local file. How can I help you today?";
  }
  
  if (lowerMessage.includes('how are you')) {
    return "I'm doing great, thank you for asking! 😊 I'm here to help you with anything you need. Remember to set up your API key to unlock my full potential!";
  }
  
  if (lowerMessage.includes('help')) {
    return "I'd love to help! Here's how to set me up:\n\n1. 🔑 Get a FREE API key from:\n   • Google Gemini: aistudio.google.com/app/apikey\n   • Groq: console.groq.com/keys\n\n2. 📝 Create a .env.local file and add your key\n\n3. 🔄 Restart the development server\n\nOnce set up, I can answer any questions, help with coding, writing, and much more!";
  }
  
  if (lowerMessage.includes('api') || lowerMessage.includes('key') || lowerMessage.includes('setup')) {
    return "To set up the API:\n\n**Option 1: Google Gemini (FREE)**\n1. Visit: aistudio.google.com/app/apikey\n2. Sign in with Google\n3. Click 'Create API Key'\n\n**Option 2: Groq (FREE & Fast)**\n1. Visit: console.groq.com/keys\n2. Create an account\n3. Generate a new key\n\nThen add it to your .env.local file!";
  }
  
  return `Thanks for your message! 🤖\n\nI'm currently in **demo mode**. To get intelligent AI responses, please configure your free API key:\n\n• **Gemini** (FREE): aistudio.google.com/app/apikey\n• **Groq** (FREE): console.groq.com/keys\n\nYour message was: "${userMessage.substring(0, 50)}${userMessage.length > 50 ? '...' : ''}"`;
}

// Gemini API handler
async function callGemini(messages: ChatMessage[], apiKey: string) {
  const contents = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      },
      systemInstruction: {
        parts: [{ 
          text: 'You are a helpful, friendly AI assistant. Provide clear, concise, and helpful responses. Use a conversational tone while remaining informative. Use emojis occasionally to be more engaging.' 
        }]
      }
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${error}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
}

// Groq API handler
async function callGroq(messages: ChatMessage[], apiKey: string) {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful, friendly AI assistant. Provide clear, concise, and helpful responses. Use a conversational tone while remaining informative. Use emojis occasionally to be more engaging.',
        },
        ...messages,
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Groq API error: ${error}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
}

// OpenAI API handler
async function callOpenAI(messages: ChatMessage[], apiKey: string) {
  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful, friendly AI assistant. Provide clear, concise, and helpful responses. Use a conversational tone while remaining informative.',
        },
        ...messages,
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${error}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
}

export async function POST(request: Request) {
  try {
    const body: ChatRequest = await request.json();
    const { messages } = body;

    // Get API keys
    const geminiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    const hasGeminiKey = geminiKey && geminiKey !== 'your_gemini_api_key_here';
    const hasGroqKey = groqKey && groqKey !== 'your_groq_api_key_here';
    const hasOpenAIKey = openaiKey && openaiKey !== 'your_openai_api_key_here';

    let responseMessage: string;

    // Try Gemini first, auto-fallback to Groq if quota exceeded
    if (hasGeminiKey) {
      try {
        responseMessage = await callGemini(messages, geminiKey);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '';
        // Check if it's a quota/rate limit error - fallback to Groq
        if (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('rate')) {
          console.log('⚠️ Gemini quota exceeded, switching to Groq...');
          if (hasGroqKey) {
            try {
              responseMessage = await callGroq(messages, groqKey);
            } catch (groqError) {
              // If Groq also fails, try OpenAI
              if (hasOpenAIKey) {
                responseMessage = await callOpenAI(messages, openaiKey);
              } else {
                throw groqError;
              }
            }
          } else if (hasOpenAIKey) {
            responseMessage = await callOpenAI(messages, openaiKey);
          } else {
            responseMessage = "⚠️ Gemini quota exceeded and no backup API configured. Please wait a moment or add a Groq API key for automatic fallback.";
          }
        } else {
          throw error;
        }
      }
    } 
    // If no Gemini key, try Groq
    else if (hasGroqKey) {
      responseMessage = await callGroq(messages, groqKey);
    } 
    // If no Groq key, try OpenAI
    else if (hasOpenAIKey) {
      responseMessage = await callOpenAI(messages, openaiKey);
    } 
    // No API key configured - use demo mode
    else {
      responseMessage = getDemoResponse(messages[messages.length - 1]?.content || '');
    }

    return NextResponse.json({ message: responseMessage });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { 
        message: "I'm sorry, I encountered an error. Please check your API key and try again. Error: " + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}
