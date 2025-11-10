"use client";

import { AlertCircle, X, Loader2 } from "lucide-react";
import { toast, Toaster as SonnerToaster } from "sonner";
import * as React from 'react'; // Necesario para React.CSSProperties

type ToastProps = {
  title: string;
  description?: string;
};

// Se agregó el estilo 'loading'
const toastStyles = {
  error: {
    bg: "bg-red-50",
    border: "border-red-100",
    text: "text-red-600",
    iconBg: "bg-red-100",
    buttonHover: "hover:text-red-500",
    borderTop: "border-red-100",
    closeable: true,
  },
  success: {
    bg: "bg-green-50",
    border: "border-green-100",
    text: "text-green-600",
    iconBg: "bg-green-100",
    buttonHover: "hover:text-green-500",
    borderTop: "border-green-100",
    closeable: true,
  },
  warning: {
    bg: "bg-yellow-50",
    border: "border-yellow-100",
    text: "text-yellow-600",
    iconBg: "bg-yellow-100",
    buttonHover: "hover:text-yellow-500",
    borderTop: "border-yellow-100",
    closeable: true,
  },
  info: {
    bg: "bg-blue-50",
    border: "border-blue-100",
    text: "text-blue-600",
    iconBg: "bg-blue-100",
    buttonHover: "hover:text-blue-500",
    borderTop: "border-blue-100",
    closeable: true,
  },
  // Nuevo estilo para Loading
  loading: {
    bg: "bg-gray-100",
    border: "border-gray-200",
    text: "text-gray-700",
    iconBg: "bg-gray-200",
    buttonHover: "hover:text-gray-500",
    borderTop: "border-gray-300",
    closeable: false, // No se puede cerrar
  },
} as const; // 'as const' para tipado estricto

const createToast = (type: keyof typeof toastStyles) => {
  return ({ title, description }: ToastProps) => {
    const styles = toastStyles[type];
    const duration = type === 'loading' ? Infinity : 5000; // Duración indefinida para 'loading'
    
    // Función para renderizar el ícono
    const Icon = () => {
        switch (type) {
            case 'error':
                return <AlertCircle className={`h-4 w-4 ${styles.text}`} />;
            case 'success':
                return (
                    <svg className={`h-4 w-4 ${styles.text}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                );
            case 'warning':
                return (
                    <svg className={`h-4 w-4 ${styles.text}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                );
            case 'info':
                return (
                    <svg className={`h-4 w-4 ${styles.text}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'loading': // Nuevo ícono para loading
                return <Loader2 className={`h-4 w-4 ${styles.text} animate-spin`} />;
            default:
                return null;
        }
    };

    return toast.custom(
      (t: any) => (
        <div
          className={`${
            t.visible ? "animate-enter" : "animate-leave"
          } max-w-md w-full ${styles.bg} ${styles.border} rounded-md shadow-lg pointer-events-auto flex flex-col relative`}
        >
          <div className="flex-1 w-full p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className={`h-6 w-6 rounded-full ${styles.iconBg} flex items-center justify-center`}>
                  <Icon />
                </div>
              </div>
              <div className="ml-3 flex-1">
                <p className={`text-sm font-medium ${styles.text}`}>{title}</p>
                {description && <p className={`mt-1 text-sm ${styles.text}`}>{description}</p>}
              </div>
            </div>
          </div>
          {/* El botón de cerrar solo se renderiza si el toast es closeable */}
          {styles.closeable && (
            <button
              onClick={() => toast.dismiss(t.id)}
              className={`absolute top-2 right-2 p-1 rounded-full ${styles.iconBg} ${styles.text} ${styles.buttonHover} focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2`}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Cerrar</span>
            </button>
          )}
        </div>
      ),
      { duration },
    );
  };
};

// Se agregó 'loading' al objeto exportado
export const customToast = {
  error: createToast('error'),
  success: createToast('success'),
  warning: createToast('warning'),
  info: createToast('info'),
  loading: createToast('loading'),
  dismiss: toast.dismiss, // Para poder cerrar el toast de loading
};

export function CustomToaster() {
  return (
    <SonnerToaster
      position="top-right"
      toastOptions={{
        style: {
          background: "transparent",
          border: "none",
          padding: 0,
          boxShadow: "none",
        },
      }}
      className="!fixed !top-[40px] !right-4 !z-[99999]"
      style={{
        "--toast-width": "400px",
        "--toast-gap": "12px",
      } as React.CSSProperties}
    />
  );
}
