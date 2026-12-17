import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, RefreshCw, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'sync';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success', duration = 3500) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    const newToast: Toast = { id, message, type, duration };
    setToasts(prev => [...prev, newToast]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Render Container */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`p-3.5 rounded-2xl shadow-xl border pointer-events-auto flex items-center justify-between gap-3 text-xs font-bold ${
                toast.type === 'success'
                  ? 'bg-forest text-white border-forest/30 shadow-forest/20'
                  : toast.type === 'error'
                  ? 'bg-red-600 text-white border-red-500 shadow-red-600/20'
                  : toast.type === 'sync'
                  ? 'bg-teal text-white border-teal/30 shadow-teal/20'
                  : 'bg-cream-dark text-primary-text border-forest/15'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.type === 'success' && <CheckCircle2 size={16} className="text-white shrink-0" />}
                {toast.type === 'error' && <AlertCircle size={16} className="text-white shrink-0" />}
                {toast.type === 'sync' && <RefreshCw size={16} className="text-white animate-spin shrink-0" />}
                {toast.type === 'info' && <Info size={16} className="text-forest shrink-0" />}
                <span>{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="opacity-70 hover:opacity-100 transition-opacity p-1"
                aria-label="Dismiss toast"
              >
                <X size={13} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
