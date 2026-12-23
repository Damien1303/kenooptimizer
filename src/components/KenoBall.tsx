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
      ? 'bg-[radial-gradient(circle_at_30%_24%,#fffbeb_0%,#fde68a_34%,#d97706_115%)] dark:bg-[radial-gradient(circle_at_30%_24%,#fff6de_0%,#e6ca8e_42%,#a8843d_115%)] border-amber-500/65 dark:border-[#f0d8a3]/75 text-amber-950 dark:text-[#1f1606] shadow-[0_7px_16px_-6px_rgba(217,119,6,0.52),inset_0_2px_4px_rgba(255,255,255,0.85),inset_0_-3px_5px_rgba(120,53,15,0.22)] dark:shadow-[0_10px_22px_-7px_rgba(216,189,131,0.55),inset_0_2px_4px_rgba(255,255,255,0.6),inset_0_-3px_6px_rgba(58,41,10,0.35)]'
      : variant === 'teal'
        ? 'bg-[radial-gradient(circle_at_30%_24%,#f0fdfa_0%,#99f6e4_36%,#0f766e_125%)] dark:bg-[radial-gradient(circle_at_30%_24%,#e6fffe_0%,#36d6d0_36%,#0d3d46_115%)] border-teal-600/55 dark:border-[#5eeae4]/68 text-teal-950 dark:text-[#042426] shadow-[0_7px_16px_-6px_rgba(13,148,136,0.48),inset_0_2px_4px_rgba(255,255,255,0.88),inset_0_-3px_5px_rgba(17,94,89,0.24)] dark:shadow-[0_10px_22px_-7px_rgba(54,214,208,0.48),inset_0_2px_4px_rgba(255,255,255,0.52),inset_0_-3px_6px_rgba(4,24,28,0.5)]'
        : variant === 'danger'
          ? 'bg-[radial-gradient(circle_at_30%_24%,#fff1f2_0%,#fecdd3_40%,#e11d48_120%)] dark:bg-[radial-gradient(circle_at_30%_24%,#ffe4e6_0%,#fb7185_35%,#4c0519_110%)] border-rose-400/65 dark:border-rose-400/55 text-rose-950 dark:text-rose-100 shadow-[inset_0_2px_3px_rgba(255,255,255,0.7)] dark:shadow-[0_8px_16px_-6px_rgba(244,63,94,0.35),inset_0_2px_3px_rgba(255,255,255,0.3)]'
          : 'bg-[radial-gradient(circle_at_30%_24%,#ffffff_0%,#e2e8f0_55%,#94a3b8_135%)] dark:bg-[radial-gradient(circle_at_30%_24%,#334155_0%,#17263a_52%,#080b12_110%)] border-slate-300/90 dark:border-white/20 text-slate-800 dark:text-[#f4f7fa] shadow-[0_5px_12px_-6px_rgba(15,23,42,0.22),inset_0_2px_3px_rgba(255,255,255,0.92)] dark:shadow-[0_8px_16px_-6px_rgba(0,0,0,0.7),inset_0_1.5px_3px_rgba(255,255,255,0.28)]';

  return (
    <span
      className={`relative overflow-hidden inline-flex items-center justify-center rounded-full border font-mono font-bold tabular-nums select-none ${sizeClasses} ${variantClasses}`}
    >
      {/* Off-center crisp glass catchlight dot */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[12%] left-[18%] w-[36%] h-[24%] -rotate-25 rounded-full bg-white/75 dark:bg-white/55 blur-[0.4px]"
      />
      {/* Subtle bottom rim refraction */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[6%] left-[22%] right-[22%] h-[18%] rounded-full bg-gradient-to-t from-white/35 to-transparent dark:from-white/20 dark:to-transparent"
      />
      <span className="relative z-10 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)] dark:drop-shadow-none">
        {String(number).padStart(2, '0')}
      </span>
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
  compact?: boolean;
}

export const NumberBoard: React.FC<NumberBoardProps> = memo(({
  selected,
  onToggle,
  secondarySelected = [],
  disabledNumbers = [],
  maxSelectable,
  highlightVariant = 'teal',
  compact = false,
}) => {
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const secondarySet = useMemo(() => new Set(secondarySelected), [secondarySelected]);
  const disabledSet = useMemo(() => new Set(disabledNumbers), [disabledNumbers]);

  const activeStyle =
    highlightVariant === 'gold'
      ? 'animate-ball-pop bg-[radial-gradient(circle_at_30%_24%,#fffbeb_0%,#fde68a_42%,#d97706_130%)] dark:bg-[radial-gradient(circle_at_30%_24%,#fff6de_0%,#e6ca8e_44%,#a8843d_118%)] border-amber-500/80 dark:border-[#f0d8a3]/85 text-amber-950 dark:text-[#1f1606] shadow-[0_8px_20px_-6px_rgba(217,119,6,0.48),inset_0_2px_3px_rgba(255,255,255,0.85)] dark:shadow-[0_10px_24px_-6px_rgba(216,189,131,0.55),inset_0_1.5px_3px_rgba(255,255,255,0.6)]'
      : highlightVariant === 'danger'
        ? 'animate-ball-pop bg-gradient-to-br from-rose-100 to-rose-200/80 dark:from-rose-500/40 dark:to-[#241320]/90 border-rose-500/75 dark:border-rose-400/70 text-rose-950 dark:text-rose-100 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.65)] dark:shadow-[0_8px_20px_-6px_rgba(244,63,94,0.38),inset_0_1.5px_2px_rgba(255,255,255,0.32)]'
        : 'animate-ball-pop bg-[radial-gradient(circle_at_30%_24%,#f0fdfa_0%,#99f6e4_40%,#0f766e_130%)] dark:bg-[radial-gradient(circle_at_30%_24%,#e6fffe_0%,#36d6d0_38%,#0d3d46_118%)] border-teal-600/75 dark:border-[#5eeae4]/80 text-teal-950 dark:text-[#042426] shadow-[0_8px_20px_-6px_rgba(13,148,136,0.45),inset_0_2px_3px_rgba(255,255,255,0.88)] dark:shadow-[0_10px_24px_-6px_rgba(54,214,208,0.52),inset_0_1.5px_3px_rgba(255,255,255,0.5)]';

  const gridClasses = compact
    ? 'grid grid-cols-7 sm:grid-cols-8 lg:grid-cols-7 gap-1.5 lg:gap-1'
    : 'grid grid-cols-7 sm:grid-cols-8 md:grid-cols-14 gap-2 sm:gap-2.5';

  const sizeClasses = compact
    ? 'min-h-[38px] lg:min-h-[34px] rounded-xl text-xs leading-none px-0'
    : 'min-h-[44px] sm:min-h-[42px] rounded-2xl text-sm';

  return (
    <div className={gridClasses}>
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
            className={`relative overflow-hidden min-w-0 flex items-center justify-center border font-mono font-bold tabular-nums transition-[transform,border-color,background-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36D6D0] ${sizeClasses} ${
              isSelected
                ? `${activeStyle} cursor-pointer active:scale-95`
                : isSecondary
                  ? 'bg-amber-50/90 dark:bg-[#D8BD83]/15 border-amber-400/65 dark:border-[#D8BD83]/45 text-amber-900 dark:text-[#F4E3BC] hover:bg-amber-100 dark:hover:bg-[#D8BD83]/25 cursor-pointer active:scale-95'
                  : isDisabled
                    ? 'bg-slate-100/50 dark:bg-[#101827]/35 border-slate-200/60 dark:border-white/[0.04] text-slate-400/80 dark:text-[#9AA8B8]/35 opacity-55 cursor-not-allowed'
                    : 'bg-gradient-to-b from-white/92 to-slate-100/80 dark:from-[#18273e]/72 dark:to-[#0f1727]/82 border-slate-300/80 dark:border-white/[0.11] text-slate-800 dark:text-[#F4F7FA]/90 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_4px_14px_-6px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.14)] hover:-translate-y-0.5 hover:border-teal-600/50 dark:hover:border-[#36D6D0]/55 hover:text-slate-950 dark:hover:text-white active:scale-95 cursor-pointer'
            }`}
          >
            {!isDisabled && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 left-1.5 right-1.5 h-[34%] rounded-full bg-gradient-to-b from-white/55 to-transparent dark:from-white/18 dark:to-transparent"
              />
            )}
            <span className="relative z-10">{String(num).padStart(2, '0')}</span>
          </button>
        );
      })}
    </div>
  );
});
