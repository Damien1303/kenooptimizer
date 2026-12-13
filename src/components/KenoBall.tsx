import React, { memo, useMemo } from 'react';
import { KENO_MAX_NUMBER } from '@/src/lib/kenoMath';

const ALL_KENO_NUMBERS = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1);

interface KenoBallProps {
  number: number;
  variant?: 'gold' | 'teal' | 'neutral' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const KenoBall: React.FC<KenoBallProps> = memo(({
  number,
  variant = 'teal',
  size = 'md',
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-11 h-11 text-sm'
        : 'w-9 h-9 text-xs sm:text-sm';

  const variantClasses =
    variant === 'gold'
      ? 'bg-gradient-to-br from-amber-100 via-amber-50 to-amber-200/75 dark:from-[#D8BD83]/45 dark:via-[#D8BD83]/18 dark:to-[#17263A]/85 border-amber-500/55 dark:border-[#D8BD83]/60 text-amber-950 dark:text-[#F7E8C3] shadow-[0_6px_14px_-6px_rgba(216,189,131,0.45),inset_0_2px_4px_rgba(255,255,255,0.75)] dark:shadow-[0_8px_18px_-6px_rgba(216,189,131,0.35),inset_0_1.5px_3px_rgba(255,255,255,0.45)]'
      : variant === 'teal'
        ? 'bg-gradient-to-br from-teal-50 via-white to-teal-200/75 dark:from-[#36D6D0]/45 dark:via-[#36D6D0]/16 dark:to-[#17263A]/85 border-teal-500/50 dark:border-[#36D6D0]/60 text-teal-950 dark:text-[#E6FFFE] shadow-[0_6px_14px_-6px_rgba(13,148,136,0.38),inset_0_2px_4px_rgba(255,255,255,0.8)] dark:shadow-[0_8px_18px_-6px_rgba(54,214,208,0.38),inset_0_1.5px_3px_rgba(255,255,255,0.45)]'
        : variant === 'danger'
          ? 'bg-gradient-to-br from-rose-50 to-rose-100/80 dark:from-rose-500/35 dark:to-[#17263A]/80 border-rose-400/55 dark:border-rose-400/45 text-rose-900 dark:text-rose-100 shadow-[inset_0_1.5px_3px_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1.5px_3px_rgba(255,255,255,0.28)]'
          : 'bg-gradient-to-br from-white to-slate-200/80 dark:from-[#17263A]/90 dark:to-[#080B12]/90 border-slate-300 dark:border-white/18 text-slate-800 dark:text-[#F4F7FA] shadow-[inset_0_1.5px_3px_rgba(255,255,255,0.85)] dark:shadow-[0_6px_14px_-6px_rgba(0,0,0,0.6),inset_0_1.5px_3px_rgba(255,255,255,0.22)]';

  return (
    <span
      className={`relative overflow-hidden inline-flex items-center justify-center rounded-full border font-mono font-semibold tabular-nums select-none ${sizeClasses} ${variantClasses}`}
    >
      {/* Top-left spherical glass specular sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0.5 left-1.5 right-1.5 h-[42%] rounded-full bg-gradient-to-b from-white/55 to-transparent dark:from-white/30 dark:to-transparent"
      />
      <span className="relative z-10">{String(number).padStart(2, '0')}</span>
    </span>
  );
});

interface NumberBoardProps {
  selected: number[];
  onToggle: (num: number) => void;
  secondarySelected?: number[];
  disabledNumbers?: number[];
  maxSelectable?: number;
  highlightVariant?: 'teal' | 'gold' | 'danger';
}

export const NumberBoard: React.FC<NumberBoardProps> = memo(({
  selected,
  onToggle,
  secondarySelected = [],
  disabledNumbers = [],
  maxSelectable,
  highlightVariant = 'teal',
}) => {
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const secondarySet = useMemo(() => new Set(secondarySelected), [secondarySelected]);
  const disabledSet = useMemo(() => new Set(disabledNumbers), [disabledNumbers]);

  const activeStyle =
    highlightVariant === 'gold'
      ? 'animate-ball-pop bg-gradient-to-br from-amber-100 via-amber-50 to-amber-200/85 dark:from-[#D8BD83]/42 dark:via-[#D8BD83]/18 dark:to-[#17263A]/90 border-amber-500/75 dark:border-[#D8BD83]/75 text-amber-950 dark:text-[#FAF0D7] shadow-[0_6px_18px_-6px_rgba(217,119,6,0.4),inset_0_1.5px_2px_rgba(255,255,255,0.8)] dark:shadow-[0_8px_22px_-6px_rgba(216,189,131,0.45),inset_0_1px_2px_rgba(255,255,255,0.45)]'
      : highlightVariant === 'danger'
        ? 'animate-ball-pop bg-gradient-to-br from-rose-100 to-rose-200/70 dark:from-rose-500/35 dark:to-[#17263A]/85 border-rose-500/70 dark:border-rose-400/65 text-rose-950 dark:text-rose-100 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6)] dark:shadow-[0_8px_20px_-6px_rgba(244,63,94,0.3),inset_0_1px_2px_rgba(255,255,255,0.3)]'
        : 'animate-ball-pop bg-gradient-to-br from-teal-50 via-white to-teal-200/85 dark:from-[#36D6D0]/42 dark:via-[#36D6D0]/18 dark:to-[#17263A]/90 border-teal-600/70 dark:border-[#36D6D0]/75 text-teal-950 dark:text-[#EEFFFE] shadow-[0_6px_18px_-6px_rgba(13,148,136,0.38),inset_0_1.5px_2px_rgba(255,255,255,0.85)] dark:shadow-[0_8px_22px_-6px_rgba(54,214,208,0.48),inset_0_1px_2px_rgba(255,255,255,0.48)]';

  return (
    <div className="grid grid-cols-7 sm:grid-cols-8 md:grid-cols-14 gap-2 sm:gap-2.5">
      {ALL_KENO_NUMBERS.map((num) => {
        const isSelected = selectedSet.has(num);
        const isSecondary = secondarySet.has(num);
        const isDisabled =
          disabledSet.has(num) ||
          (!isSelected && maxSelectable !== undefined && selected.length >= maxSelectable);

        return (
          <button
            key={num}
            type="button"
            onClick={() => onToggle(num)}
            disabled={isDisabled && !isSelected}
            aria-pressed={isSelected}
            aria-label={`Numéro ${num}`}
            className={`relative overflow-hidden min-h-[44px] sm:min-h-[42px] rounded-2xl border font-mono text-sm font-semibold tabular-nums transition-[transform,border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36D6D0] ${
              isSelected
                ? `${activeStyle} cursor-pointer active:scale-95`
                : isSecondary
                  ? 'bg-amber-50/90 dark:bg-[#D8BD83]/14 border-amber-400/60 dark:border-[#D8BD83]/40 text-amber-900 dark:text-[#F4E3BC] hover:bg-amber-100 dark:hover:bg-[#D8BD83]/22 cursor-pointer active:scale-95'
                  : isDisabled
                    ? 'bg-slate-100/50 dark:bg-[#101827]/35 border-slate-200/60 dark:border-white/[0.04] text-slate-400/80 dark:text-[#9AA8B8]/35 opacity-55 cursor-not-allowed'
                    : 'bg-gradient-to-b from-white/90 to-slate-100/75 dark:from-[#17263A]/65 dark:to-[#101827]/75 border-slate-300/80 dark:border-white/[0.11] text-slate-800 dark:text-[#F4F7FA]/90 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_4px_12px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-teal-600/45 dark:hover:border-[#36D6D0]/45 hover:text-slate-950 dark:hover:text-white active:scale-95 cursor-pointer'
            }`}
          >
            {/* Subtle glass dome highlight */}
            {!isDisabled && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 left-1.5 right-1.5 h-[36%] rounded-full bg-gradient-to-b from-white/50 to-transparent dark:from-white/15 dark:to-transparent"
              />
            )}
            <span className="relative z-10">{String(num).padStart(2, '0')}</span>
          </button>
        );
      })}
    </div>
  );
});
