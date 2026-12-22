import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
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
import { downloadTicketImage } from '@/src/lib/ticketImage';

const GRID_COUNTS = [1, 5, 10, 20, 50, 100];

export const GenerateurPage: React.FC = () => {
  const {
    filterConfig,
    setFilterConfig,
    allTimeStats,
    sendGridToAnalyzer,
    navigate,
    saveGrid,
    saveManyGrids,
    isGridSaved,
    setVaultOpen,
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
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
            Générateur de grilles Keno
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] max-w-2xl">
            Générez de 1 à 100 grilles aléatoires ou complétez une sélection manuelle parmi les 56
            numéros, avec ou sans filtres mathématiques.
          </p>
        </div>

        <a
          href="/filtres"
          onClick={(e) => {
            e.preventDefault();
            navigate('/filtres');
          }}
          className="self-start md:self-auto glass-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-[#36D6D0]" />
          <span>Configurer les filtres ({activeFilterSummaries.length})</span>
        </a>
      </div>

      {/* Controls Panel */}
      <section className="glass-panel rounded-[24px] p-5 sm:p-7 space-y-7">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Grid Size 4..10 */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F7FA]">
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
                  className={`min-w-[44px] h-11 px-3 rounded-xl font-mono text-sm font-semibold tabular-nums border transition-all cursor-pointer active:scale-95 ${
                    gridSize === size
                      ? 'bg-teal-500/18 border-teal-600 text-teal-950 dark:bg-[#36D6D0]/22 dark:border-[#36D6D0] dark:text-[#EEFFFE] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                      : 'bg-white/80 border-slate-300/80 text-slate-700 hover:border-slate-400 dark:bg-[#17263A]/55 dark:border-white/12 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA] dark:hover:border-white/25'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Count 1..100 */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F7FA]">
              Nombre de grilles à générer
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GRID_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setGridCount(cnt)}
                  className={`min-w-[48px] h-11 px-3 rounded-xl font-mono text-sm font-semibold tabular-nums border transition-all cursor-pointer active:scale-95 ${
                    gridCount === cnt
                      ? 'bg-amber-500/18 border-amber-600 text-amber-950 dark:bg-[#D8BD83]/24 dark:border-[#D8BD83] dark:text-[#FAF0D7] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                      : 'bg-white/80 border-slate-300/80 text-slate-700 hover:border-slate-400 dark:bg-[#17263A]/55 dark:border-white/12 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA] dark:hover:border-white/25'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <span className="block text-sm font-medium text-slate-800 dark:text-[#F4F7FA]">
              Options de génération
            </span>
            <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-[#9AA8B8] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={uniqueGrids}
                onChange={(e) => setUniqueGrids(e.target.checked)}
                className="w-4 h-4 accent-teal-600 dark:accent-[#36D6D0] rounded"
              />
              <span>Éviter les grilles en doublon</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-[#9AA8B8] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyFilters}
                onChange={(e) => handleToggleFilters(e.target.checked)}
                className="w-4 h-4 accent-teal-600 dark:accent-[#36D6D0] rounded"
              />
              <span>
                Appliquer les filtres avancés ({activeFilterSummaries.length} règle
                {activeFilterSummaries.length > 1 ? 's' : ''})
              </span>
            </label>
          </div>
        </div>

        {/* Manual Selection Board */}
        <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Sélection manuelle optionnelle ({manualNumbers.length} / {gridSize})
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Cliquez sur des numéros pour les imposer dans vos grilles ; les emplacements restants
                seront complétés automatiquement.
              </p>
            </div>
            {manualNumbers.length > 0 && (
              <button
                type="button"
                onClick={() => setManualNumbers([])}
                className="self-start text-xs text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA] underline underline-offset-4 cursor-pointer"
              >
                Effacer la sélection manuelle
              </button>
            )}
          </div>

          <div className="studio-tray rounded-[18px] p-3 sm:p-4">
            <NumberBoard
              selected={manualNumbers}
              onToggle={toggleManualNumber}
              maxSelectable={gridSize}
              disabledNumbers={applyFilters ? filterConfig.excludedNumbers : []}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            className="glass-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Nouvelle génération</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={generatedGrids.length === 0}
            className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-4 h-4 text-teal-600 dark:text-[#36D6D0]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copied ? 'Copié' : 'Copier les grilles'}</span>
          </button>

          <button
            type="button"
            onClick={() => exportGridsToCsv(generatedGrids)}
            disabled={generatedGrids.length === 0}
            className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Exporter en CSV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadTicketImage(
                generatedGrids,
                `Générateur · ${generatedGrids.length} grille(s)`,
                'tickets-generateur-keno.png',
              )
            }
            disabled={generatedGrids.length === 0}
            className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            <ImageIcon className="w-4 h-4 text-amber-700 dark:text-[#D8BD83]" />
            <span>Ticket PNG</span>
          </button>

          <button
            type="button"
            onClick={() => {
              saveManyGrids(generatedGrids.slice(0, 10), 'generateur');
              setVaultOpen(true);
            }}
            disabled={generatedGrids.length === 0}
            className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-4 h-4 text-teal-700 dark:text-[#36D6D0]" />
            <span>Sauver au Carnet</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Réinitialiser</span>
          </button>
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

      {warningMsg && (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 dark:border-[#D8BD83]/40 bg-amber-50/90 dark:bg-amber-950/30 backdrop-blur-md p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-[#D8BD83] shrink-0 mt-0.5" />
          <p>{warningMsg}</p>
        </div>
      )}

      {/* Summary & Generated Grids */}
      {generatedGrids.length > 0 ? (
        <section className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-surface kpi-accent-neutral rounded-[20px] p-4">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Grilles générées</p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                {generatedGrids.length}
              </p>
            </div>
            <div className="glass-surface kpi-accent-teal rounded-[20px] p-4">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Total numéros sélectionnés
              </p>
              <p className="text-2xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-1">
                {totalSelectedCount}
              </p>
            </div>
            <div className="glass-surface kpi-accent-neutral rounded-[20px] p-4">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Taille de chaque grille</p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                {gridSize} n°
              </p>
            </div>
            <div className="glass-surface kpi-accent-gold rounded-[20px] p-4">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Filtrage avancé</p>
              <p className="text-base font-semibold text-amber-700 dark:text-[#D8BD83] mt-2">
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
                  className="glass-surface glass-surface-interactive rounded-[20px] p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-slate-600 dark:text-[#9AA8B8] tabular-nums min-w-[70px]">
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

                  <div className="flex flex-wrap items-center justify-between xl:justify-end gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-[#9AA8B8] border-t xl:border-t-0 border-slate-200/80 dark:border-white/[0.06] pt-3 xl:pt-0">
                    <span className="font-mono tabular-nums">
                      Somme{' '}
                      <strong className="text-slate-900 dark:text-[#F4F7FA]">
                        {analysis.sum}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      P/I{' '}
                      <strong className="text-slate-900 dark:text-[#F4F7FA]">
                        {analysis.evenCount}/{analysis.oddCount}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Petits/Grands{' '}
                      <strong className="text-slate-900 dark:text-[#F4F7FA]">
                        {analysis.lowCount}/{analysis.highCount}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums hidden sm:inline">
                      Dizaines ({decadesText})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (isGridSaved(grid)) setVaultOpen(true);
                        else saveGrid(grid, 'generateur', `Générateur #${idx + 1}`);
                      }}
                      className={`inline-flex items-center gap-1 font-medium cursor-pointer ml-1 ${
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
                      className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] font-medium cursor-pointer ml-1"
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
        <div className="glass-surface rounded-[22px] p-8 text-center space-y-3">
          <p className="text-slate-800 dark:text-[#F4F7FA] font-medium">
            Aucune grille générée pour le moment.
          </p>
          <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">
            Cliquez sur « Nouvelle génération » pour produire vos combinaisons Keno.
          </p>
        </div>
      )}

      <section className="glass-surface rounded-[20px] p-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
          Comment fonctionne le générateur de grilles Keno gratuit ?
        </h2>
        <p className="text-sm text-slate-700 dark:text-[#9AA8B8] leading-relaxed">
          Ce générateur Keno en ligne produit de 1 à 100 grilles distinctes de 4 à 10 numéros parmi
          les 56 boules du nouveau Keno. Vous pouvez imposer vos numéros fixes par sélection
          manuelle, activer la protection anti-doublons, appliquer vos règles mathématiques puis
          exporter vos combinaisons en fichier CSV, en ticket PNG ou les enregistrer dans votre
          carnet local.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
          Le Keno reste un jeu de hasard pur : chaque tirage de 16 numéros parmi 56 est indépendant
          des précédents. Les filtres et options de structure servent uniquement à organiser vos
          grilles selon vos préférences et ne permettent jamais de prédire un tirage ni de garantir
          un gain.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
          <a
            href="/filtres"
            onClick={(e) => {
              e.preventDefault();
              navigate('/filtres');
            }}
            className="font-medium text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] underline underline-offset-4"
          >
            Filtres Keno
          </a>
          <a
            href="/reducteur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/reducteur');
            }}
            className="font-medium text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] underline underline-offset-4"
          >
            Réducteur de combinaisons
          </a>
          <a
            href="/analyseur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/analyseur');
            }}
            className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
          >
            Analyseur de grille
          </a>
          <a
            href="/arene"
            onClick={(e) => {
              e.preventDefault();
              navigate('/arene');
            }}
            className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
          >
            Arène de simulation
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
