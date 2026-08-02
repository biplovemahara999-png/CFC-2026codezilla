'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Volume2 } from 'lucide-react';

type SpeechRecognitionEventLike = Event & {
  results: { [index: number]: { [index: number]: { transcript: string } } };
};

type SpeechRecognitionErrorEventLike = Event & { error: string };

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export default function VoiceAssistant({
  language = 'English',
  onCommand,
}: {
  language?: string;
  onCommand?: (text: string) => void;
}) {
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const speakResponse = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'Nepali' ? 'ne-NP' : 'en-US';
      utterance.rate = 1;
      window.speechSynthesis.speak(utterance);
    }
  }, [language]);

  const sendToBackendAI = useCallback(async (userPrompt: string) => {
    setIsThinking(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userPrompt, language }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'I could not generate a response.');
      }

      setAiResponse(data.reply);
      speakResponse(data.reply);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error reaching the AI assistant.';
      console.error('AI assistant request failed:', error);
      setAiResponse(message);
    } finally {
      setIsThinking(false);
    }
  }, [language, speakResponse]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'Nepali' ? 'ne-NP' : 'en-US';
    
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript.trim();
      setTranscript(text);
      setIsListening(false);
      onCommand?.(text);
      void sendToBackendAI(text);
    };

    recognition.onerror = (event) => {
      // Ignore harmless timeouts without triggering Next.js red error overlay
      if (event.error === 'no-speech' || event.error === 'aborted') {
        setIsListening(false);
        return;
      }
      
      console.warn('Speech recognition warning:', event.error);
      setAiResponse('I could not hear that clearly. Please try again.');
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [language, onCommand, sendToBackendAI]);

  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setAiResponse('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognition.stop();
      return;
    }

    window.speechSynthesis?.cancel();
    setTranscript('');
    setAiResponse('');
    try {
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error('Could not start speech recognition:', error);
      setAiResponse('Could not start the microphone. Please try again.');
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl max-w-md mx-auto">
      <button
        type="button"
        onClick={toggleListening}
        disabled={isThinking}
        aria-label={isListening ? 'Stop listening' : 'Ask SahayogCare AI'}
        className={`p-4 rounded-full shadow-lg transition-all ${
          isListening
            ? 'bg-red-500 animate-pulse text-white shadow-red-500/50'
            : isThinking
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-teal-500 hover:bg-teal-600 text-white shadow-teal-500/30'
        }`}
      >
        {isThinking ? <Loader2 className="animate-spin" size={28} /> : isListening ? <MicOff size={28} /> : <Mic size={28} />}
      </button>

      <span className="text-xs text-slate-300 font-semibold">
        {isListening ? 'Listening… speak now' : isThinking ? 'AI processing…' : 'Tap the mic to ask SahayogCare AI'}
      </span>

      {transcript && (
        <div className="text-xs bg-slate-800 text-teal-300 px-4 py-2 rounded-xl w-full text-center">
          <strong>You:</strong> &ldquo;{transcript}&rdquo;
        </div>
      )}

      {aiResponse && (
        <div className="text-xs bg-teal-950 border border-teal-800 text-teal-100 px-4 py-3 rounded-xl w-full text-left flex items-start gap-2">
          <Volume2 size={16} className="text-teal-400 shrink-0 mt-0.5" />
          <span><strong>AI:</strong> {aiResponse}</span>
        </div>
      )}

      <p className="text-[10px] text-slate-400 text-center">
        General information only, not medical diagnosis. Seek urgent care for emergencies.
      </p>
    </div>
  );
}