import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/app/lib/firebase-admin';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, medicalLicenseNumber, specialization, yearsOfExperience, documentUrl } = body;

    // Validation
    if (!fullName || !email || !medicalLicenseNumber || !specialization) {
      return NextResponse.json(
        { error: 'Missing required fields: Full Name, Email, License Number, and Specialization are required.' },
        { status: 400 }
      );
    }

    // Build Record
    const verificationRecord = {
      fullName,
      email,
      medicalLicenseNumber,
      specialization,
      yearsOfExperience: Number(yearsOfExperience) || 0,
      documentUrl: documentUrl || null,
      status: 'pending', // Options: pending | approved | rejected
      submittedAt: new Date().toISOString(),
      createdAt: FieldValue.serverTimestamp(),
    };

    // Save to Firestore "doctor_verifications" collection
    const docRef = await getAdminDb().collection('doctor_verifications').add(verificationRecord);

    console.log('Saved doctor verification record to Firestore ID:', docRef.id);

    return NextResponse.json(
      {
        message: 'Doctor verification request submitted successfully!',
        id: docRef.id,
        data: verificationRecord,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Doctor verification submission error:', error);
    const message = error instanceof Error ? error.message : 'Failed to process verification request. Please try again.';
    return NextResponse.json(
      { error: message },
      { status: message.includes('credentials') ? 503 : 500 }
    );
  }
}
