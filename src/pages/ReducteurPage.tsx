import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  RefreshCw,
  SearchCheck,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { SimpleBarChart } from '@/src/components/Charts';
import { KenoBall, NumberBoard } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  binomial,
  exportGridsToCsv,
  exportReducerResultToPdf,
  formatBigIntFr,
} from '@/src/lib/kenoMath';
import { runKenoReducer } from '@/src/lib/kenoReducer';
import { downloadTicketImage } from '@/src/lib/ticketImage';
import type { ReducerRunResult } from '@/src/types/keno';

const PRESET_COUNTS = [10, 20, 50, 100];

export const ReducteurPage: React.FC = () => {
  const {
    reducerPool,
    setReducerPool,
    filterConfig,
    allTimeStats,
    sendGridToAnalyzer,
    navigate,
    saveGrid,
    saveManyGrids,
    isGridSaved,
    setVaultOpen,
  } = useKeno();

  const [gridSize, setGridSize] = useState<number>(8);
  const [targetCount, setTargetCount] = useState<number>(20);
  const [customCountInput, setCustomCountInput] = useState<string>('20');
  const [applyFilters, setApplyFilters] = useState<boolean>(false);
  const [maxOverlap, setMaxOverlap] = useState<number>(6);
  const [runs, setRuns] = useState<ReducerRunResult[]>([]);
  const [activeRunIdx, setActiveRunIdx] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const theoreticalTotal = useMemo(() => {
    if (reducerPool.length < gridSize) return 0n;
    return binomial(reducerPool.length, gridSize);
  }, [reducerPool.length, gridSize]);

  const togglePoolNumber = (num: number) => {
    setReducerPool((prev) =>
      prev.includes(num)
        ? prev.filter((n) => n !== num)
        : [...prev, num].sort((a, b) => a - b),
    );
  };

  const handleRun = () => {
    const out = runKenoReducer({
      pool: reducerPool,
      gridSize,
      targetCount,
      applyFilters,
      filterConfig,
      periodStats: allTimeStats,
      maxSimilarityOverlap: maxOverlap,
    });
    if (out.error || !out.result) {
      setErrorMsg(out.error ?? 'Erreur lors de la réduction.');
      return;
    }
    setErrorMsg(null);
    setRuns((prev) => [out.result!, ...prev].slice(0, 3));
    setActiveRunIdx(0);
  };

  const activeRun = runs[activeRunIdx] ?? null;

  const handleExportPdf = async () => {
    if (!activeRun) return;
    await exportReducerResultToPdf(
      'Keno Optimizer – Grilles réduites',
      [
        `Date : ${new Date().toLocaleDateString('fr-FR')} à ${activeRun.timestamp}`,
        `Ensemble : ${activeRun.totalPoolNumbers} numéros · Taille de grille : ${activeRun.gridSize} · Grilles retenues : ${activeRun.grids.length}`,
        `Combinaisons initiales C(${activeRun.totalPoolNumbers}, ${activeRun.gridSize}) : ${activeRun.initialCombinationsStr}`,
        `Couverture mesurée : ${activeRun.measuredCoverageLabel}`,
      ],
      activeRun.grids,
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
            Réducteur de grilles Keno
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] max-w-2xl">
            Partez d&apos;un ensemble de 4 à 56 numéros et construisez un jeu réduit optimisé par
            heuristique gloutonne pour équilibrer les fréquences et couvrir un maximum de paires.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/filtres')}
          className="self-start md:self-auto glass-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-[#36D6D0]" />
          <span>Paramétrer les filtres</span>
        </button>
      </div>

      {/* Configuration */}
      <section className="glass-panel rounded-[24px] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              1. Sélectionnez votre ensemble de numéros ({reducerPool.length} / 56)
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8] mt-0.5">
              Combinaisons théoriques possibles C({reducerPool.length}, {gridSize}) :{' '}
              <strong className="font-mono tabular-nums text-teal-700 dark:text-[#36D6D0]">
                {formatBigIntFr(theoreticalTotal)}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() =>
                setReducerPool(
                  Array.from({ length: 18 }, (_, i) => i * 3 + 1).filter((n) => n <= 56),
                )
              }
              className="glass-btn-secondary px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Exemple 18 n°
            </button>
            <button
              type="button"
              onClick={() => setReducerPool(Array.from({ length: 56 }, (_, i) => i + 1))}
              className="glass-btn-secondary px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Tout sélectionner (56)
            </button>
            <button
              type="button"
              onClick={() => setReducerPool([])}
              className="glass-btn-secondary px-3 py-1.5 rounded-lg text-slate-600 dark:text-[#9AA8B8] cursor-pointer"
            >
              Vider
            </button>
          </div>
        </div>

        <div className="studio-tray rounded-[18px] p-3 sm:p-4">
          <NumberBoard selected={reducerPool} onToggle={togglePoolNumber} />
        </div>

        {/* Parameters row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-slate-200/80 dark:border-white/[0.08] pt-6">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Numéros par grille (4 à 10)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[4, 5, 6, 7, 8, 9, 10].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setGridSize(size);
                    if (maxOverlap >= size) setMaxOverlap(Math.max(1, size - 2));
                  }}
                  className={`min-w-[38px] h-10 px-2 rounded-xl font-mono text-xs font-semibold border transition-colors cursor-pointer active:scale-95 ${
                    gridSize === size
                      ? 'bg-teal-500/18 border-teal-600 text-teal-950 dark:bg-[#36D6D0]/22 dark:border-[#36D6D0] dark:text-[#EEFFFE]'
                      : 'bg-white/80 border-slate-300/80 text-slate-700 dark:bg-[#17263A]/55 dark:border-white/10 dark:text-[#9AA8B8]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Nombre de grilles souhaité
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setTargetCount(cnt);
                    setCustomCountInput(String(cnt));
                  }}
                  className={`h-10 px-3 rounded-xl font-mono text-xs font-semibold border transition-colors cursor-pointer active:scale-95 ${
                    targetCount === cnt
                      ? 'bg-amber-500/18 border-amber-600 text-amber-950 dark:bg-[#D8BD83]/24 dark:border-[#D8BD83] dark:text-[#FAF0D7]'
                      : 'bg-white/80 border-slate-300/80 text-slate-700 dark:bg-[#17263A]/55 dark:border-white/10 dark:text-[#9AA8B8]'
                  }`}
                >
                  {cnt}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={250}
                value={customCountInput}
                onChange={(e) => {
                  setCustomCountInput(e.target.value);
                  const val = Number(e.target.value);
                  if (Number.isInteger(val) && val >= 1 && val <= 250) {
                    setTargetCount(val);
                  }
                }}
                aria-label="Nombre personnalisé de grilles"
                className="w-16 h-10 px-2 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] text-center"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Chevauchement max entre 2 grilles
            </label>
            <select
              value={maxOverlap}
              onChange={(e) => setMaxOverlap(Number(e.target.value))}
              aria-label="Chevauchement maximal"
              className="w-full h-10 px-3 rounded-xl bg-white/90 dark:bg-[#101827]/90 border border-slate-300/80 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-[#F4F7FA]"
            >
              {Array.from({ length: Math.max(1, gridSize - 1) }, (_, i) => i + 1).map((ov) => (
                <option key={ov} value={ov}>
                  Max {ov} numéro{ov > 1 ? 's' : ''} en commun
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 flex flex-col justify-between">
            <span className="block text-xs font-medium text-slate-700 dark:text-[#9AA8B8]">
              Filtrage &amp; Lancement
            </span>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-[#9AA8B8] cursor-pointer">
              <input
                type="checkbox"
                checked={applyFilters}
                onChange={(e) => setApplyFilters(e.target.checked)}
                className="w-4 h-4 accent-teal-600 dark:accent-[#36D6D0]"
              />
              <span>Appliquer les filtres avancés</span>
            </label>
            <button
              type="button"
              onClick={handleRun}
              className="w-full h-11 glass-btn-primary inline-flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4" />
              <span>{runs.length > 0 ? "Relancer l'optimisation" : 'Réduire les combinaisons'}</span>
            </button>
          </div>
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/40 backdrop-blur-md p-4 flex items-start gap-3 text-sm text-rose-900 dark:text-rose-200"
        >
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Comparison Tabs between last 3 runs */}
      {runs.length > 1 && (
        <section className="glass-surface rounded-[20px] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Comparer vos derniers résultats ({runs.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {runs.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRunIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    activeRunIdx === idx
                      ? 'bg-teal-500/18 border-teal-600 text-teal-950 dark:bg-[#36D6D0]/22 dark:border-[#36D6D0] dark:text-[#EEFFFE]'
                      : 'bg-white/80 border-slate-300 text-slate-600 hover:text-slate-900 dark:bg-[#17263A]/55 dark:border-white/10 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                  }`}
                >
                  Essai {runs.length - idx} ({r.timestamp}) · Paires {r.pairCoveragePct.toFixed(1)}%
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Results Dashboard */}
      {activeRun ? (
        <div className="space-y-8">
          {/* KPI Grid */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-surface kpi-accent-neutral rounded-[20px] p-4 sm:p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Combinaisons initiales</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                {activeRun.initialCombinationsStr}
              </p>
            </div>
            <div className="glass-surface kpi-accent-teal rounded-[20px] p-4 sm:p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Grilles retenues</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-1">
                {activeRun.grids.length}
              </p>
            </div>
            <div className="glass-surface kpi-accent-gold rounded-[20px] p-4 sm:p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Taux de réduction</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums mt-1">
                {activeRun.reductionRatePct.toFixed(2)} %
              </p>
            </div>
            <div className="glass-surface kpi-accent-teal rounded-[20px] p-4 sm:p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Couverture des paires</p>
              <p className="text-xl sm:text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                {activeRun.pairCoveragePct.toFixed(1)} %
              </p>
              <p className="text-[11px] font-mono text-slate-600 dark:text-[#9AA8B8] tabular-nums mt-0.5">
                {activeRun.coveredPairs} / {activeRun.totalPossiblePairs} paires
              </p>
            </div>
          </section>

          {/* Rigorous Distinction: Theoretical vs Measured vs Guaranteed */}
          <section className="glass-panel rounded-[24px] p-5 sm:p-7 space-y-5">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Analyse rigoureuse de la couverture et limites
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
              <div className="space-y-1.5 border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-white/[0.08] pb-4 md:pb-0 md:pr-5">
                <p className="text-xs font-semibold text-slate-600 dark:text-[#9AA8B8]">
                  1. Couverture théorique
                </p>
                <p className="text-slate-800 dark:text-[#F4F7FA]/90 leading-relaxed">
                  {activeRun.theoreticalCoverageLabel}
                </p>
              </div>
              <div className="space-y-1.5 border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-white/[0.08] pb-4 md:pb-0 md:pr-5">
                <p className="text-xs font-semibold text-teal-700 dark:text-[#36D6D0]">
                  2. Couverture réellement mesurée
                </p>
                <p className="text-slate-800 dark:text-[#F4F7FA]/90 leading-relaxed">
                  {activeRun.measuredCoverageLabel}
                </p>
                <p className="text-xs font-mono text-slate-600 dark:text-[#9AA8B8] tabular-nums">
                  Distance moyenne : {activeRun.avgHammingDistance.toFixed(2)} · Chevauchement max :{' '}
                  {activeRun.maxOverlap} n°
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-amber-700 dark:text-[#D8BD83] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>3. Couverture garantie (preuve mathématique)</span>
                </p>
                <p className="text-slate-800 dark:text-[#F4F7FA]/90 leading-relaxed">
                  {activeRun.guaranteedCoverageLabel}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-4 space-y-1.5">
              <p className="text-xs font-semibold text-slate-600 dark:text-[#9AA8B8]">
                Limites de la réduction obtenue :
              </p>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-[#9AA8B8]">
                {activeRun.limitations.map((lim) => (
                  <li key={lim}>· {lim}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Number frequencies across reduced grids */}
          <section className="glass-surface rounded-[22px] p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Équilibrage et fréquence d&apos;apparition par numéro
              </h2>
              <span className="text-xs font-mono text-slate-600 dark:text-[#9AA8B8] tabular-nums">
                {activeRun.coveredNumbers} / {activeRun.totalPoolNumbers} numéros représentés
              </span>
            </div>

            <SimpleBarChart
              data={activeRun.numberFrequencies.map((item) => ({
                label: String(item.num).padStart(2, '0'),
                value: item.count,
                subLabel: `${item.pct.toFixed(0)}% des grilles`,
              }))}
              accent="gold"
              unit="x"
              height={165}
            />
          </section>

          {/* Reduced Grids List & Exports */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Grilles retenues ({activeRun.grids.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRun}
                  className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Nouvelle passe</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportGridsToCsv(activeRun.grids, 'reduction-keno-optimizer.csv')
                  }
                  className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exporter CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border border-amber-500/45 bg-amber-500/12 text-amber-900 hover:bg-amber-500/20 dark:border-[#D8BD83]/45 dark:bg-[#D8BD83]/15 dark:text-[#FAF0D7] dark:hover:bg-[#D8BD83]/25 transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Exporter PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTicketImage(
                      activeRun.grids,
                      `Réducteur · ${activeRun.totalPoolNumbers}→${activeRun.grids.length} grilles`,
                      'ticket-reducteur-keno.png',
                    )
                  }
                  className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-700 dark:text-[#D8BD83]" />
                  <span>Ticket PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveManyGrids(activeRun.grids.slice(0, 12), 'reducteur');
                    setVaultOpen(true);
                  }}
                  className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" />
                  <span>Sauver au Carnet</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {activeRun.grids.map((grid, idx) => (
                <div
                  key={`${grid.join('-')}-${idx}`}
                  className="glass-surface glass-surface-interactive rounded-[20px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-xs text-slate-600 dark:text-[#9AA8B8] tabular-nums min-w-[44px]">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {grid.map((n) => (
                        <KenoBall key={n} number={n} size="sm" variant="teal" />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (isGridSaved(grid)) setVaultOpen(true);
                        else saveGrid(grid, 'reducteur', `Réducteur #${idx + 1}`);
                      }}
                      className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer ${
                        isGridSaved(grid)
                          ? 'text-amber-700 dark:text-[#D8BD83]'
                          : 'text-slate-600 hover:text-teal-700 dark:text-[#9AA8B8] dark:hover:text-[#36D6D0]'
                      }`}
                    >
                      {isGridSaved(grid) ? (
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                      <span>{isGridSaved(grid) ? 'Sauvée' : 'Sauver'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => sendGridToAnalyzer(grid)}
                      className="inline-flex items-center gap-1 text-xs text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] font-medium cursor-pointer"
                    >
                      <SearchCheck className="w-3.5 h-3.5" />
                      <span>Analyser</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="glass-surface rounded-[22px] p-8 text-center space-y-2">
          <p className="text-slate-800 dark:text-[#F4F7FA] font-medium">
            Sélectionnez vos numéros et cliquez sur « Réduire les combinaisons ».
          </p>
          <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">
            L&apos;algorithme mesurera automatiquement la couverture des paires, l&apos;équilibrage
            des fréquences et la diversité de vos grilles.
          </p>
        </div>
      )}

      <AdSlot placement="tool" />
    </div>
  );
};
