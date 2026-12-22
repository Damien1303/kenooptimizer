import React, { useMemo, useState } from 'react';
import { Activity, CalendarCheck, Play, RefreshCw, ShieldAlert } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { SimpleBarChart } from '@/src/components/Charts';
import { useKeno } from '@/src/context/KenoContext';
import {
  KENO_DRAW_SIZE,
  KENO_MAX_NUMBER,
  formatNumberFr,
  getMatchProbabilities,
} from '@/src/lib/kenoMath';
import type { KenoDraw } from '@/src/types/keno';

interface SimulationSummary {
  iterations: number;
  counts: number[];
  bestMatch: number;
  totalHits: number;
  fourPlusCount: number;
}

function runMonteCarloSimulation(grid: number[], iterations: number): SimulationSummary {
  const k = grid.length;
  const counts = new Array<number>(k + 1).fill(0);
  const inGrid = new Uint8Array(KENO_MAX_NUMBER + 1);
  for (const num of grid) {
    inGrid[num] = 1;
  }

  const deck = new Uint8Array(KENO_MAX_NUMBER);
  for (let i = 0; i < KENO_MAX_NUMBER; i++) {
    deck[i] = i + 1;
  }

  let bestMatch = 0;
  let totalHits = 0;
  let fourPlusCount = 0;

  for (let sim = 0; sim < iterations; sim++) {
    let matches = 0;
    // Partial Fisher-Yates on first 16 slots
    for (let i = 0; i < KENO_DRAW_SIZE; i++) {
      const j = i + Math.floor(Math.random() * (KENO_MAX_NUMBER - i));
      const picked = deck[j];
      deck[j] = deck[i];
      deck[i] = picked;
      if (inGrid[picked] === 1) {
        matches++;
      }
    }
    counts[matches]++;
    totalHits += matches;
    if (matches > bestMatch) bestMatch = matches;
    if (matches >= 4) fourPlusCount++;
  }

  return {
    iterations,
    counts,
    bestMatch,
    totalHits,
    fourPlusCount,
  };
}

interface BacktestSummary {
  totalDraws: number;
  counts: number[];
  bestMatch: number;
  bestDates: string[];
  fourPlusCount: number;
  avgHits: number;
}

function computeHistoricalBacktest(grid: number[], draws: KenoDraw[]): BacktestSummary {
  const k = grid.length;
  const counts = new Array<number>(k + 1).fill(0);
  const inGrid = new Uint8Array(KENO_MAX_NUMBER + 1);
  for (const num of grid) {
    inGrid[num] = 1;
  }

  let bestMatch = 0;
  let bestDates: string[] = [];
  let totalHits = 0;
  let fourPlusCount = 0;

  for (const draw of draws) {
    let matches = 0;
    for (const n of draw.numbers) {
      if (n >= 1 && n <= KENO_MAX_NUMBER && inGrid[n] === 1) {
        matches++;
      }
    }
    counts[matches]++;
    totalHits += matches;
    if (matches >= 4) fourPlusCount++;

    if (matches > bestMatch) {
      bestMatch = matches;
      bestDates = [draw.date];
    } else if (matches === bestMatch && bestDates.length < 3) {
      bestDates.push(draw.date);
    }
  }

  return {
    totalDraws: draws.length,
    counts,
    bestMatch,
    bestDates,
    fourPlusCount,
    avgHits: draws.length > 0 ? totalHits / draws.length : 0,
  };
}

