import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Info, Sparkles, AlertTriangle, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useGame();

  const iconFor = (kind: string) => {
    switch (kind) {
      case 'achievement':
        return <Award className="h-4 w-4 text-amber-400" />;
      case 'stage':
        return <Sparkles className="h-4 w-4 text-brand-violet" />;
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-rose-400" />;
      default:
        return <Info className="h-4 w-4 text-brand-blue" />;
    }
  };

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface-elevated/95 p-3.5 shadow-panel backdrop-blur-md ${
              t.kind === 'achievement'
                ? 'border-amber-400/40'
                : t.kind === 'stage'
                  ? 'border-brand-violet/40'
                  : 'border-line-strong'
            }`}
          >
            <div className="mt-0.5 shrink-0">{iconFor(t.kind)}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white">{t.title}</p>
              {t.message && <p className="mt-0.5 text-xs text-slate-300">{t.message}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 text-slate-400 hover:bg-white/5 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
