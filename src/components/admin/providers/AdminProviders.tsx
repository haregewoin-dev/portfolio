'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type Theme = 'light' | 'dark';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error';
}

interface AdminContextValue {
  theme: Theme;
  toggleTheme: () => void;
  toast: (opts: { title: string; description?: string; variant?: 'success' | 'error' }) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdminUI() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdminUI must be used inside AdminProviders');
  return ctx;
}

export function AdminProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
          },
        },
      }),
  );

  const [theme, setTheme] = useState<Theme>('dark');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const saved = window.localStorage.getItem('admin-theme') as Theme | null;
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem('admin-theme', next);
      return next;
    });
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      variant = 'success',
    }: {
      title: string;
      description?: string;
      variant?: 'success' | 'error';
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AdminContext.Provider value={{ theme, toggleTheme, toast }}>
        <div className={theme === 'dark' ? 'dark' : ''} data-admin-theme={theme}>
          {children}
          {/* Toast Container */}
          <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg backdrop-blur-md transition-all ${
                  t.variant === 'error'
                    ? 'bg-red-950/90 border-red-800 text-red-50'
                    : 'bg-zinc-900/95 dark:bg-zinc-900/95 border-emerald-500/40 text-zinc-50'
                }`}
              >
                {t.variant === 'error' ? (
                  <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{t.title}</p>
                  {t.description && (
                    <p className="text-xs text-zinc-300 mt-0.5 break-words">{t.description}</p>
                  )}
                </div>
                <button
                  onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                  className="text-zinc-400 hover:text-zinc-100"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </AdminContext.Provider>
    </QueryClientProvider>
  );
}
