import React, { useMemo, useState } from 'react';
import { ArrowRight, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { useKeno } from '@/src/context/KenoContext';
import { KENO_MAX_NUMBER, KENO_STAKES, binomial, formatBigIntFr } from '@/src/lib/kenoMath';

function pickEvenlySpreadPool(count: number): number[] {
  const result: number[] = [];
  const step = KENO_MAX_NUMBER / count;
  for (let i = 0; i < count; i++) {
    const candidate = Math.min(KENO_MAX_NUMBER, Math.max(1, Math.round(i * step + 1)));
    if (!result.includes(candidate)) {
      result.push(candidate);
    }
  }
  for (let n = 1; result.length < count && n <= KENO_MAX_NUMBER; n++) {
    if (!result.includes(n)) result.push(n);
  }
  return result.sort((a, b) => a - b);
}

export const HomeReducerShowcase: React.FC = () => {
  const { setReducerPool, navigate } = useKeno();

  const [poolSize, setPoolSize] = useState<number>(16);
  const [gridSize, setGridSize] = useState<number>(7);
  const [targetGrids, setTargetGrids] = useState<number>(15);
  const [stake, setStake] = useState<number>(2);
  const [multiplier, setMultiplier] = useState<boolean>(false);

  const safeGridSize = Math.min(gridSize, poolSize);
  const integralCombos = useMemo(
    () => binomial(poolSize, safeGridSize),
    [poolSize, safeGridSize],
  );

  const unitCost = multiplier ? stake * 2 : stake;
  const maxPossibleGrids = integralCombos > 250n ? 250 : Number(integralCombos);
  const effectiveReducedGrids = Math.min(targetGrids, maxPossibleGrids);
  const reducedCost = effectiveReducedGrids * unitCost;
  const integralCostBigInt = integralCombos * BigInt(unitCost);

  const reductionRatioPct = useMemo(() => {
    if (integralCombos <= 0n || BigInt(effectiveReducedGrids) >= integralCombos) return 0;
    const saved = ((integralCombos - BigInt(effectiveReducedGrids)) * 10000n) / integralCombos;
    return Number(saved) / 100;
  }, [integralCombos, effectiveReducedGrids]);

  const handleOpenInReducer = () => {
    setReducerPool(pickEvenlySpreadPool(poolSize));
    navigate('/reducteur');
  };

  return (
    <section
      aria-labelledby="home-comparator-title"
      className="glass-panel rounded-[24px] p-6 sm:p-8 lg:p-10 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-[#D8BD83]">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Comparateur Jeu Intégral vs Réducteur Keno</span>
          </div>
          <h2
            id="home-comparator-title"
            className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] text-balance"
          >
            Mesurez l&apos;impact du réducteur sur votre budget en temps réel
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">
            Choisissez votre ensemble de numéros favoris, la taille de grille et votre mise pour
            comparer le jeu intégral mathématique à une réduction optimisée.
          </p>
        </div>

        <button
          type="button"
          onMouseEnter={() => prefetchRoute('/reducteur')}
          onFocus={() => prefetchRoute('/reducteur')}
          onClick={handleOpenInReducer}
          className="glass-btn-primary self-start lg:self-auto inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Réduire ces {poolSize} numéros</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-5">
          {/* Pool size slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label
                htmlFor="home-pool-slider"
                className="font-medium text-slate-800 dark:text-[#F4F7FA]"
              >
                Ensemble de numéros choisis
              </label>
              <span className="font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums">
                {poolSize} numéros
              </span>
            </div>
            <input
              id="home-pool-slider"
              type="range"
              min={8}
              max={28}
              value={poolSize}
              onChange={(e) => setPoolSize(Number(e.target.value))}
              className="keno-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-[#9AA8B8]">
              <span>8 n°</span>
              <span>18 n°</span>
              <span>28 n°</span>
            </div>
          </div>

          {/* Grid size & reduced target */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="home-grid-size-slider"
                  className="font-medium text-slate-800 dark:text-[#F4F7FA]"
                >
                  Numéros par grille
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-[#F4F7FA] tabular-nums">
                  {safeGridSize} n°
                </span>
              </div>
              <input
                id="home-grid-size-slider"
                type="range"
                min={4}
                max={10}
                value={safeGridSize}
                onChange={(e) => setGridSize(Number(e.target.value))}
                className="keno-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="home-target-grids-slider"
                  className="font-medium text-slate-800 dark:text-[#F4F7FA]"
                >
                  Grilles réduites souhaitées
                </label>
                <span className="font-mono font-semibold text-amber-700 dark:text-[#D8BD83] tabular-nums">
                  {effectiveReducedGrids} grilles
                </span>
              </div>
              <input
                id="home-target-grids-slider"
                type="range"
                min={5}
                max={50}
                step={5}
                value={targetGrids}
                onChange={(e) => setTargetGrids(Number(e.target.value))}
                className="keno-slider keno-slider-gold"
              />
            </div>
          </div>

          {/* Stake & Multiplicateur */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5" role="group" aria-label="Mise par grille">
              <span className="text-xs text-slate-600 dark:text-[#9AA8B8] mr-1">Mise :</span>
              {KENO_STAKES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStake(s)}
                  aria-pressed={stake === s}
                  className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    stake === s
                      ? 'bg-teal-600 text-white dark:bg-[#36D6D0] dark:text-[#080B12]'
                      : 'glass-btn-secondary'
                  }`}
                >
                  {s} €
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-[#F4F7FA] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={multiplier}
                onChange={(e) => setMultiplier(e.target.checked)}
                className="w-4 h-4 accent-amber-600 dark:accent-[#D8BD83] cursor-pointer"
              />
              <span>Option Multiplicateur (×2 mise)</span>
            </label>
          </div>
        </div>

        {/* Comparison Cards */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass-surface rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-500 dark:text-[#9AA8B8]">
              Sans réduction (Jeu intégral)
            </p>
            <div>
              <p className="text-2xl sm:text-3xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums break-all">
                {formatBigIntFr(integralCombos)}
              </p>
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8] mt-0.5">
                grilles C({poolSize}, {safeGridSize})
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-600 dark:text-[#9AA8B8]">
              Budget intégral :{' '}
              <strong className="font-mono text-slate-900 dark:text-[#F4F7FA] tabular-nums">
                {formatBigIntFr(integralCostBigInt)} €
              </strong>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl p-5 space-y-3 border border-teal-500/40 dark:border-[#36D6D0]/40 bg-gradient-to-br from-teal-500/[0.09] via-white/80 to-amber-400/[0.08] dark:from-[#36D6D0]/[0.14] dark:via-[#122033]/85 dark:to-[#D8BD83]/[0.08] shadow-[0_16px_36px_-18px_rgba(13,148,136,0.3),inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[0_18px_42px_-18px_rgba(54,214,208,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-teal-700 dark:text-[#36D6D0]">
                Avec Réducteur Keno Optimizer
              </p>
              {reductionRatioPct > 0 && (
                <span className="font-mono text-[11px] font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums">
                  −{reductionRatioPct.toFixed(1)} %
                </span>
              )}
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums">
                {effectiveReducedGrids} grilles
              </p>
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8] mt-0.5">
                optimisées sur les paires ({unitCost} €/grille)
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-600 dark:text-[#9AA8B8]">
              Budget maîtrisé :{' '}
              <strong className="font-mono text-amber-700 dark:text-[#D8BD83] tabular-nums">
                {reducedCost.toLocaleString('fr-FR')} €
              </strong>
            </div>
          </div>

          <div className="sm:col-span-2 flex items-start gap-2.5 text-xs text-slate-600 dark:text-[#9AA8B8] pt-1">
            <ShieldCheck
              className="w-4 h-4 text-teal-600 dark:text-[#36D6D0] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              La réduction limite le budget tout en diversifiant la couverture des paires, mais ne
              garantit aucun gain : chaque tirage reste aléatoire et indépendant.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
