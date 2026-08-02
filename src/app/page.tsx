'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Heart,
  Video,
  Calendar,
  FileText,
  CheckCircle,
  RefreshCw,
  Sparkles,
  Trash2,
  UserCheck,
  Stethoscope,
  Lock,
  Mail,
  Phone,
  LogOut,
  ShieldCheck,
  Building,
  Plus,
  Upload,
  Clock,
  Pill,
  User,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';

// Adjust path aliases to match your project structure if needed
import VoiceAssistant from './components/VoiceAssistant';
import RehabTracker from './components/RehabTracker';
import Telehealth from './components/Telehealth';
import DoctorBooking from './components/DoctorBooking';
import { useFeedback } from './components/FeedbackUI';

/* ═══════════════════════════════════════════════════════════════
   CUSTOM MODERN BRAND LOGO (SVG)
   ═══════════════════════════════════════════════════════════════ */
function SahayogLogo({ className = 'h-10' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 200 200"
        className="h-full w-auto aspect-square drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="50%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* Outer Circular Protection Ring */}
        <circle
          cx="100"
          cy="100"
          r="90"
          stroke="url(#brandGrad)"
          strokeWidth="6"
          strokeDasharray="8 6"
          className="opacity-40"
        />

        {/* Dynamic Supporting Care Hands */}
        <path
          d="M 35 125 C 35 165, 75 175, 100 175 C 125 175, 165 165, 165 125 C 145 150, 120 155, 100 155 C 80 155, 55 150, 35 125 Z"
          fill="url(#brandGrad)"
        />

        {/* Central Heart Outline */}
        <path
          d="M 100 135 C 70 110, 45 85, 45 62 C 45 42, 60 30, 78 30 C 89 30, 96 36, 100 42 C 104 36, 111 30, 122 30 C 140 30, 155 42, 155 62 C 155 85, 130 110, 100 135 Z"
          fill="url(#heartGrad)"
        />

        {/* Pulse Heartbeat & Medical Cross Union */}
        <path
          d="M 65 65 L 82 65 L 88 52 L 96 80 L 104 58 L 110 65 L 135 65"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="100" cy="100" r="14" fill="#ffffff" />
        <path
          d="M 100 92 V 108 M 92 100 H 108"
          stroke="#0d9488"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col justify-center">
        <div className="flex items-center text-2xl font-black tracking-tight leading-none">
          <span className="text-slate-800">sahayog</span>
          <span className="text-teal-600">care</span>
        </div>
        <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase mt-0.5">
          Care • Support • Together
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN CONTAINER WITH AUTH GUARD
   ═══════════════════════════════════════════════════════════════ */
export default function Home() {
  const router = useRouter();
  const [lang, setLang] = useState<'en' | 'ne'>('en');
  const [userRole, setUserRole] = useState<'patient' | 'doctor' | null>(null);
  const [userInfo, setUserInfo] = useState<{ name: string; identifier: string } | null>(null);

  // If user is not logged in, display the landing & login/register screen
  if (!userRole) {
    return (
      <AuthScreen
        lang={lang}
        setLang={setLang}
        onLogin={(role, name, identifier) => {
          if (role === 'doctor') {
            router.push('/doctor');
            return;
          }
          setUserRole(role);
          setUserInfo({ name, identifier });
        }}
      />
    );
  }

  // Once authenticated, load the full medical dashboard
  return (
    <Dashboard
      lang={lang}
      setLang={setLang}
      userRole={userRole}
      userInfo={userInfo}
      onLogout={() => {
        setUserRole(null);
        setUserInfo(null);
      }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════
   AUTHENTICATION & REGISTRATION SCREEN
   ═══════════════════════════════════════════════════════════════ */
function AuthScreen({
  lang,
  setLang,
  onLogin,
}: {
  lang: 'en' | 'ne';
  setLang: (l: 'en' | 'ne') => void;
  onLogin: (role: 'patient' | 'doctor', name: string, identifier: string) => void;
}) {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<'patient' | 'doctor'>('patient');

  // Registration Modal State
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Form Fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration specific fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [medicalId, setMedicalId] = useState(''); // NMC No for doctors or Citizen ID for patients

  const [errorMsg, setErrorMsg] = useState('');
  const { showToast } = useFeedback();

  // Reset errors when switching modes
  const handleModeChange = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setErrorMsg('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg(
        lang === 'en'
          ? 'Please enter your email or phone number.'
          : 'कृपया इमेल वा फोन नम्बर राख्नुहोस्।'
      );
      return;
    }
    if (!password) {
      setErrorMsg(
        lang === 'en'
          ? 'Password is required to sign in.'
          : 'लगइन गर्न पासवर्ड अनिवार्य छ।'
      );
      return;
    }

    setErrorMsg('');
    showToast(
      lang === 'en'
        ? `Logged in as ${selectedRole.toUpperCase()}`
        : `${selectedRole === 'patient' ? 'बिरामी' : 'डाक्टर'} लगइन सफल भयो`,
      'success'
    );
    onLogin(selectedRole, identifier.split('@')[0], identifier);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName.trim()) {
      setErrorMsg(lang === 'en' ? 'Full name is required.' : 'पुरा नाम अनिवार्य छ।');
      return;
    }
    if (!identifier.trim()) {
      setErrorMsg(lang === 'en' ? 'Email address is required.' : 'इमेल ठेगाना अनिवार्य छ।');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg(
        lang === 'en'
          ? 'Password must be at least 6 characters long.'
          : 'पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।'
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(
        lang === 'en'
          ? 'Passwords do not match.'
          : 'पासवर्डहरू मिलेनन्।'
      );
      return;
    }

    setErrorMsg('');
    showToast(
      lang === 'en'
        ? 'Account created successfully! Logging you in...'
        : 'खाता सफलतापूर्वक सिर्जना गरियो! लगइन हुँदैछ...',
      'success'
    );

    setShowRegisterModal(false);
    if (selectedRole === 'doctor') {
      router.push('/doctor/verify');
      return;
    }
    onLogin(selectedRole, fullName, identifier);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans text-slate-800">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center shadow-sm">
        <SahayogLogo className="h-9" />
        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5 text-teal-600" />
          {lang === 'en' ? 'नेपाली' : 'English'}
        </button>
      </header>

      {/* Main Split Interface */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left Side: Brand Value Proposition */}
        <div className="space-y-6 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-200 text-teal-800 rounded-full text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            {lang === 'en'
              ? 'HIPAA Compliant & AI-Powered Healthcare'
              : 'सुरक्षित र एआई-संचालित स्वास्थ्य सेवा'}
          </div>

          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            {lang === 'en' ? (
              <>
                Care, Support, & Recovery.{' '}
                <span className="text-teal-600">Together.</span>
              </>
            ) : (
              <>
                सेवा, सहयोग र पुनर्स्थापना।{' '}
                <span className="text-teal-600">एकसाथ।</span>
              </>
            )}
          </h1>

          <p className="text-slate-600 text-base md:text-lg max-w-lg leading-relaxed">
            {lang === 'en'
              ? 'Connect with certified doctors, track physical rehabilitation with real-time AI pose detection, and manage medical records seamlessly.'
              : 'प्रमाणित डाक्टरहरूसँग जोडिनुहोस्, एआई मार्फत शारीरिक पुनर्स्थापना ट्र्याक गर्नुहोस् र आफ्ना स्वास्थ्य रेकर्डहरू सजिलै व्यवस्थापन गर्नुहोस्।'}
          </p>

          <div className="pt-2 flex flex-wrap gap-4 justify-center md:justify-start text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              {lang === 'en' ? 'Instant AI Symptom Check' : 'तुरुन्त एआई लक्षण जाँच'}
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              {lang === 'en' ? 'Smart Therapy Tracking' : 'स्मार्ट थेरापी ट्र्याकिङ'}
            </span>
          </div>
        </div>

        {/* Right Side: Login & Inline Register Card */}
        <div className="w-full max-w-md mx-auto">
          {/* Role Selection Toggle Tabs */}
          <div className="bg-slate-200 p-1 rounded-t-2xl flex gap-1">
            <button
              type="button"
              onClick={() => setSelectedRole('patient')}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                selectedRole === 'patient'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck size={16} />
              {lang === 'en' ? 'Patient Portal' : 'बिरामी पोर्टल'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('doctor')}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                selectedRole === 'doctor'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope size={16} />
              {lang === 'en' ? 'Doctor / Provider' : 'डाक्टर पोर्टल'}
            </button>
          </div>

          <div className="bg-white p-8 rounded-b-2xl border border-slate-200 shadow-xl space-y-5">
            {/* Login / Sign Up Tabs inside Card */}
            <div className="flex border-b border-slate-200 pb-3 justify-around text-sm font-bold">
              <button
                type="button"
                onClick={() => handleModeChange('login')}
                className={`pb-1 transition-all ${
                  authMode === 'login'
                    ? 'text-teal-600 border-b-2 border-teal-600'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {lang === 'en' ? 'Sign In' : 'लगइन गर्नुहोस'}
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('register')}
                className={`pb-1 transition-all ${
                  authMode === 'register'
                    ? 'text-teal-600 border-b-2 border-teal-600'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {lang === 'en' ? 'Register Account' : 'नयाँ खाता खोल्नुहोस'}
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {authMode === 'login' ? (
              /* LOGIN FORM */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Email or Phone Number' : 'इमेल वा फोन नम्बर'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail size={16} />
                    </div>
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={
                        selectedRole === 'patient'
                          ? 'name@example.com or +977 9800000000'
                          : 'doctor@hospital.org or Mobile'
                      }
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none transition-all text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Password' : 'पासवर्ड'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none transition-all text-slate-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-sm"
                >
                  {lang === 'en' ? 'Log In' : 'लगइन गर्नुहोस्'}
                </button>

                <div className="text-center pt-2 border-t border-slate-100">
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      alert(
                        lang === 'en'
                          ? 'Password reset link sent to your phone/email.'
                          : 'पासवर्ड पुनःप्राप्ति लिङ्क पठाइयो।'
                      );
                    }}
                    className="text-xs text-teal-600 hover:underline font-medium"
                  >
                    {lang === 'en' ? 'Forgotten password?' : 'पासवर्ड बिर्सनुभयो?'}
                  </a>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(true)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus size={16} />
                    {lang === 'en'
                      ? `Create New ${selectedRole === 'patient' ? 'Patient' : 'Doctor'} Account`
                      : `नयाँ ${selectedRole === 'patient' ? 'बिरामी' : 'डाक्टर'} खाता खोल्नुहोस्`}
                  </button>
                </div>
              </form>
            ) : (
              /* QUICK REGISTER FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Full Name' : 'पुरा नाम'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User size={16} />
                    </div>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={selectedRole === 'doctor' ? 'Dr. Ramesh Sharma' : 'Aayush Shrestha'}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Email Address' : 'इमेल ठेगाना'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail size={16} />
                    </div>
                    <input
                      type="email"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="user@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Create Password' : 'पासवर्ड हाल्नुहोस्'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Confirm Password' : 'पासवर्ड पुनः हाल्नुहोस्'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md transition-all mt-2"
                >
                  {lang === 'en' ? 'Complete Registration' : 'दर्ता सम्पन्न गर्नुहोस्'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════ DETAILED REGISTRATION MODAL ═══════════════ */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowRegisterModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="text-center mb-6">
              <div className="inline-flex p-3 bg-teal-50 text-teal-600 rounded-2xl mb-2">
                <UserCheck size={28} />
              </div>
              <h3 className="text-2xl font-black text-slate-900">
                {lang === 'en' ? 'Create SahayogCare Account' : 'नयाँ खाता सिर्जना गर्नुहोस्'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {lang === 'en'
                  ? 'Join our medical network for instant AI assistance and consultations.'
                  : 'स्वास्थ्य सेवा र एआई परामर्शको लागि खाता खोल्नुहोस्।'}
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Account Role Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {lang === 'en' ? 'Register As' : 'को रूपमा दर्ता गर्नुहोस्'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('patient')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      selectedRole === 'patient'
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <UserCheck size={16} />
                    {lang === 'en' ? 'Patient' : 'बिरामी'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('doctor')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      selectedRole === 'doctor'
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <Stethoscope size={16} />
                    {lang === 'en' ? 'Healthcare Provider' : 'स्वास्थ्यकर्मी / डाक्टर'}
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {lang === 'en' ? 'Full Name' : 'पुरा नाम'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={selectedRole === 'doctor' ? 'Dr. Sunita Adhikari' : 'Bikram Thapa'}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              {/* Email & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Email Address' : 'इमेल ठेगाना'}
                  </label>
                  <input
                    type="email"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@mail.com"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Mobile Phone' : 'फोन नम्बर'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+977 98XXXXXXXX"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              {/* License or Medical ID */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {selectedRole === 'doctor'
                    ? lang === 'en'
                      ? 'NMC Medical License No.'
                      : 'एनएमसी मेडिकल लाइसेन्स नम्बर'
                    : lang === 'en'
                    ? 'Citizenship / NID Number (Optional)'
                    : 'नागरिकता / परिचयपत्र नम्बर (ऐच्छिक)'}
                </label>
                <input
                  type="text"
                  value={medicalId}
                  onChange={(e) => setMedicalId(e.target.value)}
                  placeholder={selectedRole === 'doctor' ? 'NMC-12345' : '12-01-78-XXXXX'}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>

              {/* Password Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Password' : 'पासवर्ड'}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'en' ? 'Confirm Password' : 'पुनः पासवर्ड'}
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  {lang === 'en' ? 'Create & Launch Dashboard' : 'खाता सिर्जना गरी सुरु गर्नुहोस्'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © 2026 SahayogCare Healthcare Technologies. All rights reserved.
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AUTHENTICATED MEDICAL DASHBOARD
   ═══════════════════════════════════════════════════════════════ */
function Dashboard({
  lang,
  setLang,
  userRole,
  userInfo,
  onLogout,
}: {
  lang: 'en' | 'ne';
  setLang: (l: 'en' | 'ne') => void;
  userRole: 'patient' | 'doctor';
  userInfo: { name: string; identifier: string } | null;
  onLogout: () => void;
}) {
  const [activeTab, setActiveTab] = useState('home');
  const [voiceResult, setVoiceResult] = useState('');
  const [rehabRecommendation, setRehabRecommendation] = useState<string | null>(null);
  const { showToast } = useFeedback();

  const handleVoiceCommand = (text: string) => {
    setVoiceResult(text);
    showToast(`Voice captured: "${text}"`, 'success');
  };

  const tabs = [
    {
      id: 'home',
      label: lang === 'en' ? 'Dashboard' : 'मुख्य बोर्ड',
      icon: <Activity size={18} />,
    },
    {
      id: 'symptoms',
      label: lang === 'en' ? 'Symptom AI' : 'लक्षण एआई',
      icon: <Heart size={18} />,
    },
    {
      id: 'rehab',
      label: lang === 'en' ? 'Rehab AI' : 'पुनर्स्थापना एआई',
      icon: <Activity size={18} />,
    },
    {
      id: 'booking',
      label: lang === 'en' ? 'Book Doctor' : 'डाक्टर बुकिङ',
      icon: <Calendar size={18} />,
    },
    {
      id: 'telehealth',
      label: lang === 'en' ? 'Video Consult' : 'भिडियो परामर्श',
      icon: <Video size={18} />,
    },
    {
      id: 'records',
      label: lang === 'en' ? 'Health Vault' : 'स्वास्थ्य रेकर्ड',
      icon: <FileText size={18} />,
    },
    {
      id: 'meds',
      label: lang === 'en' ? 'Pill Tracker' : 'औषधी ट्र्याकर',
      icon: <CheckCircle size={18} />,
    },
    ...(userRole === 'patient'
      ? [{ id: 'assignments', label: 'My assignments', icon: <FileText size={18} /> }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* ═══════════════ TOP NAVBAR ═══════════════ */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <SahayogLogo className="h-8" />

          <div className="flex items-center gap-3">
            {/* Active User Badge */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700">
              {userRole === 'doctor' ? (
                <Stethoscope size={14} className="text-teal-600" />
              ) : (
                <UserCheck size={14} className="text-emerald-600" />
              )}
              <span>
                {userRole === 'doctor' ? 'Dr.' : ''} {userInfo?.name || 'User'}
              </span>
            </div>

            {/* Emergency Hotline */}
            <a
              href="tel:102"
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <span className="w-2 h-2 bg-white rounded-full animate-ping" />
              {lang === 'en' ? 'EMERGENCY 102' : 'आपतकालीन १०२'}
            </a>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 text-teal-600" />
              {lang === 'en' ? 'नेपाली' : 'English'}
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={onLogout}
              className="p-1.5 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors"
              title="Log Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════ HERO / VOICE ASSISTANT ═══════════════ */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-900 text-white py-6 px-4">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-teal-200">
            <Sparkles size={14} />
            {lang === 'en'
              ? 'Bilingual Health AI Active'
              : 'द्विभाषी एआई स्वास्थ्य सहायक सक्रिय'}
          </div>

          <h2 className="text-xl md:text-2xl font-bold">
            {userRole === 'doctor'
              ? lang === 'en'
                ? `Welcome back Dr. ${userInfo?.name}`
                : `स्वागत छ डाक्टर ${userInfo?.name}`
              : lang === 'en'
              ? `Hello ${userInfo?.name}, how can SahayogCare help today?`
              : `नमस्ते ${userInfo?.name}, आज कसरी मद्दत गर्न सकिन्छ?`}
          </h2>

          <VoiceAssistant
            language={lang === 'ne' ? 'Nepali' : 'English'}
            onCommand={handleVoiceCommand}
          />

          {voiceResult && (
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl text-xs text-teal-100 inline-block border border-white/20">
              Voice query captured: <strong className="text-white">&ldquo;{voiceResult}&rdquo;</strong>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════ MAIN CONTENT ═══════════════ */}
      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all flex items-center gap-3 ${
                activeTab === tab.id
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Dynamic Main Panel */}
        <div className="lg:col-span-3">
          {activeTab === 'home' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-800">
                    {userRole === 'doctor'
                      ? lang === 'en'
                        ? 'Doctor Workspace'
                        : 'डाक्टर कार्यस्थल'
                      : lang === 'en'
                      ? 'Personal Health Dashboard'
                      : 'व्यक्तिगत स्वास्थ्य ड्यासबोर्ड'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {userRole === 'doctor'
                      ? lang === 'en'
                        ? 'Manage consultation queues and review AI physical rehab reports.'
                        : 'परामर्श सूची र एआई पुनस्थापना रिपोर्टहरू हेर्नुहोस्।'
                      : lang === 'en'
                      ? 'Track rehab progress, book visits, and manage prescriptions.'
                      : 'पुनर्स्थापना प्रगति ट्र्याक गर्नुहोस् र डाक्टर बुकिङ गर्नुहोस्।'}
                  </p>
                </div>
                <Building className="h-12 w-12 text-teal-600/20 hidden sm:block" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Feature Card 1 */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="bg-emerald-100 text-emerald-800 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    <Heart className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">
                    {lang === 'en' ? 'AI Symptom Checker' : 'एआई लक्षण जाँच'}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    {lang === 'en'
                      ? 'Analyze symptoms and get preliminary triage guidance.'
                      : 'लक्षणहरू विश्लेषण गरेर प्रारम्भिक सुझाव पाउनुहोस्।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('symptoms')}
                    className="mt-4 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-colors"
                  >
                    {lang === 'en' ? 'Open Checker' : 'जाँच खोल्नुहोस्'}
                  </button>
                </div>

                {/* Feature Card 2 */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="bg-teal-100 text-teal-800 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    <Activity className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">
                    {lang === 'en' ? 'Rehabilitation AI' : 'पुनर्स्थापना एआई'}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    {lang === 'en'
                      ? 'Real-time AI pose tracking for physical therapy.'
                      : 'शारीरिक चिकित्साका लागि एआई पोज ट्र्याकिङ।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rehab')}
                    className="mt-4 w-full py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-bold transition-colors"
                  >
                    {lang === 'en' ? 'Open Rehab' : 'पुनर्स्थापना खोल्नुहोस्'}
                  </button>
                </div>

                {/* Feature Card 3 */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="bg-blue-100 text-blue-800 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    <Calendar className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">
                    {lang === 'en' ? 'Book Doctor' : 'डाक्टर बुकिङ'}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    {lang === 'en'
                      ? 'Schedule appointments with verified specialists.'
                      : 'विशेषज्ञ डाक्टरहरूसँग अपोइन्टमेन्ट बुक गर्नुहोस्।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('booking')}
                    className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-colors"
                  >
                    {lang === 'en' ? 'Book Appointment' : 'अपोइन्टमेन्ट बुक गर्नुहोस्'}
                  </button>
                </div>

                {/* Feature Card 4 */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="bg-violet-100 text-violet-800 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    <Video className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">
                    {lang === 'en' ? 'Video Telehealth' : 'भिडियो परामर्श'}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    {lang === 'en'
                      ? 'Encrypted video sessions for remote consultation.'
                      : 'डाक्टरसँग सुरक्षित भिडियो परामर्श।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('telehealth')}
                    className="mt-4 w-full py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold transition-colors"
                  >
                    {lang === 'en' ? 'Launch Video Room' : 'भिडियो सुरु गर्नुहोस्'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'symptoms' && <SymptomChecker lang={lang} onStartRehab={(exercise) => { setRehabRecommendation(exercise); setActiveTab('rehab'); }} />}
          {activeTab === 'rehab' && <RehabTracker recommendation={rehabRecommendation} />}
          {activeTab === 'booking' && <DoctorBooking />}
          {activeTab === 'telehealth' && <Telehealth />}
          {activeTab === 'records' && <HealthVault lang={lang} />}
          {activeTab === 'meds' && <MedicationTracker lang={lang} />}
        </div>
      </main>

      <footer className="bg-slate-100 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        © 2026 SahayogCare Healthcare Technologies. Built with Next.js, Firebase & AI.
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUBCOMPONENTS
   ═══════════════════════════════════════════════════════════════ */

function SymptomChecker({ lang, onStartRehab }: { lang: 'en' | 'ne'; onStartRehab: (exercise: string) => void }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<any>(null);
  const { startLoading, stopLoading, showToast } = useFeedback();

  const symptomDB = useMemo<Record<string, any>>(
    () => ({
      headache: {
        causes:
          lang === 'en'
            ? ['Tension migraine', 'Dehydration', 'Eye strain']
            : ['तनावजन्य माइग्रेन', 'पानीको कमी', 'आँखाको थकान'],
        tips:
          lang === 'en'
            ? ['Drink water immediately', 'Rest in dark room', 'Cold compress on forehead']
            : ['तुरुन्तै पानी पिउनुहोस्', 'अँध्यारो कोठामा आराम गर्नुहोस्', 'निधारमा चिसो कपडा राख्नुहोस्'],
        exercise:
          lang === 'en' ? 'Neck Stretch & Rotation' : 'घाँटी तन्काउने र घुमाउने अभ्यास',
      },
      backpain: {
        causes:
          lang === 'en'
            ? ['Muscle strain', 'Poor posture', 'Spine stiffness']
            : ['मांसपेशी तनाव', 'गलत आसन', 'मेरुदण्डको जकडन'],
        tips:
          lang === 'en'
            ? ['Avoid heavy lifting', 'Keep back straight', 'Apply warm pack 15 min']
            : ['भारी सामान नउठाउनुहोस्', 'ढाड सिधा राख्नुहोस्', '१५ मिनेट तातो प्याडले सेक्नुहोस्'],
        exercise:
          lang === 'en' ? 'Cat-Cow Stretch & Cobra Pose' : 'क्याट-काउ स्ट्रेच र भुजङ्गासन',
      },
      knee: {
        causes:
          lang === 'en'
            ? ['Joint fluid loss', 'Arthritis', 'Ligament strain']
            : ['घुँडाको फ्लुइड कम', 'बाथ रोग', 'लिगामेन्ट खिइने'],
        tips:
          lang === 'en'
            ? ['Avoid steep climbing', 'Keep knee warm', 'Maintain healthy weight']
            : ['भर्‍याङ चढ्न नगर्नुहोस्', 'घुँडा न्यानो राख्नुहोस्', 'तौल नियन्त्रण गर्नुहोस्'],
        exercise:
          lang === 'en'
            ? 'Straight Leg Raises & Knee Flexion'
            : 'घुँडा सिधा राखेर खुट्टा उठाउने',
      },
    }),
    [lang]
  );

  const analyze = async () => {
    if (!input.trim()) return;
    startLoading(
      lang === 'en'
        ? 'AI is analyzing your symptoms...'
        : 'एआईले तपाईंको लक्षण विश्लेषण गर्दैछ...'
    );

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const lower = input.toLowerCase();
    let key = 'headache';
    if (lower.includes('back') || lower.includes('ढाड')) key = 'backpain';
    else if (lower.includes('knee') || lower.includes('घुँडा')) key = 'knee';

    const analysis = symptomDB[key];
    setResult(analysis);
    void fetch('/api/clinical-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId: 'patient-demo-123', type: 'symptom_analysis', payload: { input, category: key, recommendedExercise: analysis.exercise } }),
    }).catch((error) => console.error('Could not save symptom analysis:', error));
    stopLoading();
    showToast(lang === 'en' ? 'Analysis complete!' : 'विश्लेषण सम्पन्न!', 'success');
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
      <h3 className="text-2xl font-bold flex items-center gap-2 text-teal-700">
        <Heart className="text-teal-600" />
        {lang === 'en' ? 'AI Symptom Analyzer' : 'एआई लक्षण विश्लेषक'}
      </h3>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={
          lang === 'en'
            ? 'Describe symptoms (e.g., severe back pain, headache...)'
            : 'लक्षणहरू लेख्नुहोस् (उदा: मलाई ढाड दुखेको छ...)'
        }
        className="w-full h-28 p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 outline-none resize-none text-slate-800 text-sm"
      />

      <button
        type="button"
        onClick={analyze}
        className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-sm"
      >
        <Sparkles className="h-4 w-4" />
        {lang === 'en' ? 'Analyze Symptoms' : 'लक्षण विश्लेषण गर्नुहोस्'}
      </button>

      {result && (
        <div className="bg-teal-50 p-6 rounded-2xl border border-teal-200 space-y-4 mt-4">
          <h4 className="font-bold text-teal-900 text-lg">
            {lang === 'en' ? 'AI Diagnostic Summary' : 'एआई विश्लेषण नतिजा'}
          </h4>

          <div>
            <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
              {lang === 'en' ? 'Possible Causes' : 'संभावित कारणहरू'}:
            </h5>
            <ul className="list-disc list-inside text-sm text-slate-700 mt-1 space-y-1">
              {result.causes.map((c: string, idx: number) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
              {lang === 'en' ? 'Recommended Care Tips' : 'सिफारिस गरिएका सुझावहरू'}:
            </h5>
            <ul className="list-disc list-inside text-sm text-slate-700 mt-1 space-y-1">
              {result.tips.map((t: string, idx: number) => (
                <li key={idx}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="pt-2 border-t border-teal-200">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
              {lang === 'en' ? 'Suggested Therapy Routine' : 'सिफारिस गरिएको अभ्यास'}:
            </span>
            <p className="text-sm font-semibold text-teal-800 mt-1">{result.exercise}</p>
            <button type="button" onClick={() => onStartRehab(result.exercise)} className="mt-3 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-teal-700">
              {lang === 'en' ? 'Send routine to Rehab AI' : 'पुनर्स्थापना एआईमा पठाउनुहोस्'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function HealthVault({ lang }: { lang: 'en' | 'ne' }) {
  const [records, setRecords] = useState([
    {
      id: '1',
      title: lang === 'en' ? 'Blood Test Report' : 'रक्त परीक्षण रिपोर्ट',
      date: '2026-03-15',
      type: 'Lab Report',
    },
    {
      id: '2',
      title: lang === 'en' ? 'Knee X-Ray Scan' : 'घुँडाको एक्स-रे स्क्यान',
      date: '2026-02-10',
      type: 'Radiology',
    },
  ]);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Lab Report');
  const { showToast } = useFeedback();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newRecord = {
      id: Date.now().toString(),
      title,
      date: new Date().toISOString().split('T')[0],
      type,
    };
    setRecords([newRecord, ...records]);
    setTitle('');
    showToast(
      lang === 'en' ? 'Document saved to Vault' : 'कागजात सुरक्षित राखियो',
      'success'
    );
  };

  const handleDelete = (id: string) => {
    setRecords(records.filter((r) => r.id !== id));
    showToast(lang === 'en' ? 'Document deleted' : 'कागजात हटाइयो', 'info');
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold flex items-center gap-2 text-teal-700">
          <FileText className="text-teal-600" />
          {lang === 'en' ? 'Encrypted Health Vault' : 'सुरक्षित स्वास्थ्य रेकर्ड'}
        </h3>
        <span className="px-3 py-1 bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold rounded-full">
          {records.length} {lang === 'en' ? 'Files' : 'फाइलहरू'}
        </span>
      </div>

      <form onSubmit={handleAdd} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <Upload size={16} className="text-teal-600" />
          {lang === 'en' ? 'Upload New Medical Document' : 'नयाँ कागजात थप्नुहोस्'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'en' ? 'Document Title (e.g. MRI Scan)' : 'शीर्षक (उदा: एमआरआई रिपोर्ट)'}
            className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          >
            <option value="Lab Report">Lab Report</option>
            <option value="Prescription">Prescription</option>
            <option value="Radiology">Radiology</option>
            <option value="Discharge Summary">Discharge Summary</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
        >
          <Plus size={16} />
          {lang === 'en' ? 'Save Document' : 'कागजात सेभ गर्नुहोस्'}
        </button>
      </form>

      <div className="space-y-3">
        {records.map((rec) => (
          <div
            key={rec.id}
            className="flex justify-between items-center p-4 rounded-xl border border-slate-200 hover:border-teal-300 transition-all bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-teal-50 text-teal-700 rounded-lg">
                <FileText size={20} />
              </div>
              <div>
                <h5 className="font-bold text-slate-800 text-sm">{rec.title}</h5>
                <p className="text-xs text-slate-400 mt-0.5">
                  {rec.type} • {rec.date}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(rec.id)}
              className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MedicationTracker({ lang }: { lang: 'en' | 'ne' }) {
  const [meds, setMeds] = useState([
    {
      id: '1',
      name: 'Paracetamol 500mg',
      dosage: '1 tablet after food',
      time: '08:00 AM',
      taken: false,
    },
    {
      id: '2',
      name: 'Vitamin D3',
      dosage: '1 capsule weekly',
      time: '02:00 PM',
      taken: true,
    },
  ]);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('09:00 AM');
  const { showToast } = useFeedback();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setMeds([
      ...meds,
      {
        id: Date.now().toString(),
        name,
        dosage: dosage || 'As directed',
        time,
        taken: false,
      },
    ]);
    setName('');
    setDosage('');
    showToast(
      lang === 'en' ? 'Remind schedule created' : 'औषधी रिमाइन्डर राखियो',
      'success'
    );
  };

  const toggleTaken = (id: string) => {
    setMeds(
      meds.map((m) => {
        if (m.id === id) {
          const updated = !m.taken;
          showToast(
            updated
              ? lang === 'en' ? 'Marked as taken' : 'औषधी खाइयो'
              : lang === 'en' ? 'Marked as pending' : 'बाँकी',
            'info'
          );
          return { ...m, taken: updated };
        }
        return m;
      })
    );
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold flex items-center gap-2 text-teal-700">
          <Pill className="text-teal-600" />
          {lang === 'en' ? 'Daily Pill Schedule' : 'औषधी तालिका ट्र्याकर'}
        </h3>
        <span className="px-3 py-1 bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold rounded-full">
          {meds.filter((m) => m.taken).length}/{meds.length} {lang === 'en' ? 'Taken' : 'खाइयो'}
        </span>
      </div>

      <form onSubmit={handleAdd} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <Plus size={16} className="text-teal-600" />
          {lang === 'en' ? 'Add New Medication Schedule' : 'नयाँ औषधी थप्नुहोस्'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'en' ? 'Medicine Name' : 'औषधीको नाम'}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          />
          <input
            type="text"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            placeholder={lang === 'en' ? 'Dosage (e.g. 1 tab)' : 'मात्रा (उदा: १ ट्याब्लेट)'}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          />
          <input
            type="text"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="08:00 AM"
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs transition-colors"
        >
          {lang === 'en' ? 'Set Pill Reminder' : 'रिमाइन्डर सेट गर्नुहोस्'}
        </button>
      </form>

      <div className="space-y-3">
        {meds.map((med) => (
          <div
            key={med.id}
            onClick={() => toggleTaken(med.id)}
            className={`cursor-pointer flex justify-between items-center p-4 rounded-xl border transition-all ${
              med.taken
                ? 'bg-emerald-50/50 border-emerald-200 text-slate-500'
                : 'bg-white border-slate-200 hover:border-teal-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-lg ${
                  med.taken ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <CheckCircle size={20} />
              </div>
              <div>
                <h5 className={`font-bold text-sm ${med.taken ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                  {med.name}
                </h5>
                <p className="text-xs text-slate-400 mt-0.5">
                  {med.dosage} • {med.time}
                </p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                med.taken
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {med.taken
                ? lang === 'en' ? 'Completed' : 'सम्पन्न'
                : lang === 'en' ? 'Pending' : 'बाँकी'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
