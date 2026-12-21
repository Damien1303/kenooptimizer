import React, { useDeferredValue, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { NumberBoard } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  DEFAULT_FILTER_CONFIG,
  buildHistoricalFilterContext,
  describeActiveFilters,
  estimateFilterPassRate,
} from '@/src/lib/kenoFilters';
import { DECADE_RANGES, formatBigIntFr } from '@/src/lib/kenoMath';
import type { FilterConfig } from '@/src/types/keno';

const FILTER_PRESETS: {
  id: string;
  label: string;
  detail: string;
  patch: Partial<FilterConfig>;
}[] = [
  {
    id: 'balanced',
    label: 'Équilibre classique',
    detail: 'Parité, bas/haut, 3+ zones, max 2 suites',
    patch: {
      minEven: 2,
      maxEven: 6,
      minLow: 2,
      maxLow: 6,
      maxConsecutive: 2,
      minZones: 3,
      balanceMode: 'balanced',
    },
  },
  {
    id: 'spread',
    label: 'Haute dispersion',
    detail: 'Écart ≥ 3, amplitude ≥ 38, aucune suite',
    patch: {
      minGap: 3,
      minSpan: 38,
      minZones: 4,
      consecutivePresence: 'no_sequence',
      minDistinctUnits: 5,
    },
  },
  {
    id: 'primes',
    label: 'Premiers & unités',
    detail: '2+ nombres premiers, 5+ terminaisons',
    patch: {
      minPrimes: 2,
      maxPrimes: 5,
      minMult3: 1,
      minDistinctUnits: 5,
      maxSameUnit: 2,
    },
  },
];

type SelectionMode = 'mandatory' | 'excluded' | 'favorite' | 'avoid';

function parseOptionalInt(val: string): number | null {
  if (val.trim() === '') return null;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : null;
}

