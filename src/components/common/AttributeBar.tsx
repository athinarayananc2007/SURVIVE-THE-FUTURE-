import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  label: string;
  value: number;
  color?: string;
  compact?: boolean;
  delta?: number;
  description?: string;
}

export const AttributeBar: React.FC<Props> = ({
  label,
  value,
  color = '#4F8EF7',
  compact = false,
  delta,
  description,
}) => {
  const safeVal = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'} title={description}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-300">{label}</span>
        <div className="flex items-center gap-2">
          {delta !== undefined && delta !== 0 && (
            <span
              className={`num text-[11px] font-medium ${
                delta > 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {delta > 0 ? `+${delta}` : delta}
            </span>
          )}
          <span className="num text-xs font-semibold text-slate-100">{safeVal}</span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={false}
          animate={{ width: `${safeVal}%` }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{ backgroundColor: color }}
          className="h-full rounded-full"
        />
      </div>
    </div>
  );
};
