'use client';

import React, { useState } from 'react';
import { CheckCircle, Loader2, Stethoscope } from 'lucide-react';

const doctors = [
  { id: 'doc-1', name: 'Dr. Sharma', specialty: 'Physical Rehabilitation', available: true },
  { id: 'doc-2', name: 'Dr. Adhikari', specialty: 'Orthopedics & Joints', available: true },
  { id: 'doc-3', name: 'Dr. Thapa', specialty: 'General Physician', available: false },
];

export default function DoctorBooking() {
  const [doctorId, setDoctorId] = useState('doc-1');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBookingSuccess(null);
    setError(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      setError('Enter a date as YYYY-MM-DD and a time as HH:MM (24-hour time).');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 'patient-demo-123',
          doctorId,
          date,
          time,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setBookingSuccess(`Booking confirmed! Reference ID: ${result.bookingId}`);
        setDate('');
        setTime('');
      } else {
        setError(result.error || 'Failed to book appointment');
      }
    } catch {
      setError('Network error submitting appointment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Verified specialists</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-1">Book a Doctor Consultation</h3>
        <p className="text-sm text-slate-500 mt-1">Choose an available doctor, then enter the appointment date and time.</p>
      </div>

      {bookingSuccess && (
        <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="text-emerald-600 shrink-0" size={18} />
          <span>{bookingSuccess}</span>
        </div>
      )}

      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</p>}

      <form onSubmit={handleBooking} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Select Specialist</label>
          <div className="grid gap-3 sm:grid-cols-3">
            {doctors.map((doctor) => (
              <button key={doctor.id} type="button" disabled={!doctor.available} onClick={() => setDoctorId(doctor.id)} className={`rounded-xl border p-3 text-left transition-all ${doctorId === doctor.id ? 'border-teal-500 bg-teal-50 ring-2 ring-teal-100' : 'border-slate-200 bg-white hover:border-teal-300'} ${!doctor.available ? 'cursor-not-allowed opacity-55' : ''}`}>
                <div className="flex items-center justify-between gap-2"><Stethoscope size={16} className="text-teal-600" /><span className={`h-2 w-2 rounded-full ${doctor.available ? 'bg-emerald-500' : 'bg-slate-400'}`} /></div>
                <p className="mt-2 text-sm font-bold text-slate-800">{doctor.name}</p><p className="mt-0.5 text-xs text-slate-500">{doctor.specialty}</p><p className={`mt-2 text-[11px] font-bold ${doctor.available ? 'text-emerald-700' : 'text-slate-500'}`}>{doctor.available ? 'Available today' : 'Currently unavailable'}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="YYYY-MM-DD"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Time Slot</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="HH:MM"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
        <p className="-mt-2 text-[11px] text-slate-500">Type directly: date as YYYY-MM-DD and time as HH:MM (24-hour).</p>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}
