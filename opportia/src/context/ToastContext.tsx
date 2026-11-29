import React, { createContext, useCallback, useContext, useState } from 'react';

export interface ToastItem {
  id: string;
  message: string;
  variant: 'success' | 'danger' | 'info' | 'warning';
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastItem['variant']) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastItem['variant'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="position-fixed top-0 end-0 p-3 d-flex flex-column gap-2"
        style={{ zIndex: 1090, maxWidth: '360px', width: '100%', pointerEvents: 'none' }}
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`alert alert-${t.variant} shadow-sm d-flex align-items-center justify-content-between gap-2 mb-0 py-2 px-3 small`}
            style={{ pointerEvents: 'auto' }}
            role="alert"
          >
            <span className="d-flex align-items-center gap-2">
              <i
                className={`bi ${
                  t.variant === 'success'
                    ? 'bi-check-circle-fill'
                    : t.variant === 'danger'
                      ? 'bi-x-circle-fill'
                      : t.variant === 'warning'
                        ? 'bi-exclamation-triangle-fill'
                        : 'bi-info-circle-fill'
                }`}
              />
              <span>{t.message}</span>
            </span>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Close"
              onClick={() => dismiss(t.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
    };
  }
  return ctx;
}
