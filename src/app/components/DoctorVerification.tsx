'use client';

import { useState } from 'react';
import { CheckCircle2, AlertCircle, FileText, Loader2, ShieldCheck } from 'lucide-react';

export default function DoctorVerification() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    medicalLicenseNumber: '',
    specialization: '',
    yearsOfExperience: '',
    documentUrl: '',
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/doctor/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Submission failed.');
      }

      setStatus({
        type: 'success',
        message: 'Verification request submitted! Our team will review your credentials shortly.',
      });

      // Clear Form
      setFormData({
        fullName: '',
        email: '',
        medicalLicenseNumber: '',
        specialization: '',
        yearsOfExperience: '',
        documentUrl: '',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Something went wrong.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
        <ShieldCheck className="text-teal-400" size={32} />
        <div>
          <h2 className="text-lg font-bold">Doctor Verification</h2>
          <p className="text-xs text-slate-400">Submit your credentials to offer consultations on SahayogCare</p>
        </div>
      </div>

      {status && (
        <div
          className={`mb-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
            status.type === 'success'
              ? 'bg-teal-950 border border-teal-800 text-teal-200'
              : 'bg-red-950 border border-red-800 text-red-200'
          }`}
        >
          {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block mb-1 font-semibold text-slate-300">Full Name (Dr.)</label>
          <input
            type="text"
            name="fullName"
            required
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Dr. John Doe"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-semibold text-slate-300">Email Address</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="doctor@hospital.org"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold text-slate-300">Medical License No.</label>
            <input
              type="text"
              name="medicalLicenseNumber"
              required
              value={formData.medicalLicenseNumber}
              onChange={handleChange}
              placeholder="NMC-12345"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-semibold text-slate-300">Specialization</label>
            <select
              name="specialization"
              required
              value={formData.specialization}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-teal-500 text-slate-200"
            >
              <option value="">Select Specialization</option>
              <option value="Physiotherapy">Physiotherapy / Rehab</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Neurology">Neurology</option>
              <option value="Cardiology">Cardiology</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-semibold text-slate-300">Years of Experience</label>
            <input
              type="number"
              name="yearsOfExperience"
              min="0"
              value={formData.yearsOfExperience}
              onChange={handleChange}
              placeholder="e.g. 5"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-semibold text-slate-300">Credential Document URL (PDF/Image)</label>
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-slate-400 shrink-0" />
            <input
              type="url"
              name="documentUrl"
              value={formData.documentUrl}
              onChange={handleChange}
              placeholder="https://drive.google.com/... or document link"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2 mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Submitting Credentials...
            </>
          ) : (
            'Submit for Verification'
          )}
        </button>
      </form>
    </div>
  );
}