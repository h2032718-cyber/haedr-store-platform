"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from "lucide-react";

type ToastType = "success" | "error" | "info";
type ToastItem = { id: number; type: ToastType; message: string };
type ConfirmOptions = { title?: string; message: string; confirmText?: string; cancelText?: string; danger?: boolean };

type UIContextValue = {
  toast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
};

const UIContext = createContext<UIContextValue | null>(null);

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}

export default function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);
  const [confirmState, setConfirmState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const success = useCallback((message: string) => toast(message, "success"), [toast]);
  const error = useCallback((message: string) => toast(message, "error"), [toast]);
  const info = useCallback((message: string) => toast(message, "info"), [toast]);

  const confirm = useCallback((options: ConfirmOptions | string) => {
    const opts: ConfirmOptions = typeof options === "string" ? { message: options } : options;
    return new Promise<boolean>((resolve) => {
      setConfirmState({ ...opts, resolve });
    });
  }, []);

  const closeConfirm = (result: boolean) => {
    confirmState?.resolve(result);
    setConfirmState(null);
  };

  const iconFor = (type: ToastType) => {
    if (type === "success") return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
    if (type === "error") return <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />;
    return <Info className="w-5 h-5 text-sky-400 shrink-0" />;
  };

  const borderFor = (type: ToastType) => {
    if (type === "success") return "border-emerald-500/40";
    if (type === "error") return "border-rose-500/40";
    return "border-sky-500/40";
  };

  return (
    <UIContext.Provider value={{ toast, success, error, info, confirm }}>
      {children}

      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none" dir="rtl">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 bg-zinc-900 border ${borderFor(t.type)} rounded-xl px-4 py-3 shadow-2xl text-sm text-zinc-100`}
          >
            {iconFor(t.type)}
            <span className="flex-1 break-words">{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-zinc-500 hover:text-zinc-200 shrink-0"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {confirmState && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4" dir="rtl">
          <div className="absolute inset-0 bg-black/60" onClick={() => closeConfirm(false)} />
          <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${confirmState.danger ? "bg-rose-500/15 text-rose-400" : "bg-sky-500/15 text-sky-400"}`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                {confirmState.title && (
                  <h3 className="font-bold text-zinc-50 mb-1">{confirmState.title}</h3>
                )}
                <p className="text-sm text-zinc-300 leading-relaxed">{confirmState.message}</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => closeConfirm(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition"
              >
                {confirmState.cancelText || "إلغاء"}
              </button>
              <button
                onClick={() => closeConfirm(true)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${confirmState.danger ? "bg-rose-600 text-white hover:bg-rose-500" : "bg-sky-400 text-zinc-950 hover:bg-sky-300"}`}
              >
                {confirmState.confirmText || "تأكيد"}
              </button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  );
}
