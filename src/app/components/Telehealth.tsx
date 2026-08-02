'use client';

import React, { useRef, useState } from 'react';
import { Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';

export default function Telehealth() {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const [inCall, setInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const startConsultation = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setInCall(true);
    } catch (e) {
      alert('Could not access microphone and camera.');
    }
  };

  const endConsultation = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
    setInCall(false);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <h3 className="text-xl font-bold text-slate-800">Doctor Telehealth Consultation</h3>

      {!inCall ? (
        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-4">
          <Video className="mx-auto h-12 w-12 text-teal-600" />
          <div>
            <h4 className="font-bold text-slate-800">Secure Encrypted Room Ready</h4>
            <p className="text-xs text-slate-500">Connect with your assigned healthcare specialist directly.</p>
          </div>
          <button
            onClick={startConsultation}
            className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl shadow-md transition-all"
          >
            Join Consultation Room
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-black/70 backdrop-blur-md px-6 py-3 rounded-full">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-3 rounded-full ${isMuted ? 'bg-red-500 text-white' : 'bg-slate-700 text-white'}`}
              >
                {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button
                onClick={() => setIsVideoOff(!isVideoOff)}
                className={`p-3 rounded-full ${isVideoOff ? 'bg-red-500 text-white' : 'bg-slate-700 text-white'}`}
              >
                {isVideoOff ? <VideoOff size={18} /> : <Video size={18} />}
              </button>
              <button onClick={endConsultation} className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full">
                <PhoneOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}