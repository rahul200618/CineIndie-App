import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 4000); // Auto close after 4 seconds

    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const bgColors = {
    success: 'bg-cinema-900 border-green-900 text-white',
    error: 'bg-cinema-900 border-red-900 text-white',
    info: 'bg-cinema-900 border-cinema-700 text-white',
  };

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <AlertCircle className="w-5 h-5 text-red-500" />,
    info: <div className="w-5 h-5 rounded-full border-2 border-cinema-accent" />,
  };

  return (
    <div className={`flex items-center gap-3 p-4 rounded-sm border shadow-xl min-w-[300px] animate-in slide-in-from-right fade-in duration-300 ${bgColors[toast.type]}`}>
      {icons[toast.type]}
      <p className="text-sm font-medium flex-grow">{toast.message}</p>
      <button onClick={() => onClose(toast.id)} className="text-cinema-muted hover:text-white">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;