import React, { useMemo } from 'react';
import { KENO_DRAW_SIZE, KENO_MAX_NUMBER } from '@/src/lib/kenoMath';

/**
 * Pure geometric inline SVG astrolabe representing the 56-number Keno universe
 * with 16 harmonic star-markers representing the 16 drawn numbers.
 * Strictly decorative (aria-hidden, pointer-events-none), zero text clutter.
 */
export const HeroOrbitalVisual: React.FC = () => {
  const ticks = useMemo(() => {
    const cx = 260;
    const cy = 260;
    const items: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = [];
    for (let i = 0; i < KENO_MAX_NUMBER; i++) {
      const angle = (i / KENO_MAX_NUMBER) * Math.PI * 2 - Math.PI / 2;
      const major = i % 7 === 0;
      const rOuter = 238;
      const rInner = major ? 216 : 229;
      items.push({
        x1: cx + Math.cos(angle) * rInner,
        y1: cy + Math.sin(angle) * rInner,
        x2: cx + Math.cos(angle) * rOuter,
        y2: cy + Math.sin(angle) * rOuter,
        major,
      });
    }
    return items;
  }, []);

  const drawnStars = useMemo(() => {
    const cx = 260;
    const cy = 260;
    const r = 148;
    return Array.from({ length: KENO_DRAW_SIZE }, (_, i) => {
      const angle = (i / KENO_DRAW_SIZE) * Math.PI * 2 - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        gold: i % 4 === 0,
      };
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute -top-24 -left-24 sm:-top-28 sm:-left-20 w-[390px] h-[390px] sm:w-[510px] sm:h-[510px] lg:w-[560px] lg:h-[560px] -z-10 opacity-[0.46] dark:opacity-[0.58]"
    >
      <svg viewBox="0 0 520 520" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="astrolabeCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.09" />
            <stop offset="62%" stopColor="currentColor" stopOpacity="0.025" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle
          cx="260"
          cy="260"
          r="242"
          fill="url(#astrolabeCore)"
          className="text-teal-500 dark:text-[#36D6D0]"
        />

        {/* Slowly rotating outer dial with exactly 56 precision ticks */}
        <g className="animate-astrolabe-slow" style={{ transformOrigin: '260px 260px' }}>
          <circle
            cx="260"
            cy="260"
            r="238"
            fill="none"
            className="stroke-slate-400/35 dark:stroke-white/[0.13]"
            strokeWidth="1"
          />
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1.toFixed(1)}
              y1={t.y1.toFixed(1)}
              x2={t.x2.toFixed(1)}
              y2={t.y2.toFixed(1)}
              className={
                t.major
                  ? 'stroke-teal-600/70 dark:stroke-[#4AE3DD]/75'
                  : 'stroke-slate-400/40 dark:stroke-white/[0.17]'
              }
              strokeWidth={t.major ? '1.8' : '0.9'}
            />
          ))}
          <circle cx="260" cy="22" r="4.5" className="fill-teal-600 dark:fill-[#4AE3DD]" />
          <circle cx="260" cy="22" r="11" className="fill-teal-500/22 dark:fill-[#36D6D0]/24" />
          <circle cx="260" cy="498" r="3" className="fill-amber-600/80 dark:fill-[#E4C98F]/85" />
        </g>

        {/* Counter-rotating harmonic ring with subtle arcs */}
        <g className="animate-astrolabe-reverse" style={{ transformOrigin: '260px 260px' }}>
          <circle
            cx="260"
            cy="260"
            r="186"
            fill="none"
            className="stroke-amber-600/32 dark:stroke-[#D8BD83]/32"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <path
            d="M 260 66 A 194 194 0 0 1 428 163"
            fill="none"
            className="stroke-teal-600/45 dark:stroke-[#36D6D0]/50"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 260 454 A 194 194 0 0 1 92 357"
            fill="none"
            className="stroke-amber-600/40 dark:stroke-[#E4C98F]/45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="446" cy="260" r="3.6" className="fill-amber-600 dark:fill-[#E4C98F]" />
          <circle cx="446" cy="260" r="9" className="fill-amber-500/20 dark:fill-[#E4C98F]/20" />
        </g>

        {/* 16 harmonic stars symbolizing the 16 drawn numbers */}
        <g className="animate-astrolabe-slow" style={{ transformOrigin: '260px 260px' }}>
          {drawnStars.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x.toFixed(1)}
              cy={s.y.toFixed(1)}
              r={s.gold ? 2.6 : 1.7}
              className={
                s.gold
                  ? 'fill-amber-600/65 dark:fill-[#E4C98F]/75'
                  : 'fill-teal-600/45 dark:fill-[#4AE3DD]/55'
              }
            />
          ))}
        </g>

        {/* Inner compass ring */}
        <circle
          cx="260"
          cy="260"
          r="112"
          fill="none"
          className="stroke-slate-400/22 dark:stroke-white/[0.09]"
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
};
