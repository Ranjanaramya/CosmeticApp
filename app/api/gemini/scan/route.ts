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

export async function POST(req: NextRequest) {
  try {
    const { image, mimeType } = await req.json();
    if (!image) {
      return NextResponse.json({ error: 'Image data required' }, { status: 400 });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          inlineData: {
            mimeType: mimeType || 'image/jpeg',
            data: image,
          },
        },
        {
          text: `You are an expert aesthetic dermatologist and cosmetic chemist for Skinora. Analyze this facial skin image and return valid JSON (no markdown fences, just pure JSON object) with these exact keys:
{
  "skinType": "Combination / Balanced / Dry / Oily",
  "hydrationScore": 85,
  "textureScore": 90,
  "glowScore": 88,
  "primaryConcerns": ["Mild dehydration", "T-zone shine"],
  "summary": "Your skin shows strong natural barrier health with balanced moisture. We recommend antioxidant serums and lightweight hydration.",
  "recommendedProductIds": ["prod-01", "prod-03"]
}`,
        },
      ],
    });

    let rawText = response.text || '';
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    const analysis = JSON.parse(rawText);

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Skin Scan API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Skin scan analysis failed' },
      { status: 500 }
    );
  }
}
