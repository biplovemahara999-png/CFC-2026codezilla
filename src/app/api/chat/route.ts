import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message, language } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI assistant is not configured. Add GROQ_API_KEY to .env.local.' },
        { status: 500 }
      );
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are SahayogCare AI, a helpful medical and rehabilitation assistant. Answer concisely (maximum 3 short sentences) so text-to-speech can read it easily. Answer in ${language || 'English'}.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 150
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Groq API Error:', data);
      return NextResponse.json(
        { error: data.error?.message || 'AI service returned an error.' },
        { status: response.status }
      );
    }

    const replyText =
      data.choices?.[0]?.message?.content ||
      'I am having trouble processing that right now. Please try again.';

    return NextResponse.json({ reply: replyText });
  } catch (error) {
    console.error('AI Chat Route Internal Error:', error);
    return NextResponse.json({ error: 'The AI assistant is temporarily unavailable. Please try again.' }, { status: 500 });
  }
}