// src/app/api/auth/session/route.ts
import { NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getApps } from 'firebase-admin/app';
import { getAdminDb } from '@/app/lib/firebase-admin';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    getAdminDb();
    const decodedToken = await getAuth(getApps()[0]).verifyIdToken(token);
    return NextResponse.json({
      authenticated: true,
      uid: decodedToken.uid,
      role: typeof decodedToken.role === 'string' ? decodedToken.role : 'patient',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Session verification failed:', error);
    const message = error instanceof Error ? error.message : 'Invalid token';
    return NextResponse.json({ authenticated: false, error: message }, { status: message.includes('credentials') ? 503 : 401 });
  }
}
