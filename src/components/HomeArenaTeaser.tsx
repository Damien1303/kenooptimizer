import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Swords, Trophy } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { KenoBall } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  type ArenaSimulationResult,
  type ArenaStrategyKey,
  generateBalancedReferenceGrid,
  runArenaSimulation,
} from '@/src/lib/arenaEngine';
import { formatNumberFr, getMatchProbabilities } from '@/src/lib/kenoMath';

const STRATEGY_LABEL: Record<ArenaStrategyKey | 'tie', string> = {
  player: 'Votre grille',
  random: 'Flash aléatoire',
  balanced: 'Grille équilibrée',
  tie: 'Ex æquo',
};

export const HomeArenaTeaser: React.FC = () => {
  const { navigate, theme } = useKeno();
  const [grid, setGrid] = useState<number[]>(() => [4, 12, 19, 27, 34, 43, 51]);
  const [result, setResult] = useState<ArenaSimulationResult>(() =>
    runArenaSimulation({
      playerGrid: [4, 12, 19, 27, 34, 43, 51],
      drawsCount: 365,
      stake: 2,
      useMultiplier: false,
    }),
  );

  const runQuickDuel = (newGrid?: number[]) => {
    const active = newGrid ?? grid;
    setResult(
      runArenaSimulation({
        playerGrid: active,
        drawsCount: 365,
        stake: 2,
        useMultiplier: false,
      }),
    );
  };

  const handleShuffleAndRun = () => {
    const fresh = generateBalancedReferenceGrid(7);
    setGrid(fresh);
    runQuickDuel(fresh);
  };

  const isDark = theme === 'dark';

  const chart = useMemo(() => {
    const w = 520;
    const h = 156;
    const padX = 16;
    const padY = 18;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const steps = result.steps;
    const maxAbs = Math.max(
      4,
      ...steps.flatMap((s) => [
        Math.abs(s.playerCumulHits - s.expectedCumulHits),
        Math.abs(s.randomCumulHits - s.expectedCumulHits),
        Math.abs(s.balancedCumulHits - s.expectedCumulHits),
      ]),
    );
    const yBound = Math.ceil(maxAbs * 1.15);
    const stride = Math.max(1, Math.floor(steps.length / 120));

    const toPath = (picker: (s: (typeof steps)[number]) => number) => {
      let d = '';
      for (let i = 0; i < steps.length; i++) {
        if (i !== 0 && i !== steps.length - 1 && i % stride !== 0) continue;
        const x = (padX + (i / Math.max(1, steps.length - 1)) * innerW).toFixed(1);
        const y = (padY + innerH / 2 - (picker(steps[i]) / yBound) * (innerH / 2)).toFixed(1);
        d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      }
      return d;
    };

    const playerPath = toPath((s) => s.playerCumulHits - s.expectedCumulHits);
    const lastX = (padX + innerW).toFixed(1);
    const midY = padY + innerH / 2;
    const playerAreaPath = playerPath ? `${playerPath} L ${lastX} ${midY} L ${padX} ${midY} Z` : '';

    return {
      w,
      h,
      padX,
      padY,
      innerH,
      midY,
      playerPath,
      playerAreaPath,
      randomPath: toPath((s) => s.randomCumulHits - s.expectedCumulHits),
      balancedPath: toPath((s) => s.balancedCumulHits - s.expectedCumulHits),
    };
  }, [result]);

  const bestProb = getMatchProbabilities(result.gridSize).find(
    (r) => r.matches === result.summaries.player.bestMatch,
  );

  return (
    <section className="glass-panel rounded-[24px] p-6 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Pitch & Controls */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-[#D8BD83]">
              <Swords className="w-4 h-4" />
              <span>Nouveau · Duel Express 365 tirages</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] leading-tight text-balance">
              1 an de Keno simulé en 1 clic.
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
              Faites courir cette grille face à un Flash aléatoire renouvelé chaque soir et une grille
              équilibrée sur 365 tirages identiques. Observez la vraie courbe de variance en direct.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {grid.map((n) => (
              <KenoBall key={n} number={n} variant="teal" size="sm" />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => runQuickDuel()}
              className="glass-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Relancer 365 tirages</span>
            </button>
            <button
              type="button"
              onClick={handleShuffleAndRun}
              className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Changer la grille</span>
            </button>
          </div>

          <div>
            <a
              href="/arene"
              onMouseEnter={() => prefetchRoute('/arene')}
              onFocus={() => prefetchRoute('/arene')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/arene');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] transition-colors"
            >
              <span>Ouvrir le Laboratoire complet (jusqu&apos;à 3 650 tirages &amp; CSV)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>

        {/* Right Live Mini Race Card */}
        <div className="lg:col-span-7 glass-surface rounded-[20px] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-[#F4F7FA]">
              <Trophy className="w-4 h-4 text-amber-600 dark:text-[#D8BD83]" />
              <span>Vainqueur de ce duel : {STRATEGY_LABEL[result.winner]}</span>
            </div>
            <span className="font-mono tabular-nums text-slate-600 dark:text-[#9AA8B8]">
              Record joueur : {result.summaries.player.bestMatch}/{result.gridSize}
              {bestProb?.oddsOneIn ? ` (1/${formatNumberFr(bestProb.oddsOneIn, 0)})` : ''}
            </span>
          </div>

          <div className="studio-tray rounded-2xl p-2.5 sm:p-3">
            <svg
              viewBox={`0 0 ${chart.w} ${chart.h}`}
              className="w-full h-auto block"
              role="img"
              aria-label="Aperçu graphique du duel sur 365 tirages"
            >
              <defs>
                <linearGradient id="arenaTeaserArea" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={isDark ? '#36D6D0' : '#0D9488'}
                    stopOpacity={isDark ? '0.28' : '0.22'}
                  />
                  <stop
                    offset="100%"
                    stopColor={isDark ? '#36D6D0' : '#0D9488'}
                    stopOpacity="0"
                  />
                </linearGradient>
                <filter id="arenaPlayerGlow" x="-5%" y="-20%" width="110%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Faint horizontal reference lines */}
              {[0.25, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1={chart.padX}
                  x2={chart.w - chart.padX}
                  y1={chart.padY + chart.innerH * ratio}
                  y2={chart.padY + chart.innerH * ratio}
                  stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'}
                  strokeWidth="1"
                />
              ))}
              <line
                x1={chart.padX}
                x2={chart.w - chart.padX}
                y1={chart.midY}
                y2={chart.midY}
                stroke={isDark ? 'rgba(255,255,255,0.26)' : 'rgba(15,23,42,0.28)'}
                strokeWidth="1"
                strokeDasharray="5 5"
              />
              {chart.playerAreaPath && (
                <path d={chart.playerAreaPath} fill="url(#arenaTeaserArea)" />
              )}
              <path
                d={chart.balancedPath}
                fill="none"
                stroke={isDark ? 'rgba(148,163,184,0.85)' : '#64748B'}
                strokeWidth="1.8"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={chart.randomPath}
                fill="none"
                stroke={isDark ? '#E4C98F' : '#B45309'}
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={chart.playerPath}
                fill="none"
                stroke={isDark ? '#4AE3DD' : '#0D9488'}
                strokeWidth="2.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                filter={isDark ? 'url(#arenaPlayerGlow)' : undefined}
              />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1 font-mono tabular-nums text-xs">
            <div className="space-y-0.5">
              <p className="font-sans font-semibold text-teal-700 dark:text-[#36D6D0]">
                Votre grille
              </p>
              <p className="text-base font-bold text-slate-900 dark:text-[#F4F7FA]">
                {result.summaries.player.totalHits} bons
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
                {result.summaries.player.highHitsCount} fois {result.highThreshold}+
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="font-sans font-semibold text-amber-700 dark:text-[#D8BD83]">
                Flash aléatoire
              </p>
              <p className="text-base font-bold text-slate-900 dark:text-[#F4F7FA]">
                {result.summaries.random.totalHits} bons
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
                {result.summaries.random.highHitsCount} fois {result.highThreshold}+
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="font-sans font-semibold text-slate-600 dark:text-slate-300">
                Grille équilibrée
              </p>
              <p className="text-base font-bold text-slate-900 dark:text-[#F4F7FA]">
                {result.summaries.balanced.totalHits} bons
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
                {result.summaries.balanced.highHitsCount} fois {result.highThreshold}+
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
            Espérance théorique identique : {formatNumberFr(result.expectedTotalHits, 1)} bons cumulés
            ({formatNumberFr(result.expectedAvgHits, 2)} / tirage) · Aucune prédiction.
          </p>
        </div>
      </div>
    </section>
  );
};
