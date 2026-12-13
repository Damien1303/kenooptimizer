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
    <div className="w-full space-y-2.5">
      <div
        className="relative flex items-end gap-2 sm:gap-3 pt-7 pb-2 border-b border-slate-200/80 dark:border-white/[0.08]"
        style={{ height }}
      >
        {data.map((d, idx) => {
          const pct = Math.max(4, (d.value / maxVal) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 h-full flex flex-col items-center justify-end group relative cursor-default"
            >
              {isHovered && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-xl bg-slate-900/90 dark:bg-[#17263A]/95 backdrop-blur-md border border-slate-700 dark:border-white/20 text-[11px] font-mono tabular-nums text-[#F4F7FA] whitespace-nowrap shadow-xl pointer-events-none">
                  {d.label} : {d.value.toLocaleString('fr-FR')}
                  {unit}
                  {d.subLabel ? ` (${d.subLabel})` : ''}
                </div>
              )}
              <div
                className={`w-full max-w-[44px] rounded-t-xl border-t border-x transition-all duration-200 ${
                  accent === 'gold'
                    ? isHovered
                      ? 'bg-gradient-to-t from-amber-500/80 to-amber-400 border-amber-300 dark:from-[#D8BD83]/65 dark:to-[#E9D3A3] dark:border-white/40 shadow-[0_0_16px_-4px_rgba(216,189,131,0.5)]'
                      : 'bg-gradient-to-t from-amber-600/75 to-amber-400/90 border-amber-300/60 dark:from-[#D8BD83]/35 dark:to-[#D8BD83]/85 dark:border-white/20'
                    : isHovered
                      ? 'bg-gradient-to-t from-teal-600/85 to-teal-400 border-teal-300 dark:from-[#36D6D0]/65 dark:to-[#6EE7E2] dark:border-white/45 shadow-[0_0_16px_-4px_rgba(54,214,208,0.5)]'
                      : 'bg-gradient-to-t from-teal-700/75 to-teal-500/85 border-teal-400/50 dark:from-[#36D6D0]/30 dark:to-[#36D6D0]/85 dark:border-white/20'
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
            className="flex-1 text-center text-[11px] font-mono tabular-nums text-slate-600 dark:text-[#9AA8B8] truncate"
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
      <div className="h-48 flex items-center justify-center text-sm text-slate-500 dark:text-[#9AA8B8]">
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

  const strokeColor = accent === 'gold' ? '#D8BD83' : '#36D6D0';
  const fillStop = accent === 'gold' ? 'rgba(216,189,131,0.22)' : 'rgba(54,214,208,0.22)';

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <div className="w-full space-y-2.5">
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
              <stop offset="100%" stopColor="rgba(8,11,18,0)" />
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
                  className="text-slate-300/80 dark:text-white/10"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 6}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-[#9AA8B8] text-[10px] font-mono"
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
              strokeWidth="2"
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
          <div className="mt-1 flex items-center justify-between text-xs font-mono tabular-nums text-slate-800 dark:text-[#F4F7FA] glass-surface rounded-xl px-3.5 py-2">
            <span>Date : {activePoint.label}</span>
            <span className="text-teal-700 dark:text-[#36D6D0] font-semibold">
              {valueLabel} : {activePoint.value.toLocaleString('fr-FR')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
