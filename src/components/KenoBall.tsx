import React from 'react';
import { KENO_MAX_NUMBER } from '@/src/lib/kenoMath';

interface KenoBallProps {
  number: number;
  variant?: 'gold' | 'teal' | 'neutral' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const KenoBall: React.FC<KenoBallProps> = ({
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
      ? 'bg-gradient-to-b from-[#E5C158]/25 to-[#B68E28]/15 border-[#E5C158]/50 text-[#F6DF96]'
      : variant === 'teal'
        ? 'bg-gradient-to-b from-teal-400/20 to-teal-500/10 border-teal-400/45 text-teal-200'
        : variant === 'danger'
          ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
          : 'bg-slate-800/75 border-white/10 text-slate-200';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border font-mono font-semibold tabular-nums select-none shadow-sm ${sizeClasses} ${variantClasses}`}
    >
      {String(number).padStart(2, '0')}
    </span>
  );
};

interface NumberBoardProps {
  selected: number[];
  onToggle: (num: number) => void;
  secondarySelected?: number[];
  disabledNumbers?: number[];
  maxSelectable?: number;
  highlightVariant?: 'teal' | 'gold' | 'danger';
}

export const NumberBoard: React.FC<NumberBoardProps> = ({
  selected,
  onToggle,
  secondarySelected = [],
  disabledNumbers = [],
  maxSelectable,
  highlightVariant = 'teal',
}) => {
  const selectedSet = new Set(selected);
  const secondarySet = new Set(secondarySelected);
  const disabledSet = new Set(disabledNumbers);

  const activeStyle =
    highlightVariant === 'gold'
      ? 'bg-[#D4AF37]/20 border-[#E5C158]/70 text-[#F7E39E] shadow-[0_0_16px_-4px_rgba(229,193,88,0.45)]'
      : highlightVariant === 'danger'
        ? 'bg-rose-500/20 border-rose-400/70 text-rose-200'
        : 'bg-teal-400/20 border-teal-400/70 text-teal-100 shadow-[0_0_16px_-4px_rgba(45,212,191,0.45)]';

  return (
    <div className="grid grid-cols-7 sm:grid-cols-8 md:grid-cols-14 gap-1.5 sm:gap-2">
      {Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1).map((num) => {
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
            className={`min-h-[44px] sm:min-h-[42px] rounded-xl border font-mono text-sm font-medium tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/70 ${
              isSelected
                ? activeStyle
                : isSecondary
                  ? 'bg-amber-400/10 border-amber-400/35 text-amber-200 hover:bg-amber-400/20'
                  : isDisabled
                    ? 'bg-slate-900/30 border-white/[0.04] text-slate-600 cursor-not-allowed'
                    : 'bg-slate-900/55 border-white/[0.08] text-slate-300 hover:border-white/25 hover:bg-slate-800/70 hover:text-white active:scale-95'
            }`}
          >
            {String(num).padStart(2, '0')}
          </button>
        );
      })}
    </div>
  );
};
