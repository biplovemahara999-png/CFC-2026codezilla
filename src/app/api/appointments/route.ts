import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/app/lib/firebase-admin';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, doctorId, date, time } = body;

    if (!patientId || !doctorId || !date || !time) {
      return NextResponse.json(
        { error: 'Missing required appointment fields.' },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      return NextResponse.json({ error: 'Date must be YYYY-MM-DD and time must be HH:MM.' }, { status: 400 });
    }

    const reference = await getAdminDb().collection('appointments').add({
      patientId,
      doctorId,
      date,
      time,
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ message: 'Appointment request received', status: 'pending', bookingId: reference.id }, { status: 201 });
  } catch (error) {
    console.error('Appointment persistence failed:', error);
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json(
      { error: message },
      { status: message.includes('credentials') ? 503 : 500 }
    );
  }
}
