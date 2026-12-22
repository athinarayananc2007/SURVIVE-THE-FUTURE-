import React from 'react';
import { AvatarId, LifeStageId } from '../../types/game';
import { AVATAR_OPTIONS } from '../../data/lifeStages';

interface Props {
  avatarId: AvatarId;
  stageId?: LifeStageId;
  size?: number;
  className?: string;
}

export const CharacterAvatar: React.FC<Props> = ({
  avatarId,
  stageId = 'early_career',
  size = 64,
  className = '',
}) => {
  const meta = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const isChild = stageId === 'childhood';
  const isSenior = stageId === 'later_life';
  const isMid = stageId === 'midlife';

  const hairTone = isSenior ? '#CBD5E1' : '#1E293B';
  const shoulderWidth = isChild ? 26 : 34;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-xl border border-line-strong bg-surface-elevated ${className}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-label={meta.label}>
        <defs>
          <linearGradient id={`bg-${avatarId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={meta.primary} stopOpacity="0.22" />
            <stop offset="100%" stopColor={meta.secondary} stopOpacity="0.06" />
          </linearGradient>
        </defs>

        <rect width="100" height="100" fill="#0E1525" />
        <rect width="100" height="100" fill={`url(#bg-${avatarId})`} />

        {/* Subtle horizon ring representing evolving era */}
        <circle
          cx="50"
          cy="52"
          r="38"
          fill="none"
          stroke={meta.primary}
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray={isSenior ? 'none' : '4 4'}
        />

        {/* Shoulders / minimalist attire */}
        <path
          d={`M ${50 - shoulderWidth} 100 C ${50 - shoulderWidth} 76, ${50 - 16} 70, 50 70 C ${50 + 16} 70, ${50 + shoulderWidth} 76, ${50 + shoulderWidth} 100 Z`}
          fill="#1B263B"
          stroke={meta.primary}
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        <path
          d="M 42 71 L 50 84 L 58 71"
          fill="none"
          stroke={meta.secondary}
          strokeOpacity="0.6"
          strokeWidth="1.6"
        />

        {/* Neck */}
        <rect x="44" y="59" width="12" height="13" rx="5" fill="#CBD5E1" fillOpacity="0.88" />

        {/* Head silhouette */}
        <ellipse
          cx="50"
          cy={isChild ? '46' : '44'}
          rx={isChild ? '16' : '15'}
          ry={isChild ? '17' : '18.5'}
          fill="#E2E8F0"
          fillOpacity="0.93"
        />

        {/* Hair variant per archetype */}
        {avatarId === 'nova' && (
          <path d="M34 42 C34 25, 66 24, 66 42 C60 33, 40 33, 34 42 Z" fill={hairTone} />
        )}
        {avatarId === 'atlas' && (
          <path d="M35 39 C36 24, 64 24, 65 39 L63 34 C56 29, 44 29, 37 34 Z" fill={hairTone} />
        )}
        {avatarId === 'lyra' && (
          <path d="M33 50 C31 24, 69 24, 67 50 C63 32, 37 32, 33 50 Z" fill={hairTone} />
        )}
        {avatarId === 'orion' && (
          <path d="M35 40 C36 27, 65 25, 66 41 L59 35 L46 37 L35 40 Z" fill={hairTone} />
        )}
        {avatarId === 'sage' && (
          <path d="M34 43 C35 25, 65 25, 66 43 C58 32, 42 32, 34 43 Z" fill={hairTone} />
        )}
        {avatarId === 'vega' && (
          <path d="M34 44 C32 23, 68 23, 66 44 C61 30, 44 31, 34 44 Z" fill={hairTone} />
        )}

        {/* Calm minimal eyes */}
        <circle cx="44" cy={isChild ? '46' : '44'} r="1.9" fill="#0F172A" />
        <circle cx="56" cy={isChild ? '46' : '44'} r="1.9" fill="#0F172A" />

        {/* Subtle glasses for Midlife / Senior wisdom */}
        {(isMid || isSenior) && (
          <g stroke={meta.primary} strokeWidth="1.3" fill="none" strokeOpacity="0.85">
            <rect x="39" y="40.5" width="9" height="6.5" rx="2" />
            <rect x="52" y="40.5" width="9" height="6.5" rx="2" />
            <line x1="48" y1="43.5" x2="52" y2="43.5" />
          </g>
        )}

        {/* Gentle expression */}
        <path
          d={`M 45.5 ${isChild ? '53.5' : '52'} Q 50 ${isChild ? '56' : '54.5'} 54.5 ${isChild ? '53.5' : '52'}`}
          fill="none"
          stroke="#475569"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Accent corner indicator */}
        <circle cx="84" cy="16" r="4" fill={meta.primary} fillOpacity="0.85" />
      </svg>
    </div>
  );
};
