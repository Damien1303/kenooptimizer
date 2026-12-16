import React, { useMemo, useState } from 'react';
import { ArrowRight, Play, SearchCheck, Shuffle, Sparkles } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { KenoBall } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  KENO_DRAW_SIZE,
  KENO_MAX_NUMBER,
  KENO_MULTIPLIERS,
  analyzeGrid,
  formatNumberFr,
  getMatchProbabilities,
} from '@/src/lib/kenoMath';

const GRID_SIZES = [4, 5, 6, 7, 8, 9, 10] as const;

function pickRandomUnique(count: number, exclude = new Set<number>()): number[] {
  const pool: number[] = [];
  for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
    if (!exclude.has(n)) pool.push(n);
  }
  for (let i = 0; i < count && i < pool.length; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, count).sort((a, b) => a - b);
}

function generateFlashGrid(size: number, balanced: boolean): number[] {
  if (!balanced) {
    return pickRandomUnique(size);
  }

  let best = pickRandomUnique(size);
  let bestScore = Number.POSITIVE_INFINITY;
  const targetEven = size / 2;
  const targetLow = size / 2;

  for (let attempt = 0; attempt < 36; attempt++) {
    const candidate = attempt === 0 ? best : pickRandomUnique(size);
    const info = analyzeGrid(candidate);
    const activeDecades = info.decades.filter((d) => d.count > 0).length;
    const parityDiff = Math.abs(info.evenCount - targetEven);
    const lowDiff = Math.abs(info.lowCount - targetLow);
    const consecutivePenalty = info.consecutivePairs * 1.5;
    const decadePenalty = Math.max(0, Math.min(5, size) - activeDecades) * 2;
    const score = parityDiff + lowDiff + consecutivePenalty + decadePenalty;

    if (score < bestScore) {
      bestScore = score;
      best = candidate;
      if (score <= 0.5) break;
    }
  }

  return best;
}

interface SimulatedDraw {
  drawn: number[];
  multiplier: (typeof KENO_MULTIPLIERS)[number];
}

