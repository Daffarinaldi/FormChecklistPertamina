import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CircleHelp, Trash2, X } from 'lucide-react';
import { ConfirmContext } from '../context/ConfirmDialogContext';

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolveRef = useRef(null);

  const confirm = useCallback((options) => {
    if (resolveRef.current) {
      resolveRef.current(false);
    }

    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setDialog(options);
    });
  }, []);

  const closeDialog = useCallback((confirmed) => {
    const resolve = resolveRef.current;
    resolveRef.current = null;
    setDialog(null);
    resolve?.(confirmed);
  }, []);

  useEffect(() => {
    if (!dialog) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeDialog(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog, closeDialog]);

  const variant = dialog?.variant || 'primary';
  const Icon = variant === 'danger' ? Trash2 : variant === 'warning' ? AlertTriangle : CircleHelp;
  const iconStyle =
    variant === 'danger'
      ? 'bg-red-100 text-red-600'
      : variant === 'warning'
        ? 'bg-amber-100 text-amber-600'
        : 'bg-blue-100 text-blue-600';
  const confirmStyle =
    variant === 'danger'
      ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-300'
      : variant === 'warning'
        ? 'bg-amber-500 hover:bg-amber-600 focus-visible:ring-amber-300'
        : 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-300';

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog(false);
          }}
        >
          <section
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-message"
            aria-modal="true"
            className="relative w-full max-w-md rounded-3xl border border-white/70 bg-white p-7 text-center shadow-2xl shadow-slate-900/20 animate-in zoom-in-95 fade-in duration-150"
            role="alertdialog"
          >
            <button
              aria-label="Tutup dialog"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              onClick={() => closeDialog(false)}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>

            <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconStyle}`}>
              <Icon className="h-5 w-5" />
            </div>
            <h2 id="confirm-dialog-title" className="text-lg font-extrabold text-slate-900">
              {dialog.title}
            </h2>
            <p id="confirm-dialog-message" className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
              {dialog.message}
            </p>

            <div className="mt-6 flex flex-col-reverse justify-center gap-2 sm:flex-row">
              <button
                autoFocus
                className="min-w-32 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
                onClick={() => closeDialog(false)}
                type="button"
              >
                {dialog.cancelLabel || 'Batal'}
              </button>
              <button
                className={`min-w-32 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition focus-visible:outline-none focus-visible:ring-4 ${confirmStyle}`}
                onClick={() => closeDialog(true)}
                type="button"
              >
                {dialog.confirmLabel || 'Ya, lanjutkan'}
              </button>
            </div>
          </section>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
