import React, { useId, useState } from 'react';
import { useKeno } from '@/src/context/KenoContext';

interface BarDatum {
  label: string;
  value: number;
  subLabel?: string;
}

export const SimpleBarChart: React.FC<{
  data: BarDatum[];
  accent?: 'teal' | 'gold';
  unit?: string;
  height?: number;
}> = ({ data, accent = 'teal', unit = '', height = 190 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="w-full studio-tray rounded-[18px] p-3.5 sm:p-4 space-y-2.5">
      <div
        className="relative flex items-end gap-2 sm:gap-3 pt-8 pb-2 border-b border-slate-300/70 dark:border-white/[0.1]"
        style={{ height }}
      >
        {/* Subtle horizontal calibration hairlines */}
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <div
            key={t}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-slate-300/55 dark:border-white/[0.07]"
            style={{ bottom: `calc(0.5rem + (100% - 2.5rem) * ${t})` }}
          />
        ))}

        {data.map((d, idx) => {
          const pct = Math.max(4, (d.value / maxVal) * 100);
          const isHovered = hoveredIdx === idx;
          const isDimmed = hoveredIdx !== null && !isHovered;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 h-full flex flex-col items-center justify-end group relative cursor-default z-[1]"
            >
              {isHovered && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-xl bg-slate-900/95 dark:bg-[#142235]/95 backdrop-blur-md border border-slate-700/80 dark:border-white/25 text-[11px] font-mono tabular-nums text-[#F4F7FA] whitespace-nowrap shadow-xl pointer-events-none">
                  {d.label} : {d.value.toLocaleString('fr-FR')}
                  {unit}
                  {d.subLabel ? ` (${d.subLabel})` : ''}
                </div>
              )}
              <div
                className={`relative w-full max-w-[44px] rounded-t-xl border-t-2 border-x transition-all duration-200 motion-reduce:transition-none ${
                  isDimmed ? 'opacity-45' : 'opacity-100'
                } ${
                  accent === 'gold'
                    ? isHovered
                      ? 'bg-gradient-to-t from-amber-600/85 via-amber-500/90 to-amber-300 border-amber-100 dark:from-[#B08D47]/70 dark:via-[#D8BD83]/85 dark:to-[#FAF0D7] dark:border-white/70 shadow-[0_0_22px_-4px_rgba(217,119,6,0.45)] dark:shadow-[0_0_24px_-4px_rgba(228,201,143,0.65)]'
                      : 'bg-gradient-to-t from-amber-600/70 to-amber-400/90 border-amber-200/80 dark:from-[#D8BD83]/28 dark:to-[#E4C98F]/85 dark:border-[#FAF0D7]/45'
                    : isHovered
                      ? 'bg-gradient-to-t from-teal-700/90 via-teal-500/90 to-teal-300 border-teal-100 dark:from-[#1EA8A3]/70 dark:via-[#36D6D0]/85 dark:to-[#B5FAF7] dark:border-white/75 shadow-[0_0_22px_-4px_rgba(13,148,136,0.48)] dark:shadow-[0_0_24px_-4px_rgba(54,214,208,0.65)]'
                      : 'bg-gradient-to-t from-teal-700/75 to-teal-500/90 border-teal-200/75 dark:from-[#36D6D0]/24 dark:to-[#4AE3DD]/85 dark:border-[#A5F6F3]/45'
                }`}
                style={{ height: `${pct}%` }}
              >
                {/* Internal vertical optical highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-1 left-[18%] w-[18%] rounded-full bg-white/25 dark:bg-white/20"
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        {data.map((d, idx) => (
          <div
            key={d.label}
            className={`flex-1 text-center text-[11px] font-mono tabular-nums truncate transition-colors ${
              hoveredIdx === idx
                ? accent === 'gold'
                  ? 'text-amber-800 dark:text-[#E4C98F] font-semibold'
                  : 'text-teal-800 dark:text-[#4AE3DD] font-semibold'
                : 'text-slate-600 dark:text-[#9AA8B8]'
            }`}
          >
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
};

interface LinePoint {
  label: string;
  value: number;
}

export const InteractiveLineChart: React.FC<{
  points: LinePoint[];
  valueLabel: string;
  accent?: 'teal' | 'gold';
}> = ({ points, valueLabel, accent = 'teal' }) => {
  const { theme } = useKeno();
  const isDark = theme === 'dark';
  const uid = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-48 studio-tray rounded-[18px] flex items-center justify-center text-sm text-slate-500 dark:text-[#9AA8B8]">
        Aucune donnée à afficher.
      </div>
    );
  }

  const width = 680;
  const height = 210;
  const padX = 40;
  const padY = 22;
  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal || 1;

  const coords = points.map((p, i) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (i / (points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((p.value - minVal) / span) * (height - padY * 2);
    return { x, y, ...p };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x},${height - padY} L ${coords
          .map((c) => `${c.x},${c.y}`)
          .join(' L ')} L ${coords[coords.length - 1].x},${height - padY} Z`
      : '';

  const strokeColor =
    accent === 'gold'
      ? isDark
        ? '#E4C98F'
        : '#B45309'
      : isDark
        ? '#4AE3DD'
        : '#0F766E';
  const fillStop =
    accent === 'gold'
      ? isDark
        ? 'rgba(228,201,143,0.28)'
        : 'rgba(180,83,9,0.2)'
      : isDark
        ? 'rgba(74,227,221,0.28)'
        : 'rgba(15,118,110,0.2)';
  const haloColor =
    accent === 'gold'
      ? isDark
        ? 'rgba(228,201,143,0.28)'
        : 'rgba(180,83,9,0.2)'
      : isDark
        ? 'rgba(74,227,221,0.28)'
        : 'rgba(15,118,110,0.2)';

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;
  const displayPoint = activePoint ?? coords[coords.length - 1];

  return (
    <div className="w-full studio-tray rounded-[18px] p-3.5 sm:p-4 space-y-2.5">
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 overflow-visible"
          role="img"
          aria-label={valueLabel}
        >
          <defs>
            <linearGradient id={`area-${accent}-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fillStop} />
              <stop offset="100%" stopColor="rgba(8,11,18,0)" />
            </linearGradient>
            {isDark && (
              <filter id={`glow-${accent}-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            )}
          </defs>

          {[0, 0.5, 1].map((t) => {
            const y = height - padY - t * (height - padY * 2);
            const labelVal = Math.round(minVal + t * span);
            return (
              <g key={t}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-300/80 dark:text-white/10"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-600 dark:fill-[#9AA8B8] text-[10px] font-mono tabular-nums"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill={`url(#area-${accent}-${uid})`} />}

          {activePoint && (
            <line
              x1={activePoint.x}
              y1={padY - 6}
              x2={activePoint.x}
              y2={height - padY}
              stroke={strokeColor}
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.55"
            />
          )}

          {coords.length > 1 && (
            <polyline
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.25"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polyline}
              filter={isDark ? `url(#glow-${accent}-${uid})` : undefined}
            />
          )}

          {coords.map((c, idx) => {
            const isHovered = hoverIdx === idx;
            return (
              <g key={`${c.label}-${idx}`}>
                {isHovered && (
                  <circle cx={c.x} cy={c.y} r={11} fill={haloColor} />
                )}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isHovered ? 5 : points.length > 40 ? 2 : 3.25}
                  fill={isHovered ? (isDark ? '#FFFFFF' : '#FFFFFF') : strokeColor}
                  stroke={isHovered ? strokeColor : 'none'}
                  strokeWidth={isHovered ? 2.5 : 0}
                  className="transition-all duration-150 motion-reduce:transition-none"
                />
                <rect
                  x={c.x - Math.max(6, (width - padX * 2) / Math.max(1, points.length) / 2)}
                  y={0}
                  width={Math.max(12, (width - padX * 2) / Math.max(1, points.length))}
                  height={height}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-700 dark:text-[#F4F7FA] border-t border-slate-200/70 dark:border-white/[0.08] pt-2.5 px-1">
          <span className="truncate">
            {activePoint ? `Date : ${displayPoint.label}` : `Dernier : ${displayPoint.label}`}
          </span>
          <span
            className={`font-semibold shrink-0 ${
              accent === 'gold'
                ? 'text-amber-700 dark:text-[#E4C98F]'
                : 'text-teal-700 dark:text-[#4AE3DD]'
            }`}
          >
            {valueLabel} : {displayPoint.value.toLocaleString('fr-FR')}
          </span>
        </div>
      </div>
    </div>
  );
};

