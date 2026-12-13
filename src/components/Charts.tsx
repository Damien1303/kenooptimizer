import React, { useState } from 'react';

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
    <div className="w-full space-y-2">
      <div
        className="relative flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-slate-200 dark:border-white/[0.08]"
        style={{ height }}
      >
        {data.map((d, idx) => {
          const pct = Math.max(3, (d.value / maxVal) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 h-full flex flex-col items-center justify-end group relative cursor-default"
            >
              {isHovered && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-900 border border-slate-700 dark:border-white/15 text-[11px] font-mono tabular-nums text-white whitespace-nowrap shadow-lg pointer-events-none">
                  {d.label} : {d.value.toLocaleString('fr-FR')}
                  {unit}
                  {d.subLabel ? ` (${d.subLabel})` : ''}
                </div>
              )}
              <div
                className={`w-full max-w-[44px] rounded-t-lg transition-all duration-200 ${
                  accent === 'gold'
                    ? isHovered
                      ? 'bg-amber-500 dark:bg-[#E5C158]'
                      : 'bg-gradient-to-t from-amber-600/75 to-amber-400/90 dark:from-[#B68E28]/55 dark:to-[#E5C158]/85'
                    : isHovered
                      ? 'bg-teal-600 dark:bg-teal-300'
                      : 'bg-gradient-to-t from-teal-700/80 to-teal-500/85 dark:from-teal-600/50 dark:to-teal-400/85'
                }`}
                style={{ height: `${pct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        {data.map((d) => (
          <div
            key={d.label}
            className="flex-1 text-center text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400 truncate"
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
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-slate-500">
        Aucune donnée à afficher.
      </div>
    );
  }

  const width = 680;
  const height = 210;
  const padX = 36;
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

  const strokeColor = accent === 'gold' ? '#D97706' : '#0D9488';
  const fillStop = accent === 'gold' ? 'rgba(217,119,6,0.20)' : 'rgba(13,148,136,0.20)';

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <div className="w-full space-y-2">
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 overflow-visible"
          role="img"
          aria-label={valueLabel}
        >
          <defs>
            <linearGradient id={`area-${accent}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fillStop} />
              <stop offset="100%" stopColor="rgba(6,11,22,0)" />
            </linearGradient>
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
                  className="text-slate-300 dark:text-white/10"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 6}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill={`url(#area-${accent})`} />}

          {coords.length > 1 && (
            <polyline
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polyline}
            />
          )}

          {coords.map((c, idx) => (
            <g key={`${c.label}-${idx}`}>
              <circle
                cx={c.x}
                cy={c.y}
                r={hoverIdx === idx ? 5.5 : points.length > 40 ? 2 : 3.5}
                fill={strokeColor}
                className="transition-all duration-150"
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
          ))}
        </svg>

        {activePoint && (
          <div className="mt-1 flex items-center justify-between text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-1.5">
            <span>Date : {activePoint.label}</span>
            <span className="text-teal-700 dark:text-teal-300 font-semibold">
              {valueLabel} : {activePoint.value.toLocaleString('fr-FR')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
