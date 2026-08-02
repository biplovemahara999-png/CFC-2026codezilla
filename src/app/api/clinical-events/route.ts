import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/app/lib/firebase-admin';

export const runtime = 'nodejs';

type ClinicalEventType = 'symptom_analysis' | 'rehab_session';

export async function POST(request: Request) {
  try {
    const body = await request.json() as { patientId?: string; type?: ClinicalEventType; payload?: Record<string, unknown> };
    if (!body.patientId || !body.type || !body.payload || !['symptom_analysis', 'rehab_session'].includes(body.type)) {
      return NextResponse.json({ error: 'patientId, type, and payload are required.' }, { status: 400 });
    }

    const reference = await getAdminDb().collection('clinical_events').add({
      patientId: body.patientId,
      type: body.type,
      payload: body.payload,
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ id: reference.id }, { status: 201 });
  } catch (error) {
    console.error('Clinical event persistence failed:', error);
    const message = error instanceof Error ? error.message : 'Could not save clinical event.';
    return NextResponse.json({ error: message }, { status: message.includes('credentials') ? 503 : 500 });
  }
}
