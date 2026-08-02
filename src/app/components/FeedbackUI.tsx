'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, AlertCircle, Info, X } from 'lucide-react';

// --- TYPES ---
type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface FeedbackContextProps {
  isLoading: boolean;
  loadingMessage: string;
  startLoading: (message?: string) => void;
  stopLoading: () => void;
  showToast: (message: string, type?: ToastType) => void;
}

// --- CONTEXT ---
const FeedbackContext = createContext<FeedbackContextProps | undefined>(undefined);

// --- PROVIDER ---
export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Please wait...');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const startLoading = (message = 'Processing request...') => {
    setLoadingMessage(message);
    setIsLoading(true);
  };

  const stopLoading = () => setIsLoading(false);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <FeedbackContext.Provider value={{ isLoading, loadingMessage, startLoading, stopLoading, showToast }}>
      {children}

      {/* 1. Global Loading Spinner Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 max-w-xs text-center border border-slate-100"
            >
              {/* Spinning Ring */}
              <div className="relative flex items-center justify-center">
                <Loader2 className="h-10 w-10 text-teal-600 animate-spin" />
                <div className="absolute h-14 w-14 rounded-full border-4 border-teal-100 border-t-transparent animate-reverse-spin" />
              </div>
              <p className="font-semibold text-slate-800 text-sm">{loadingMessage}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Floating Toast Notifications System */}
      <div className="fixed bottom-6 left-6 z-55 flex flex-col gap-2 max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`p-4 rounded-xl shadow-lg border flex items-start justify-between gap-3 text-white backdrop-blur-md ${
                toast.type === 'success'
                  ? 'bg-emerald-600 border-emerald-500'
                  : toast.type === 'error'
                  ? 'bg-rose-600 border-rose-500'
                  : 'bg-teal-700 border-teal-600'
              }`}
            >
              <div className="flex gap-2">
                {toast.type === 'success' && <CheckCircle className="h-5 w-5 shrink-0" />}
                {toast.type === 'error' && <AlertCircle className="h-5 w-5 shrink-0" />}
                {toast.type === 'info' && <Info className="h-5 w-5 shrink-0" />}
                <p className="text-sm font-medium">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-white/80 hover:text-white transition p-0.5 rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </FeedbackContext.Provider>
  );
};

// --- HOOK ---
export const useFeedback = () => {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return context;
};