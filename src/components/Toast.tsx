import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, AlertCircle, Info, WifiOff, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'offline';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-400 shrink-0" />,
    offline: <WifiOff className="w-5 h-5 text-amber-400 shrink-0" />,
  };

  const bgColors = {
    success: 'bg-green-500/10 border-green-500/20',
    error: 'bg-red-500/10 border-red-500/20',
    info: 'bg-blue-500/10 border-blue-500/20',
    offline: 'bg-cinema-900/95 border-amber-500/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.9 }}
      className={`flex items-center gap-4 p-4 rounded-lg border backdrop-blur-md shadow-2xl min-w-[300px] max-w-md ${bgColors[toast.type]}`}
    >
      {icons[toast.type]}
      <p className="flex-grow text-sm font-medium text-cinema-text">
        {toast.message}
      </p>
      <button 
        onClick={() => onClose(toast.id)}
        className="text-cinema-muted hover:text-white"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

export default Toast;