export const FiltresPage: React.FC = () => {
  const { filterConfig, setFilterConfig, resetFilters, allTimeStats, navigate } = useKeno();
  const [evalGridSize, setEvalGridSize] = useState<number>(7);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('mandatory');
  const [appliedVersion, setAppliedVersion] = useState<number>(0);

  const deferredFilterConfig = useDeferredValue(filterConfig);
  const deferredEvalGridSize = useDeferredValue(evalGridSize);

  const histCtx = useMemo(
    () => buildHistoricalFilterContext(allTimeStats, deferredFilterConfig),
    [allTimeStats, deferredFilterConfig],
  );

  const simulation = useMemo(
    () => estimateFilterPassRate(deferredFilterConfig, deferredEvalGridSize, histCtx, 2500),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deferredFilterConfig, deferredEvalGridSize, histCtx, appliedVersion],
  );

  const activeDescriptions = useMemo(
    () => describeActiveFilters(filterConfig),
    [filterConfig],
  );

  const handleApply = () => {
    setFilterConfig((prev) => ({ ...prev, enabled: true }));
    setAppliedVersion((v) => v + 1);
  };

  const applyPreset = (patch: Partial<FilterConfig>) => {
    setFilterConfig({
      ...DEFAULT_FILTER_CONFIG,
      ...patch,
      enabled: true,
    });
    setAppliedVersion((v) => v + 1);
  };

  const applyAndNavigate = (target: '/generateur' | '/reducteur') => {
    setFilterConfig((prev) => ({ ...prev, enabled: true }));
    navigate(target);
  };

  const handleToggleNumber = (num: number) => {
    setFilterConfig((prev) => {
      const next = { ...prev };
      const cleanFromOthers = (arr: number[]) => arr.filter((n) => n !== num);

      if (selectionMode === 'mandatory') {
        const exists = prev.mandatoryNumbers.includes(num);
        next.mandatoryNumbers = exists
          ? prev.mandatoryNumbers.filter((n) => n !== num)
          : [...prev.mandatoryNumbers, num].sort((a, b) => a - b);
        if (!exists) next.excludedNumbers = cleanFromOthers(prev.excludedNumbers);
      } else if (selectionMode === 'excluded') {
        const exists = prev.excludedNumbers.includes(num);
        next.excludedNumbers = exists
          ? prev.excludedNumbers.filter((n) => n !== num)
          : [...prev.excludedNumbers, num].sort((a, b) => a - b);
        if (!exists) {
          next.mandatoryNumbers = cleanFromOthers(prev.mandatoryNumbers);
          next.favoriteNumbers = cleanFromOthers(prev.favoriteNumbers);
        }
      } else if (selectionMode === 'favorite') {
        const exists = prev.favoriteNumbers.includes(num);
        next.favoriteNumbers = exists
          ? prev.favoriteNumbers.filter((n) => n !== num)
          : [...prev.favoriteNumbers, num].sort((a, b) => a - b);
        if (!exists) {
          next.excludedNumbers = cleanFromOthers(prev.excludedNumbers);
          next.avoidNumbers = cleanFromOthers(prev.avoidNumbers);
        }
      } else {
        const exists = prev.avoidNumbers.includes(num);
        next.avoidNumbers = exists
          ? prev.avoidNumbers.filter((n) => n !== num)
          : [...prev.avoidNumbers, num].sort((a, b) => a - b);
        if (!exists) next.favoriteNumbers = cleanFromOthers(prev.favoriteNumbers);
      }
      return next;
    });
  };

  const toggleEnding = (digit: number, listKey: 'forbiddenEndings' | 'requiredEndings') => {
    setFilterConfig((prev) => {
      const current = prev[listKey];
      const exists = current.includes(digit);
      const updated = exists
        ? current.filter((d) => d !== digit)
        : [...current, digit].sort((a, b) => a - b);
      const otherKey = listKey === 'forbiddenEndings' ? 'requiredEndings' : 'forbiddenEndings';
      return {
        ...prev,
        [listKey]: updated,
        [otherKey]: prev[otherKey].filter((d) => d !== digit),
      };
    });
  };

  const currentBoardSelected =
    selectionMode === 'mandatory'
      ? filterConfig.mandatoryNumbers
      : selectionMode === 'excluded'
        ? filterConfig.excludedNumbers
        : selectionMode === 'favorite'
          ? filterConfig.favoriteNumbers
          : filterConfig.avoidNumbers;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
            Filtres avancés
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] max-w-2xl">
            Combinez des critères numériques, mathématiques et historiques. Les règles configurées
            sont directement reliées au Générateur et au Réducteur.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-600 dark:text-[#9AA8B8]">Tester sur grille de :</span>
          <select
            value={evalGridSize}
            onChange={(e) => setEvalGridSize(Number(e.target.value))}
            aria-label="Taille de grille pour l'estimation des filtres"
            className="h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/90 border border-slate-300/80 dark:border-white/15 text-sm font-mono text-slate-900 dark:text-[#F4F7FA]"
          >
            {[4, 5, 6, 7, 8, 9, 10].map((k) => (
              <option key={k} value={k}>
                {k} numéros
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Estimation Summary */}
      <section className="glass-panel rounded-[24px] p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
              Espace total C(56, {evalGridSize})
            </p>
            <p className="text-lg sm:text-xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-0.5">
              {formatBigIntFr(simulation.totalPossibleCombinations)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
              Combinaisons conservées (estimation)
            </p>
            <p className="text-lg sm:text-xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-0.5">
              {formatBigIntFr(simulation.estimatedRetainedCombinations)}{' '}
              <span className="text-xs text-slate-600 dark:text-[#9AA8B8] font-normal">
                ({simulation.passRatePct.toFixed(2)} %)
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Combinaisons éliminées</p>
            <p className="text-lg sm:text-xl font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums mt-0.5">
              {simulation.eliminatedPct.toFixed(2)} %
            </p>
          </div>
        </div>

        {/* Visual Retention Gauge */}
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-amber-400 dark:from-[#36D6D0] dark:to-[#D8BD83] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(2, simulation.passRatePct))}%` }}
            />
          </div>
        </div>

        {/* One-Click Tactical Presets */}
        <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-[#36D6D0]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Profils tactiques en 1 clic</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {FILTER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.patch)}
                className="glass-surface glass-surface-interactive rounded-xl p-3 text-left space-y-0.5 cursor-pointer"
              >
                <span className="block text-xs font-semibold text-slate-900 dark:text-[#F4F7FA]">
                  {preset.label}
                </span>
                <span className="block text-[11px] text-slate-600 dark:text-[#9AA8B8]">
                  {preset.detail}
                </span>
              </button>
            ))}
          </div>
        </div>

        {simulation.warnings.length > 0 && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 dark:border-[#D8BD83]/40 bg-amber-50/90 dark:bg-amber-950/30 p-4 space-y-1.5"
          >
            {simulation.warnings.map((w) => (
              <div
                key={w}
                className="flex items-start gap-2.5 text-sm text-amber-900 dark:text-amber-200"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-[#D8BD83] shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleApply}
              className="glass-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Appliquer les filtres</span>
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="glass-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Réinitialiser</span>
            </button>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <a
              href="/generateur"
              onClick={(e) => {
                e.preventDefault();
                applyAndNavigate('/generateur');
              }}
              className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] font-medium cursor-pointer"
            >
              <span>Utiliser dans le générateur</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/reducteur"
              onClick={(e) => {
                e.preventDefault();
                applyAndNavigate('/reducteur');
              }}
              className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] font-medium cursor-pointer"
            >
              <span>Utiliser dans le réducteur</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Active filter explanation */}
      {activeDescriptions.length > 0 && (
        <section className="glass-surface rounded-[20px] p-5 space-y-2.5">
          <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
            Explication des filtres actifs ({activeDescriptions.length})
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-[#9AA8B8]">
            {activeDescriptions.map((desc) => (
              <li key={desc} className="flex items-center gap-2">
                <span className="text-teal-600 dark:text-[#36D6D0]">·</span>
                <span>{desc}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Section 1: Répartition numérique */}
      <section className="glass-surface rounded-[22px] p-5 sm:p-7 space-y-6">
        <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
          1. Répartition numérique
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <NumberRangeInput
            label="Somme de la grille"
            minVal={filterConfig.minSum}
            maxVal={filterConfig.maxSum}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minSum: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxSum: v }))}
            minPlaceholder="Min (ex: 120)"
            maxPlaceholder="Max (ex: 260)"
          />
          <NumberRangeInput
            label="Nombre de pairs"
            minVal={filterConfig.minEven}
            maxVal={filterConfig.maxEven}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minEven: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxEven: v }))}
            minPlaceholder="Min (0..10)"
            maxPlaceholder="Max (0..10)"
          />
          <NumberRangeInput
            label="Petits numéros (1 à 28)"
            minVal={filterConfig.minLow}
            maxVal={filterConfig.maxLow}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minLow: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxLow: v }))}
            minPlaceholder="Min (0..10)"
            maxPlaceholder="Max (0..10)"
          />
          <NumberRangeInput
            label="Écart entre numéros consécutifs"
            minVal={filterConfig.minGap}
            maxVal={filterConfig.maxGap}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minGap: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxGap: v }))}
            minPlaceholder="Écart min (1..55)"
            maxPlaceholder="Écart max (1..55)"
          />
          <NumberRangeInput
            label="Écart moyen entre numéros"
            minVal={filterConfig.minAvgGap}
            maxVal={filterConfig.maxAvgGap}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minAvgGap: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxAvgGap: v }))}
            minPlaceholder="Moy min (ex: 3)"
            maxPlaceholder="Moy max (ex: 12)"
          />
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Suites &amp; numéros consécutifs
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={filterConfig.consecutivePresence}
                onChange={(e) =>
                  setFilterConfig((p) => ({
                    ...p,
                    consecutivePresence: e.target.value as typeof p.consecutivePresence,
                  }))
                }
                aria-label="Présence de suites"
                className="h-10 px-2.5 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs text-slate-800 dark:text-[#F4F7FA]"
              >
                <option value="any">Suites : libre</option>
                <option value="no_sequence">Aucune suite</option>
                <option value="require_sequence">Au moins 1 suite</option>
              </select>
              <input
                type="number"
                min={1}
                max={10}
                value={filterConfig.maxConsecutive ?? ''}
                onChange={(e) =>
                  setFilterConfig((p) => ({
                    ...p,
                    maxConsecutive: parseOptionalInt(e.target.value),
                  }))
                }
                placeholder="Max suite (ex: 2)"
                className="h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
              />
            </div>
          </div>
        </div>

        {/* Units & Decades */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-slate-200/80 dark:border-white/[0.07] pt-5">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-800 dark:text-[#F4F7FA]">
              Répartition par unités (0–9)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 dark:text-[#9AA8B8] mb-1">
                  Max numéros de même unité
                </label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={filterConfig.maxSameUnit ?? ''}
                  onChange={(e) =>
                    setFilterConfig((p) => ({
                      ...p,
                      maxSameUnit: parseOptionalInt(e.target.value),
                    }))
                  }
                  placeholder="Ex: 2"
                  className="w-full h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-sm font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-[#9AA8B8] mb-1">
                  Min terminaisons distinctes
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={filterConfig.minDistinctUnits ?? ''}
                  onChange={(e) =>
                    setFilterConfig((p) => ({
                      ...p,
                      minDistinctUnits: parseOptionalInt(e.target.value),
                    }))
                  }
                  placeholder="Ex: 4"
                  className="w-full h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-sm font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-800 dark:text-[#F4F7FA]">
              Bornes par dizaines
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {DECADE_RANGES.map((d) => {
                const [mn, mx] = filterConfig.decadeLimits[d.key];
                const maxAllowed = d.max - d.min + 1;
                return (
                  <div
                    key={d.key}
                    className="rounded-xl bg-white/75 dark:bg-[#17263A]/45 border border-slate-200/80 dark:border-white/[0.08] p-2.5 space-y-1.5"
                  >
                    <span className="block text-[11px] font-mono text-slate-600 dark:text-[#9AA8B8]">
                      {d.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={maxAllowed}
                        value={mn}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(maxAllowed, Number(e.target.value) || 0));
                          setFilterConfig((p) => ({
                            ...p,
                            decadeLimits: {
                              ...p.decadeLimits,
                              [d.key]: [val, mx],
                            },
                          }));
                        }}
                        aria-label={`Minimum dizaine ${d.label}`}
                        className="w-full h-8 px-2 rounded-lg bg-white dark:bg-[#080B12]/75 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] text-center"
                      />
                      <span className="text-slate-500 text-xs">–</span>
                      <input
                        type="number"
                        min={0}
                        max={maxAllowed}
                        value={mx}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(maxAllowed, Number(e.target.value) || 0));
                          setFilterConfig((p) => ({
                            ...p,
                            decadeLimits: {
                              ...p.decadeLimits,
                              [d.key]: [mn, val],
                            },
                          }));
                        }}
                        aria-label={`Maximum dizaine ${d.label}`}
                        className="w-full h-8 px-2 rounded-lg bg-white dark:bg-[#080B12]/75 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] text-center"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Analyse mathématique */}
      <section className="glass-surface rounded-[22px] p-5 sm:p-7 space-y-6">
        <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
          2. Analyse mathématique
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <NumberRangeInput
            label="Nombres premiers"
            minVal={filterConfig.minPrimes}
            maxVal={filterConfig.maxPrimes}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minPrimes: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxPrimes: v }))}
            minPlaceholder="Min"
            maxPlaceholder="Max"
          />
          <NumberRangeInput
            label="Multiples de 3"
            minVal={filterConfig.minMult3}
            maxVal={filterConfig.maxMult3}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minMult3: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxMult3: v }))}
            minPlaceholder="Min"
            maxPlaceholder="Max"
          />
          <NumberRangeInput
            label="Multiples de 5"
            minVal={filterConfig.minMult5}
            maxVal={filterConfig.maxMult5}
            onMinChange={(v) => setFilterConfig((p) => ({ ...p, minMult5: v }))}
            onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxMult5: v }))}
            minPlaceholder="Min"
            maxPlaceholder="Max"
          />
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Zones, dispersion &amp; profil
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                max={4}
                value={filterConfig.minZones ?? ''}
                onChange={(e) =>
                  setFilterConfig((p) => ({ ...p, minZones: parseOptionalInt(e.target.value) }))
                }
                placeholder="Min zones (1-4)"
                className="h-10 px-2.5 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
              />
              <input
                type="number"
                min={3}
                max={55}
                value={filterConfig.minSpan ?? ''}
                onChange={(e) =>
                  setFilterConfig((p) => ({ ...p, minSpan: parseOptionalInt(e.target.value) }))
                }
                placeholder="Dispersion min"
                className="h-10 px-2.5 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
              />
            </div>
            <select
              value={filterConfig.balanceMode}
              onChange={(e) =>
                setFilterConfig((p) => ({
                  ...p,
                  balanceMode: e.target.value as typeof p.balanceMode,
                }))
              }
              aria-label="Profil d'équilibre"
              className="w-full h-9 px-2.5 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs text-slate-800 dark:text-[#F4F7FA]"
            >
              <option value="none">Répartition libre (personnalisée)</option>
              <option value="balanced">Répartition équilibrée automatique</option>
              <option value="custom">Personnalisée stricte</option>
            </select>
          </div>
        </div>

        {/* Endings 0-9 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200/80 dark:border-white/[0.07] pt-5">
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Terminaisons obligatoires (0 à 9)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                const active = filterConfig.requiredEndings.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleEnding(d, 'requiredEndings')}
                    className={`w-10 h-10 rounded-xl font-mono text-sm font-semibold border transition-colors cursor-pointer active:scale-95 ${
                      active
                        ? 'bg-teal-500/18 border-teal-600 text-teal-950 dark:bg-[#36D6D0]/22 dark:border-[#36D6D0] dark:text-[#EEFFFE]'
                        : 'bg-white/80 border-slate-300/80 text-slate-600 hover:text-slate-900 dark:bg-[#17263A]/55 dark:border-white/10 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Terminaisons interdites (0 à 9)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                const active = filterConfig.forbiddenEndings.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleEnding(d, 'forbiddenEndings')}
                    className={`w-10 h-10 rounded-xl font-mono text-sm font-semibold border transition-colors cursor-pointer active:scale-95 ${
                      active
                        ? 'bg-rose-500/15 border-rose-500 text-rose-900 dark:bg-rose-500/22 dark:border-rose-400 dark:text-rose-100'
                        : 'bg-white/80 border-slate-300/80 text-slate-600 hover:text-slate-900 dark:bg-[#17263A]/55 dark:border-white/10 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Sélection personnalisée */}
      <section className="glass-surface rounded-[22px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              3. Sélection personnalisée
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8] mt-1">
              Choisissez une catégorie puis cliquez sur les numéros de la grille.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-[#080B12]/70 border border-slate-200/80 dark:border-white/[0.08]">
            {(
              [
                { key: 'mandatory', label: `Obligatoires (${filterConfig.mandatoryNumbers.length})` },
                { key: 'excluded', label: `Exclus (${filterConfig.excludedNumbers.length})` },
                { key: 'favorite', label: `Favoris (${filterConfig.favoriteNumbers.length})` },
                { key: 'avoid', label: `À éviter (${filterConfig.avoidNumbers.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectionMode(tab.key)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectionMode === tab.key
                    ? 'bg-white text-teal-900 border border-teal-500/50 shadow-sm dark:bg-[#36D6D0]/20 dark:text-[#EEFFFE] dark:border-[#36D6D0]/45 dark:shadow-none'
                    : 'text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <NumberBoard
          selected={currentBoardSelected}
          onToggle={handleToggleNumber}
          highlightVariant={
            selectionMode === 'excluded' || selectionMode === 'avoid'
              ? 'danger'
              : selectionMode === 'favorite'
                ? 'gold'
                : 'teal'
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs text-slate-600 dark:text-[#9AA8B8] mb-1">
              Minimum de numéros favoris requis par grille
            </label>
            <input
              type="number"
              min={0}
              max={10}
              value={filterConfig.minFavorites ?? ''}
              onChange={(e) =>
                setFilterConfig((p) => ({ ...p, minFavorites: parseOptionalInt(e.target.value) }))
              }
              placeholder="Ex: 2"
              className="w-full h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-sm font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-[#9AA8B8] mb-1">
              Maximum de numéros à éviter tolérés par grille
            </label>
            <input
              type="number"
              min={0}
              max={10}
              value={filterConfig.maxAvoid ?? ''}
              onChange={(e) =>
                setFilterConfig((p) => ({ ...p, maxAvoid: parseOptionalInt(e.target.value) }))
              }
              placeholder="Ex: 1"
              className="w-full h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-sm font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Statistiques historiques */}
      <section className="glass-surface rounded-[22px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              4. Filtres basés sur l&apos;historique importé
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8] mt-1">
              Ces données décrivent uniquement les tirages passés que vous avez importés. Un numéro
              fréquent ou absent n&apos;a pas plus de chances de sortir au prochain tirage.
            </p>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-[#F4F7FA] cursor-pointer shrink-0">
            <input
              type="checkbox"
              disabled={!allTimeStats}
              checked={filterConfig.useHistoricalFilters && Boolean(allTimeStats)}
              onChange={(e) =>
                setFilterConfig((p) => ({ ...p, useHistoricalFilters: e.target.checked }))
              }
              className="w-4 h-4 accent-teal-600 dark:accent-[#36D6D0]"
            />
            <span>Activer le filtrage historique</span>
          </label>
        </div>

        {!allTimeStats ? (
          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.07] bg-white/60 dark:bg-[#080B12]/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">
              Aucun tirage CSV n&apos;est encore importé. Importez votre historique pour activer les
              critères sur les fréquences passées et les absences.
            </p>
            <a
              href="/statistiques"
              onClick={(e) => {
                e.preventDefault();
                navigate('/statistiques');
              }}
              className="glass-btn-secondary self-start sm:self-center px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Importer un fichier CSV
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
                Top N plus fréquents (N = {filterConfig.topHotWindow})
              </label>
              <input
                type="number"
                min={5}
                max={30}
                value={filterConfig.topHotWindow}
                onChange={(e) =>
                  setFilterConfig((p) => ({
                    ...p,
                    topHotWindow: Math.max(5, Math.min(30, Number(e.target.value) || 15)),
                  }))
                }
                className="w-full h-9 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA]"
              />
              <NumberRangeInput
                label="Présence dans la grille"
                minVal={filterConfig.minHotCount}
                maxVal={filterConfig.maxHotCount}
                onMinChange={(v) => setFilterConfig((p) => ({ ...p, minHotCount: v }))}
                onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxHotCount: v }))}
                minPlaceholder="Min"
                maxPlaceholder="Max"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
                Top N moins fréquents (N = {filterConfig.topColdWindow})
              </label>
              <input
                type="number"
                min={5}
                max={30}
                value={filterConfig.topColdWindow}
                onChange={(e) =>
                  setFilterConfig((p) => ({
                    ...p,
                    topColdWindow: Math.max(5, Math.min(30, Number(e.target.value) || 15)),
                  }))
                }
                className="w-full h-9 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA]"
              />
              <NumberRangeInput
                label="Présence dans la grille"
                minVal={filterConfig.minColdCount}
                maxVal={filterConfig.maxColdCount}
                onMinChange={(v) => setFilterConfig((p) => ({ ...p, minColdCount: v }))}
                onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxColdCount: v }))}
                minPlaceholder="Min"
                maxPlaceholder="Max"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
                Absents depuis ≥ {filterConfig.absentThresholdDraws} tirages
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={filterConfig.absentThresholdDraws}
                onChange={(e) =>
                  setFilterConfig((p) => ({
                    ...p,
                    absentThresholdDraws: Math.max(1, Math.min(50, Number(e.target.value) || 5)),
                  }))
                }
                className="w-full h-9 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA]"
              />
              <NumberRangeInput
                label="Présence dans la grille"
                minVal={filterConfig.minAbsentCount}
                maxVal={filterConfig.maxAbsentCount}
                onMinChange={(v) => setFilterConfig((p) => ({ ...p, minAbsentCount: v }))}
                onMaxChange={(v) => setFilterConfig((p) => ({ ...p, maxAbsentCount: v }))}
                minPlaceholder="Min"
                maxPlaceholder="Max"
              />
            </div>
          </div>
        )}
      </section>

      <section className="glass-surface rounded-[20px] p-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
          Comprendre les filtres Keno et leurs limites mathématiques
        </h2>
        <p className="text-sm text-slate-700 dark:text-[#9AA8B8] leading-relaxed">
          Les filtres Keno permettent de restreindre l&apos;ensemble combinatoire{' '}
          <span className="font-mono">C(56, k)</span> selon quatre familles de critères : la
          répartition numérique (somme, parité, petits/grands, dizaines, suites et écarts), les
          propriétés mathématiques (nombres premiers, multiples de 3 ou 5, zones, terminaisons),
          vos sélections personnalisées (numéros obligatoires, exclus, favoris ou à éviter) et, en
          option, les fréquences de votre historique CSV importé.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
          Le taux de rétention estimé mesure uniquement la proportion de combinaisons satisfaisant
          vos règles. Aucun filtre ne modifie l&apos;équiprobabilité des tirages futurs ni ne permet
          de prédire les numéros gagnants.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
          <a
            href="/generateur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/generateur');
            }}
            className="font-medium text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] underline underline-offset-4"
          >
            Générateur de grilles Keno
          </a>
          <a
            href="/reducteur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/reducteur');
            }}
            className="font-medium text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] underline underline-offset-4"
          >
            Réducteur Keno
          </a>
          <a
            href="/statistiques"
            onClick={(e) => {
              e.preventDefault();
              navigate('/statistiques');
            }}
            className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
          >
            Statistiques CSV
          </a>
          <a
            href="/probabilites"
            onClick={(e) => {
              e.preventDefault();
              navigate('/probabilites');
            }}
            className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
          >
            Probabilités Keno
          </a>
        </div>
      </section>

      <AdSlot placement="tool" />
    </div>
  );
};

const NumberRangeInput: React.FC<{
  label: string;
  minVal: number | null;
  maxVal: number | null;
  onMinChange: (val: number | null) => void;
  onMaxChange: (val: number | null) => void;
  minPlaceholder: string;
  maxPlaceholder: string;
}> = ({ label, minVal, maxVal, onMinChange, onMaxChange, minPlaceholder, maxPlaceholder }) => (
  <div className="space-y-2">
    <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">{label}</label>
    <div className="grid grid-cols-2 gap-2">
      <input
        type="number"
        value={minVal ?? ''}
        onChange={(e) => onMinChange(parseOptionalInt(e.target.value))}
        placeholder={minPlaceholder}
        className="h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
      />
      <input
        type="number"
        value={maxVal ?? ''}
        onChange={(e) => onMaxChange(parseOptionalInt(e.target.value))}
        placeholder={maxPlaceholder}
        className="h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
      />
    </div>
  </div>
);