export const HeroInteractiveStudio: React.FC = () => {
  const { sendGridToAnalyzer, navigate } = useKeno();

  const [gridSize, setGridSize] = useState<number>(7);
  const [balancedMode, setBalancedMode] = useState<boolean>(true);
  const [grid, setGrid] = useState<number[]>(() => generateFlashGrid(7, true));
  const [simDraw, setSimDraw] = useState<SimulatedDraw | null>(null);
  const [simCount, setSimCount] = useState<number>(0);

  const analysis = useMemo(() => analyzeGrid(grid), [grid]);
  const activeDecades = useMemo(
    () => analysis.decades.filter((d) => d.count > 0).length,
    [analysis.decades],
  );
  const probRows = useMemo(() => getMatchProbabilities(gridSize), [gridSize]);

  const drawnSet = useMemo(() => new Set(simDraw?.drawn ?? []), [simDraw]);
  const gridSet = useMemo(() => new Set(grid), [grid]);

  const matchCount = useMemo(() => {
    if (!simDraw) return 0;
    return grid.filter((n) => drawnSet.has(n)).length;
  }, [grid, simDraw, drawnSet]);

  const matchedProbRow = useMemo(() => {
    if (!simDraw) return null;
    return probRows.find((r) => r.matches === matchCount) ?? null;
  }, [probRows, simDraw, matchCount]);

  const handleSizeChange = (nextSize: number) => {
    setGridSize(nextSize);
    setGrid(generateFlashGrid(nextSize, balancedMode));
    setSimDraw(null);
  };

  const handleRegenerate = (nextBalanced = balancedMode) => {
    setGrid(generateFlashGrid(gridSize, nextBalanced));
    setSimDraw(null);
  };

  const handleSwapBall = (ballToReplace: number) => {
    const exclude = new Set(grid);
    const [replacement] = pickRandomUnique(1, exclude);
    if (!replacement) return;
    setGrid((prev) =>
      prev.map((n) => (n === ballToReplace ? replacement : n)).sort((a, b) => a - b),
    );
  };

  const handleSimulateDraw = () => {
    const drawn = pickRandomUnique(KENO_DRAW_SIZE);
    const multiplier = KENO_MULTIPLIERS[Math.floor(Math.random() * KENO_MULTIPLIERS.length)];
    setSimDraw({ drawn, multiplier });
    setSimCount((c) => c + 1);
  };

  return (
    <div className="glass-panel rounded-[24px] p-5 sm:p-6 flex flex-col justify-between space-y-5">
      {/* Header + Balance Mode Switch */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 dark:border-white/[0.09] pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Sparkles
              className="w-4 h-4 text-teal-700 dark:text-[#36D6D0] shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Studio Flash &amp; Tirage 20 h
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
            Cliquez sur une boule pour la changer ou simulez un tirage
          </p>
        </div>

        <div
          role="group"
          aria-label="Mode de génération rapide"
          className="inline-flex rounded-xl p-0.5 bg-slate-900/5 dark:bg-white/[0.06] border border-slate-300/70 dark:border-white/10 text-[11px] font-semibold"
        >
          <button
            type="button"
            onClick={() => {
              setBalancedMode(true);
              handleRegenerate(true);
            }}
            className={`px-2.5 py-1 rounded-[10px] transition-colors cursor-pointer ${
              balancedMode
                ? 'bg-white dark:bg-[#17263A] text-teal-800 dark:text-[#36D6D0] shadow-sm'
                : 'text-slate-600 dark:text-[#9AA8B8] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Équilibrée
          </button>
          <button
            type="button"
            onClick={() => {
              setBalancedMode(false);
              handleRegenerate(false);
            }}
            className={`px-2.5 py-1 rounded-[10px] transition-colors cursor-pointer ${
              !balancedMode
                ? 'bg-white dark:bg-[#17263A] text-teal-800 dark:text-[#36D6D0] shadow-sm'
                : 'text-slate-600 dark:text-[#9AA8B8] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Aléatoire
          </button>
        </div>
      </div>

      {/* Grid Size Selector (4 to 10) */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600 dark:text-[#9AA8B8] shrink-0">
          Numéros :
        </span>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Taille de grille">
          {GRID_SIZES.map((sz) => {
            const active = sz === gridSize;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => handleSizeChange(sz)}
                aria-pressed={active}
                className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-600 text-white dark:bg-[#36D6D0] dark:text-[#080B12] shadow-sm'
                    : 'bg-white/70 dark:bg-white/[0.05] border border-slate-300/70 dark:border-white/10 text-slate-700 dark:text-[#9AA8B8] hover:border-teal-600/40 dark:hover:border-[#36D6D0]/45'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Spherical Keno Balls */}
      <div className="glass-surface rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {grid.map((num) => {
            const isHit = simDraw !== null && drawnSet.has(num);
            const variant = simDraw ? (isHit ? 'gold' : 'neutral') : 'teal';
            return (
              <button
                key={num}
                type="button"
                onClick={() => handleSwapBall(num)}
                title={`Remplacer le numéro ${num}`}
                aria-label={`Numéro ${num}${isHit ? ' (trouvé dans la simulation)' : ''}, cliquer pour remplacer`}
                className={`group rounded-full transition-transform duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36D6D0] cursor-pointer ${
                  isHit ? 'ring-2 ring-amber-400/70 dark:ring-[#D8BD83]/75 ring-offset-1 ring-offset-transparent' : ''
                }`}
              >
                <KenoBall number={num} size="md" variant={variant} />
              </button>
            );
          })}
        </div>

        {/* Instant Mathematical Audit Metrics */}
        <dl className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] text-center">
          <div>
            <dt className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">Somme</dt>
            <dd className="text-xs sm:text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-[#F4F7FA]">
              {analysis.sum}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">Pairs / Imp.</dt>
            <dd className="text-xs sm:text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-[#F4F7FA]">
              {analysis.evenCount} / {analysis.oddCount}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">Dizaines</dt>
            <dd className="text-xs sm:text-sm font-mono font-semibold tabular-nums text-teal-700 dark:text-[#36D6D0]">
              {activeDecades}/6
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">Écart moy.</dt>
            <dd className="text-xs sm:text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-[#F4F7FA]">
              {analysis.avgGap.toFixed(1)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Primary Interactive Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleRegenerate()}
          className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Shuffle className="w-4 h-4" aria-hidden="true" />
          <span>Nouveau Flash</span>
        </button>
        <button
          type="button"
          onClick={handleSimulateDraw}
          className="glass-btn-primary inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span>Simuler tirage 20 h</span>
        </button>
      </div>

      {/* Live Simulated 16-Number Draw Results */}
      {simDraw && (
        <div
          key={simCount}
          className="glass-surface rounded-2xl p-3.5 space-y-2.5 animate-page-enter border-amber-500/25 dark:border-[#D8BD83]/25"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Résultat simulé :{' '}
              <span className="text-amber-700 dark:text-[#D8BD83] font-mono tabular-nums">
                {matchCount} / {gridSize}
              </span>{' '}
              trouvé{matchCount > 1 ? 's' : ''}
            </span>
            <span className="font-mono font-semibold px-2 py-0.5 rounded-lg bg-amber-500/15 dark:bg-[#D8BD83]/18 text-amber-800 dark:text-[#D8BD83]">
              Mult. x{simDraw.multiplier}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5" aria-label="16 numéros du tirage simulé">
            {simDraw.drawn.map((num) => {
              const hit = gridSet.has(num);
              return (
                <span
                  key={num}
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-[11px] font-semibold tabular-nums border ${
                    hit
                      ? 'bg-amber-100 border-amber-500 text-amber-950 dark:bg-[#D8BD83]/35 dark:border-[#D8BD83] dark:text-[#FAF0D7] shadow-sm'
                      : 'bg-slate-900/5 border-slate-300/70 text-slate-600 dark:bg-white/[0.04] dark:border-white/10 dark:text-[#9AA8B8]'
                  }`}
                >
                  {String(num).padStart(2, '0')}
                </span>
              );
            })}
          </div>

          {matchedProbRow && (
            <p className="text-[11px] text-slate-600 dark:text-[#9AA8B8] leading-snug">
              Probabilité mathématique exacte de {matchCount}/{gridSize} :{' '}
              <strong className="font-mono text-slate-900 dark:text-[#F4F7FA]">
                {formatNumberFr(matchedProbRow.probability * 100, 2)} %
              </strong>{' '}
              {matchedProbRow.oddsOneIn
                ? `(1 sur ${formatNumberFr(matchedProbRow.oddsOneIn, 1)})`
                : ''}
            </p>
          )}
        </div>
      )}

      {/* Bridge to Full Tools */}
      <div className="border-t border-slate-200/80 dark:border-white/[0.09] pt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onMouseEnter={() => prefetchRoute('/analyseur')}
          onFocus={() => prefetchRoute('/analyseur')}
          onClick={() => sendGridToAnalyzer(grid)}
          className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] transition-colors cursor-pointer"
        >
          <SearchCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Envoyer dans l&apos;Analyseur</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onMouseEnter={() => prefetchRoute('/probabilites')}
          onFocus={() => prefetchRoute('/probabilites')}
          onClick={() => navigate('/probabilites')}
          className="text-slate-600 dark:text-[#9AA8B8] hover:text-slate-900 dark:hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
        >
          Loi des tirages
        </button>
      </div>
    </div>
  );
};
