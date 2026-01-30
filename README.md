# AI Chatbot Integration

A modern AI chatbot built with Next.js, featuring a clean interface with smooth animations.

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Your AI API Key

Create a `.env.local` file in the root directory:

```env
OPENAI_API_KEY=your_api_key_here
```

### 3. Get Your API Key

You can get an AI API key from one of these providers:

#### OpenAI (Recommended)
1. Go to [https://platform.openai.com/signup](https://platform.openai.com/signup)
2. Create an account or sign in
3. Navigate to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
4. Click "Create new secret key"
5. Copy the key and add it to your `.env.local` file

#### Alternative AI Providers:
- **Anthropic Claude**: [https://console.anthropic.com/](https://console.anthropic.com/)
- **Google Gemini**: [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
- **Cohere**: [https://dashboard.cohere.com/api-keys](https://dashboard.cohere.com/api-keys)

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- 🎨 Clean, modern UI design
- ✨ Smooth animations with Framer Motion
- 💬 Real-time chat interface
- 🌙 Dark mode support
- 📱 Fully responsive design
- ⚡ Fast and optimized

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide Icons

## Project Structure

```
src/
├── app/
│   ├── api/chat/route.ts    # AI API endpoint
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main page
├── components/
│   ├── ChatBox.tsx          # Main chat component
│   ├── ChatMessage.tsx      # Message component
│   ├── ChatInput.tsx        # Input component
│   └── TypingIndicator.tsx  # Typing animation
└── types/
    └── chat.ts              # TypeScript types
```
