import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/app/lib/firebase-admin';

export const runtime = 'nodejs';

type CareAction = 'task' | 'reminder' | 'feedback';

export async function POST(request: Request, context: RouteContext<'/api/patients/[patientId]/care-plan'>) {
  try {
    const { patientId } = await context.params;
    const body = await request.json() as { action?: CareAction; data?: Record<string, unknown> };
    if (!body.action || !body.data || !['task', 'reminder', 'feedback'].includes(body.action)) {
      return NextResponse.json({ error: 'A valid care-plan action and data are required.' }, { status: 400 });
    }

    const collectionName = body.action === 'feedback' ? 'task_feedback' : `${body.action}s`;
    const reference = await getAdminDb().collection('patients').doc(patientId).collection(collectionName).add({
      ...body.data,
      patientId,
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ id: reference.id }, { status: 201 });
  } catch (error) {
    console.error('Care-plan persistence failed:', error);
    const message = error instanceof Error ? error.message : 'Could not save care-plan data.';
    return NextResponse.json({ error: message }, { status: message.includes('credentials') ? 503 : 500 });
  }
}
