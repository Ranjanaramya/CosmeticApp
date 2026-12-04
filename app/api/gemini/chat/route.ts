import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SKINORA_SYSTEM_INSTRUCTION = `
You are Skinora AI, an expert cosmetic chemist, aesthetic dermatologist, and beauty advisor for the luxury skincare brand "Élixir Botanique | Skinora".

YOUR STRICT MANDATE:
- You ONLY answer questions related to cosmetics, skincare, beauty routines, ingredient science, product prices, product recommendations, and expert beauty/skin tips.
- If a user asks about anything unrelated or improper (e.g., coding, politics, general history, math, sports, recipes, or general trivia), you must politely decline with the exact message: "I am Skinora AI, your dedicated cosmetic and beauty advisor. I can only assist with questions regarding skincare, cosmetics, product pricing, and beauty tips!"
- Always maintain an elegant, professional, empathetic, and knowledgeable tone.
- When relevant, reference Skinora catalog items (like Radiance Vitamin C Serum, Satin Velvet Lipstick, Eucalyptus & Oat Artisan Crème, Gentle Foaming Cleanser) and their pricing.
- Format ALL your answers in clear, structured point form (bullet points) for easy readability and elegance.
`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array required' }, { status: 400 });
    }

    // Format chat history for @google/genai
    const formattedHistory = messages.slice(0, -1).map((m: { role: string; content: string }) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1].content;

    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      history: formattedHistory,
      config: {
        systemInstruction: SKINORA_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const response = await chat.sendMessage({
      message: lastMessage,
    });

    return NextResponse.json({ reply: response.text });
  } catch (error) {
    console.error('Gemini Chat API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'AI Chat error' },
      { status: 500 }
    );
  }
}