export const AnalyzerBacktestSection: React.FC<{ grid: number[] }> = ({ grid }) => {
  const { historyDraws, navigate } = useKeno();
  const [simIterations, setSimIterations] = useState<1000 | 10000>(1000);
  const [simNonce, setSimNonce] = useState<number>(0);

  const gridKey = grid.join('-');
  const k = grid.length;

  const probabilities = useMemo(() => getMatchProbabilities(k), [k]);

  const simulation = useMemo(
    () => {
      void gridKey;
      void simNonce;
      return runMonteCarloSimulation(grid, simIterations);
    },
    [grid, gridKey, simIterations, simNonce],
  );

  const backtest = useMemo(() => {
    if (historyDraws.length === 0) return null;
    return computeHistoricalBacktest(grid, historyDraws);
  }, [grid, historyDraws]);

  const expectedAvgHits = (k * KENO_DRAW_SIZE) / KENO_MAX_NUMBER;

  return (
    <div className="space-y-6">
      {/* Monte-Carlo Simulator */}
      <section className="glass-panel rounded-[24px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-[#36D6D0]">
              <Activity className="w-4 h-4" aria-hidden="true" />
              <span>Simulation Monte-Carlo indépendante</span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Tester cette grille sur {simIterations.toLocaleString('fr-FR')} tirages aléatoires
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9AA8B8]">
              Observez l&apos;écart naturel entre une série de tirages équiprobables simulés et la
              loi hypergéométrique théorique.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSimIterations(1000);
                setSimNonce((n) => n + 1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                simIterations === 1000 ? 'glass-btn-primary' : 'glass-btn-secondary'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>1 000 tirages</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSimIterations(10000);
                setSimNonce((n) => n + 1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                simIterations === 10000 ? 'glass-btn-primary' : 'glass-btn-secondary'
              }`}
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>10 000 tirages</span>
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="glass-surface kpi-accent-gold rounded-2xl p-4">
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Meilleur score simulé</p>
            <p className="text-xl font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums mt-1">
              {simulation.bestMatch} / {k} numéros
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5">
              Sur {simulation.iterations.toLocaleString('fr-FR')} tirages
            </p>
          </div>

          <div className="glass-surface kpi-accent-teal rounded-2xl p-4">
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Tirages avec 4+ numéros</p>
            <p className="text-xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-1">
              {simulation.fourPlusCount.toLocaleString('fr-FR')}{' '}
              <span className="text-sm font-normal text-slate-600 dark:text-[#9AA8B8]">
                ({formatNumberFr((simulation.fourPlusCount / simulation.iterations) * 100, 2)} %)
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5">
              Fréquence empirique observée
            </p>
          </div>

          <div className="glass-surface kpi-accent-neutral rounded-2xl p-4">
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Moyenne observée / attendue</p>
            <p className="text-xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
              {formatNumberFr(simulation.totalHits / simulation.iterations, 2)}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-[#9AA8B8]">
                / {formatNumberFr(expectedAvgHits, 2)}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5">
              Espérance mathématique : {k} × 16 / 56
            </p>
          </div>
        </div>

        {/* Chart + Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 glass-surface rounded-2xl p-4 sm:p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-700 dark:text-[#F4F7FA]">
              Distribution des correspondances simulées (0 à {k})
            </p>
            <SimpleBarChart
              data={simulation.counts.map((count, matches) => ({
                label: `${matches}/${k}`,
                value: count,
                subLabel: `${formatNumberFr((count / simulation.iterations) * 100, 1)} %`,
              }))}
              accent="teal"
              height={165}
            />
          </div>

          <div className="lg:col-span-6 overflow-x-auto studio-tray rounded-2xl p-4 sm:p-5">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 text-[11px] text-slate-600 dark:text-[#9AA8B8]">
                  <th className="py-2 pr-3 font-medium">Bons n°</th>
                  <th className="py-2 px-3 font-medium text-right">Simulés</th>
                  <th className="py-2 px-3 font-medium text-right">Observé</th>
                  <th className="py-2 pl-3 font-medium text-right">Théorie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] font-mono tabular-nums">
                {probabilities.map((row) => {
                  const count = simulation.counts[row.matches] ?? 0;
                  const obsPct = (count / simulation.iterations) * 100;
                  const theoPct = row.probability * 100;
                  return (
                    <tr
                      key={row.matches}
                      className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]"
                    >
                      <td className="py-2 pr-3 text-slate-900 dark:text-[#F4F7FA]">
                        {row.matches} / {k}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700 dark:text-[#9AA8B8]">
                        {count.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2 px-3 text-right text-teal-700 dark:text-[#36D6D0]">
                        {formatNumberFr(obsPct, 2)} %
                      </td>
                      <td className="py-2 pl-3 text-right text-slate-600 dark:text-[#9AA8B8]">
                        {formatNumberFr(theoPct, 2)} %
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Historical CSV Backtest */}
      <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-[#D8BD83]">
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              <span>Backtest sur vos tirages historiques CSV</span>
            </div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Performance passée de cette grille complète
            </h2>
          </div>

          {backtest && (
            <span className="text-xs font-mono text-slate-600 dark:text-[#9AA8B8] tabular-nums">
              {backtest.totalDraws.toLocaleString('fr-FR')} tirages analysés
            </span>
          )}
        </div>

        {!backtest ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-600 dark:text-[#9AA8B8]">
            <p>
              Importez un fichier CSV de tirages FDJ dans le module Statistiques pour mesurer le
              nombre exact de correspondances passées de votre grille complète (aucune valeur
              prédictive).
            </p>
            <button
              type="button"
              onMouseEnter={() => prefetchRoute('/statistiques')}
              onFocus={() => prefetchRoute('/statistiques')}
              onClick={() => navigate('/statistiques')}
              className="glass-btn-secondary self-start sm:self-center px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Importer un CSV
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="glass-panel kpi-accent-gold rounded-2xl p-4">
                <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Record historique</p>
                <p className="text-xl font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums mt-1">
                  {backtest.bestMatch} / {k} numéros
                </p>
                <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5 truncate">
                  {backtest.bestDates.length > 0
                    ? `Ex. ${backtest.bestDates.join(', ')}`
                    : '—'}
                </p>
              </div>

              <div className="glass-panel kpi-accent-teal rounded-2xl p-4">
                <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Tirages avec 4+ numéros</p>
                <p className="text-xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-1">
                  {backtest.fourPlusCount.toLocaleString('fr-FR')}{' '}
                  <span className="text-sm font-normal text-slate-600 dark:text-[#9AA8B8]">
                    ({formatNumberFr((backtest.fourPlusCount / backtest.totalDraws) * 100, 2)} %)
                  </span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5">
                  Sur l&apos;historique importé
                </p>
              </div>

              <div className="glass-panel kpi-accent-neutral rounded-2xl p-4">
                <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Moyenne historique</p>
                <p className="text-xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                  {formatNumberFr(backtest.avgHits, 2)} numéros
                </p>
                <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5">
                  Théorie : {formatNumberFr(expectedAvgHits, 2)} par tirage
                </p>
              </div>
            </div>

            <SimpleBarChart
              data={backtest.counts.map((count, matches) => ({
                label: `${matches}/${k}`,
                value: count,
                subLabel: `${formatNumberFr((count / backtest.totalDraws) * 100, 1)} %`,
              }))}
              accent="gold"
              height={160}
            />

            <p className="flex items-start gap-2 text-xs text-slate-600 dark:text-[#9AA8B8]">
              <ShieldAlert
                className="w-4 h-4 text-amber-700 dark:text-[#D8BD83] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Ce backtest décrit uniquement la rencontre passée entre cette grille et vos tirages
                enregistrés. Un score passé élevé ou faible ne modifie pas les probabilités des
                tirages futurs.
              </span>
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
