import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  SearchCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { KenoBall, NumberBoard } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import { describeActiveFilters } from '@/src/lib/kenoFilters';
import { generateKenoGrids } from '@/src/lib/kenoGenerator';
import { analyzeGrid, exportGridsToCsv } from '@/src/lib/kenoMath';

const GRID_COUNTS = [1, 5, 10, 20, 50, 100];

export const GenerateurPage: React.FC = () => {
  const {
    filterConfig,
    setFilterConfig,
    allTimeStats,
    sendGridToAnalyzer,
    navigate,
  } = useKeno();

  const [gridSize, setGridSize] = useState<number>(7);
  const [gridCount, setGridCount] = useState<number>(5);
  const [uniqueGrids, setUniqueGrids] = useState<boolean>(true);
  const [manualNumbers, setManualNumbers] = useState<number[]>([]);
  const [applyFilters, setApplyFilters] = useState<boolean>(filterConfig.enabled);
  const [generatedGrids, setGeneratedGrids] = useState<number[][]>(() => {
    const initial = generateKenoGrids({
      gridSize: 7,
      count: 5,
      uniqueGrids: true,
      manualNumbers: [],
      applyFilters: false,
      filterConfig,
      periodStats: null,
    });
    return initial.grids;
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const activeFilterSummaries = useMemo(
    () => describeActiveFilters(filterConfig),
    [filterConfig],
  );

  const toggleManualNumber = (num: number) => {
    setManualNumbers((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      if (prev.length >= gridSize) return prev;
      return [...prev, num].sort((a, b) => a - b);
    });
  };

  const handleGenerate = () => {
    const out = generateKenoGrids({
      gridSize,
      count: gridCount,
      uniqueGrids,
      manualNumbers,
      applyFilters,
      filterConfig,
      periodStats: allTimeStats,
    });
    setErrorMsg(out.error);
    setWarningMsg(out.warning);
    if (!out.error) {
      setGeneratedGrids(out.grids);
    }
  };

  const handleToggleFilters = (checked: boolean) => {
    setApplyFilters(checked);
    setFilterConfig((prev) => ({ ...prev, enabled: checked }));
  };

  const handleReset = () => {
    setManualNumbers([]);
    setGeneratedGrids([]);
    setErrorMsg(null);
    setWarningMsg(null);
  };

  const handleCopy = async () => {
    if (generatedGrids.length === 0) return;
    const text = generatedGrids
      .map((g, idx) => `Grille ${idx + 1}: ${g.map((n) => String(n).padStart(2, '0')).join(' - ')}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const totalSelectedCount = useMemo(
    () => generatedGrids.reduce((acc, g) => acc + g.length, 0),
    [generatedGrids],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white">
            Générateur de grilles Keno
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Générez de 1 à 100 grilles aléatoires ou complétez une sélection manuelle parmi les 56
            numéros, avec ou sans filtres mathématiques.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/filtres')}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/12 bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-300" />
          <span>Configurer les filtres ({activeFilterSummaries.length})</span>
        </button>
      </div>

      {/* Controls Panel */}
      <section className="glass-panel rounded-2xl p-5 sm:p-7 space-y-7">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Grid Size 4..10 */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Numéros par grille (4 à 10)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[4, 5, 6, 7, 8, 9, 10].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setGridSize(size);
                    if (manualNumbers.length > size) {
                      setManualNumbers((prev) => prev.slice(0, size));
                    }
                  }}
                  className={`min-w-[44px] h-11 px-3 rounded-xl font-mono text-sm font-semibold tabular-nums border transition-all cursor-pointer ${
                    gridSize === size
                      ? 'bg-teal-500/15 border-teal-600 text-teal-900 dark:bg-teal-400/20 dark:border-teal-400 dark:text-teal-100'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 dark:bg-slate-900/60 dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Count 1..100 */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Nombre de grilles à générer
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GRID_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setGridCount(cnt)}
                  className={`min-w-[48px] h-11 px-3 rounded-xl font-mono text-sm font-semibold tabular-nums border transition-all cursor-pointer ${
                    gridCount === cnt
                      ? 'bg-amber-500/15 border-amber-600 text-amber-900 dark:bg-[#E5C158]/20 dark:border-[#E5C158] dark:text-[#F7E39E]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 dark:bg-slate-900/60 dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Options de génération
            </span>
            <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={uniqueGrids}
                onChange={(e) => setUniqueGrids(e.target.checked)}
                className="w-4 h-4 accent-teal-600 dark:accent-teal-400 rounded"
              />
              <span>Éviter les grilles en doublon</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyFilters}
                onChange={(e) => handleToggleFilters(e.target.checked)}
                className="w-4 h-4 accent-teal-600 dark:accent-teal-400 rounded"
              />
              <span>
                Appliquer les filtres avancés ({activeFilterSummaries.length} règle
                {activeFilterSummaries.length > 1 ? 's' : ''})
              </span>
            </label>
          </div>
        </div>

        {/* Manual Selection Board */}
        <div className="border-t border-slate-200 dark:border-white/[0.08] pt-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Sélection manuelle optionnelle ({manualNumbers.length} / {gridSize})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Cliquez sur des numéros pour les imposer dans vos grilles ; les emplacements restants
                seront complétés automatiquement.
              </p>
            </div>
            {manualNumbers.length > 0 && (
              <button
                type="button"
                onClick={() => setManualNumbers([])}
                className="self-start text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Effacer la sélection manuelle
              </button>
            )}
          </div>

          <NumberBoard
            selected={manualNumbers}
            onToggle={toggleManualNumber}
            maxSelectable={gridSize}
            disabledNumbers={applyFilters ? filterConfig.excludedNumbers : []}
          />
        </div>

        {/* Action Buttons */}
        <div className="border-t border-slate-200 dark:border-white/[0.08] pt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-600 to-teal-500 text-white hover:from-teal-500 hover:to-teal-400 dark:from-teal-400 dark:to-teal-300 dark:text-slate-950 dark:hover:from-teal-300 dark:hover:to-teal-200 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Nouvelle génération</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={generatedGrids.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-slate-300 dark:border-white/12 bg-white dark:bg-white/[0.04] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.09] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-4 h-4 text-teal-600 dark:text-teal-300" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copied ? 'Copié' : 'Copier les grilles'}</span>
          </button>

          <button
            type="button"
            onClick={() => exportGridsToCsv(generatedGrids)}
            disabled={generatedGrids.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-slate-300 dark:border-white/12 bg-white dark:bg-white/[0.04] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.09] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Exporter en CSV</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-950/35 p-4 flex items-start gap-3 text-sm text-rose-900 dark:text-rose-200"
        >
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {warningMsg && (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 dark:border-amber-400/35 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
          <p>{warningMsg}</p>
        </div>
      )}

      {/* Summary & Generated Grids */}
      {generatedGrids.length > 0 ? (
        <section className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-surface rounded-2xl p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Grilles générées</p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {generatedGrids.length}
              </p>
            </div>
            <div className="glass-surface rounded-2xl p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Total numéros sélectionnés
              </p>
              <p className="text-2xl font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums mt-1">
                {totalSelectedCount}
              </p>
            </div>
            <div className="glass-surface rounded-2xl p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Taille de chaque grille</p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {gridSize} n°
              </p>
            </div>
            <div className="glass-surface rounded-2xl p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Filtrage avancé</p>
              <p className="text-base font-semibold text-amber-700 dark:text-[#E5C158] mt-2">
                {applyFilters ? 'Actif' : 'Désactivé'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {generatedGrids.map((grid, idx) => {
              const analysis = analyzeGrid(grid);
              const decadesText = analysis.decades
                .map((d) => `${d.label.split(' ')[0]}:${d.count}`)
                .join(' · ');
              return (
                <div
                  key={`${grid.join('-')}-${idx}`}
                  className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums min-w-[70px]">
                      Grille #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {grid.map((num) => (
                        <KenoBall
                          key={num}
                          number={num}
                          variant={manualNumbers.includes(num) ? 'gold' : 'teal'}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between xl:justify-end gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400 border-t xl:border-t-0 border-slate-200 dark:border-white/[0.06] pt-3 xl:pt-0">
                    <span className="font-mono tabular-nums">
                      Somme{' '}
                      <strong className="text-slate-900 dark:text-slate-200">{analysis.sum}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      P/I{' '}
                      <strong className="text-slate-900 dark:text-slate-200">
                        {analysis.evenCount}/{analysis.oddCount}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Petits/Grands{' '}
                      <strong className="text-slate-900 dark:text-slate-200">
                        {analysis.lowCount}/{analysis.highCount}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums hidden sm:inline">
                      Dizaines ({decadesText})
                    </span>
                    <button
                      type="button"
                      onClick={() => sendGridToAnalyzer(grid)}
                      className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200 font-medium cursor-pointer ml-1"
                    >
                      <SearchCheck className="w-3.5 h-3.5" />
                      <span>Analyser</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="glass-surface rounded-2xl p-8 text-center space-y-3">
          <p className="text-slate-800 dark:text-slate-300 font-medium">
            Aucune grille générée pour le moment.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Cliquez sur « Nouvelle génération » pour produire vos combinaisons Keno.
          </p>
        </div>
      )}

      <AdSlot placement="tool" />
    </div>
  );
};
