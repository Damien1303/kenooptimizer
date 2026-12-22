import React, { useMemo, useState } from 'react';
import { Flame, Layers, SearchCheck, Snowflake } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { useKeno } from '@/src/context/KenoContext';
import type { NumberStat } from '@/src/types/keno';

export const Heatmap56Board: React.FC<{ numberStats: NumberStat[] }> = ({ numberStats }) => {
  const { setReducerPool, sendGridToAnalyzer, navigate } = useKeno();
  const [selectedPool, setSelectedPool] = useState<number[]>([]);

  const { byNum, minCount, maxCount } = useMemo(() => {
    const map = new Map<number, NumberStat>();
    let minC = Number.POSITIVE_INFINITY;
    let maxC = 0;
    for (const row of numberStats) {
      map.set(row.num, row);
      if (row.count < minC) minC = row.count;
      if (row.count > maxC) maxC = row.count;
    }
    return {
      byNum: map,
      minCount: minC === Number.POSITIVE_INFINITY ? 0 : minC,
      maxCount: maxC,
    };
  }, [numberStats]);

  const selectedSet = useMemo(() => new Set(selectedPool), [selectedPool]);

  const toggleNum = (num: number) => {
    setSelectedPool((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b),
    );
  };

  const selectTopHot = () => {
    const top = [...numberStats]
      .sort((a, b) => b.count - a.count || a.num - b.num)
      .slice(0, 16)
      .map((r) => r.num)
      .sort((a, b) => a - b);
    setSelectedPool(top);
  };

  const selectMostAbsent = () => {
    const top = [...numberStats]
      .sort((a, b) => (b.lastSeenDrawsAgo ?? 999999) - (a.lastSeenDrawsAgo ?? 999999) || a.num - b.num)
      .slice(0, 16)
      .map((r) => r.num)
      .sort((a, b) => a - b);
    setSelectedPool(top);
  };

  const span = Math.max(1, maxCount - minCount);

  return (
    <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
            Carte thermique des 56 numéros
          </h2>
          <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
            Cliquez sur des numéros pour composer une sélection puis l&apos;envoyer vers le
            Réducteur ou l&apos;Analyseur (observation descriptive uniquement).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={selectTopHot}
            className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-[#D8BD83]" aria-hidden="true" />
            <span>Top 16 fréquents</span>
          </button>
          <button
            type="button"
            onClick={selectMostAbsent}
            className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium cursor-pointer"
          >
            <Snowflake className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" aria-hidden="true" />
            <span>Top 16 en retard</span>
          </button>
          {selectedPool.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedPool([])}
              className="text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA] underline underline-offset-4 px-1.5 cursor-pointer"
            >
              Effacer ({selectedPool.length})
            </button>
          )}
        </div>
      </div>

      {/* 56-number Heatmap Grid */}
      <div className="studio-tray rounded-[18px] p-2.5 sm:p-3.5">
        <div className="grid grid-cols-7 sm:grid-cols-8 md:grid-cols-14 gap-1.5 sm:gap-2">
          {Array.from({ length: 56 }, (_, idx) => {
            const num = idx + 1;
            const stat = byNum.get(num);
            const ratio = stat ? (stat.count - minCount) / span : 0;
            const isSelected = selectedSet.has(num);

            let heatClass =
              'bg-white/80 border-slate-300/65 text-slate-700 dark:bg-[#17263A]/45 dark:border-white/10 dark:text-[#9AA8B8]';
            if (ratio >= 0.78) {
              heatClass =
                'bg-amber-400/28 border-amber-500/65 text-amber-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:bg-[#D8BD83]/28 dark:border-[#E4C98F]/65 dark:text-[#FAF0D7] dark:shadow-[inset_0_1px_0_rgba(255,248,231,0.28),0_0_16px_-8px_rgba(228,201,143,0.45)]';
            } else if (ratio >= 0.5) {
              heatClass =
                'bg-teal-500/20 border-teal-500/50 text-teal-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:bg-[#36D6D0]/22 dark:border-[#4AE3DD]/55 dark:text-[#EEFFFE] dark:shadow-[inset_0_1px_0_rgba(224,252,250,0.24)]';
            } else if (ratio >= 0.25) {
              heatClass =
                'bg-sky-500/12 border-sky-400/40 text-slate-800 dark:bg-sky-400/12 dark:border-sky-400/25 dark:text-[#DCE6F2]';
            }

            return (
              <button
                key={num}
                type="button"
                onClick={() => toggleNum(num)}
                aria-pressed={isSelected}
                title={
                  stat
                    ? `N° ${num} : ${stat.count} sorties (${stat.percentage.toFixed(1)} %) · rang #${stat.rank}`
                    : `N° ${num}`
                }
                className={`rounded-xl py-2 px-1 border text-center transition-all duration-150 hover:-translate-y-0.5 cursor-pointer motion-reduce:transition-none ${heatClass} ${
                  isSelected
                    ? 'ring-2 ring-teal-600 dark:ring-[#4AE3DD] ring-offset-1 ring-offset-transparent scale-[1.04] shadow-[0_6px_16px_-6px_rgba(13,148,136,0.45)] dark:shadow-[0_0_18px_-4px_rgba(54,214,208,0.55)]'
                    : ''
                }`}
              >
                <span className="block font-mono text-xs sm:text-sm font-bold tabular-nums leading-none">
                  {String(num).padStart(2, '0')}
                </span>
                <span className="block font-mono text-[10px] opacity-80 tabular-nums mt-1 leading-none">
                  {stat ? `${stat.percentage.toFixed(0)}%` : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend + Action Bridge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-white/[0.08] text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-[#9AA8B8]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-slate-200 dark:bg-[#17263A] border border-slate-300 dark:border-white/20" />
            Moins sortis
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-teal-500/35 border border-teal-500/60 dark:bg-[#36D6D0]/35" />
            Moyenne haute
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-400/45 border border-amber-500/70 dark:bg-[#D8BD83]/45" />
            Plus fréquents
          </span>
        </div>

        {selectedPool.length >= 4 && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedPool.length <= 10 && (
              <button
                type="button"
                onMouseEnter={() => prefetchRoute('/analyseur')}
                onClick={() => sendGridToAnalyzer(selectedPool)}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
              >
                <SearchCheck className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" aria-hidden="true" />
                <span>Analyser ({selectedPool.length} n°)</span>
              </button>
            )}
            <button
              type="button"
              onMouseEnter={() => prefetchRoute('/reducteur')}
              onClick={() => {
                setReducerPool(selectedPool);
                navigate('/reducteur');
              }}
              className="glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-semibold cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réduire ces {selectedPool.length} n°</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
