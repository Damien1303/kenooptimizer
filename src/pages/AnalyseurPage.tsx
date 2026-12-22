import React, { useMemo } from 'react';
import { Bookmark, BookmarkCheck, Image as ImageIcon, Wand2 } from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { AnalyzerBacktestSection } from '@/src/components/AnalyzerBacktestSection';
import { SimpleBarChart } from '@/src/components/Charts';
import { KenoBall, NumberBoard } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  analyzeGrid,
  computeGridBalanceScore,
  formatNumberFr,
  getMatchProbabilities,
  optimizeGridBalance,
} from '@/src/lib/kenoMath';
import { downloadTicketImage } from '@/src/lib/ticketImage';

export const AnalyseurPage: React.FC = () => {
  const {
    analyzerGrid,
    setAnalyzerGrid,
    allTimeStats,
    navigate,
    saveGrid,
    isGridSaved,
    setVaultOpen,
  } = useKeno();

  const toggleNumber = (num: number) => {
    setAnalyzerGrid((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      if (prev.length >= 10) return prev;
      return [...prev, num].sort((a, b) => a - b);
    });
  };

  const isValidGrid = analyzerGrid.length >= 4 && analyzerGrid.length <= 10;
  const analysis = useMemo(() => analyzeGrid(analyzerGrid), [analyzerGrid]);
  const balance = useMemo(() => computeGridBalanceScore(analyzerGrid), [analyzerGrid]);
  const alreadySaved = isGridSaved(analyzerGrid);
  const probabilities = useMemo(
    () => (isValidGrid ? getMatchProbabilities(analyzerGrid.length) : []),
    [analyzerGrid.length, isValidGrid],
  );

  const historicalMatches = useMemo(() => {
    if (!allTimeStats) return null;
    const statsMap = new Map(allTimeStats.numberStats.map((s) => [s.num, s]));
    return analyzerGrid.map((n) => statsMap.get(n)!).filter(Boolean);
  }, [allTimeStats, analyzerGrid]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
          Analyseur de grille Keno
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] max-w-2xl">
          Saisissez manuellement entre 4 et 10 numéros pour inspecter la structure mathématique de
          votre grille, ses écarts, sa répartition et ses probabilités exactes de correspondance.
        </p>
      </div>

      {/* Selector */}
      <section className="glass-panel rounded-[24px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-800 dark:text-[#F4F7FA]">
              Numéros sélectionnés ({analyzerGrid.length} / 10) :
            </span>
            {analyzerGrid.length === 0 ? (
              <span className="text-xs text-slate-500 dark:text-[#9AA8B8]">
                Aucun numéro sélectionné
              </span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {analyzerGrid.map((n) => (
                  <KenoBall key={n} number={n} size="sm" variant="gold" />
                ))}
              </div>
            )}
          </div>
          {analyzerGrid.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
              {isValidGrid && (
                <>
                  <span className="text-xs font-mono text-teal-700 dark:text-[#36D6D0] tabular-nums">
                    Équilibre : {balance.score}/100 ({balance.label})
                  </span>
                  {balance.score < 92 && (
                    <button
                      type="button"
                      onClick={() => setAnalyzerGrid(optimizeGridBalance(analyzerGrid))}
                      className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-700 dark:text-[#D8BD83] cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Équilibrer</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (alreadySaved) setVaultOpen(true);
                      else saveGrid(analyzerGrid, 'analyseur', `Analyse ${analyzerGrid.length} n°`);
                    }}
                    className={`glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      alreadySaved ? 'text-amber-700 dark:text-[#D8BD83]' : ''
                    }`}
                  >
                    {alreadySaved ? (
                      <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{alreadySaved ? 'Dans le carnet' : 'Sauvegarder'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTicketImage(
                        [analyzerGrid],
                        `Analyseur · ${analyzerGrid.length} numéros`,
                        'ticket-analyseur-keno.png',
                      )
                    }
                    className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-amber-700 dark:text-[#D8BD83]" aria-hidden="true" />
                    <span>Ticket PNG</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setAnalyzerGrid([])}
                className="text-xs text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA] underline underline-offset-4 cursor-pointer"
              >
                Effacer la grille
              </button>
            </div>
          )}
        </div>

        <div className="studio-tray rounded-[18px] p-3 sm:p-4">
          <NumberBoard
            selected={analyzerGrid}
            onToggle={toggleNumber}
            maxSelectable={10}
            highlightVariant="gold"
          />
        </div>

        {!isValidGrid && (
          <p className="text-sm text-amber-800 dark:text-[#D8BD83]">
            Sélectionnez au moins 4 numéros (et au maximum 10) pour afficher l&apos;analyse complète.
          </p>
        )}
      </section>

      {isValidGrid && (
        <div className="space-y-8">
          {/* Primary metrics */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-surface kpi-accent-neutral rounded-[20px] p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Somme totale</p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                {analysis.sum}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#9AA8B8]/80 mt-1">
                Moyenne : {(analysis.sum / analysis.count).toFixed(1)} par n°
              </p>
            </div>
            <div className="glass-surface kpi-accent-teal rounded-[20px] p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Pairs / Impairs</p>
              <p className="text-2xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-1">
                {analysis.evenCount} / {analysis.oddCount}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#9AA8B8]/80 mt-1">
                Équilibre de parité
              </p>
            </div>
            <div className="glass-surface kpi-accent-neutral rounded-[20px] p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Petits (1–28) / Grands (29–56)
              </p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                {analysis.lowCount} / {analysis.highCount}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#9AA8B8]/80 mt-1">
                Amplitude : {analysis.span}
              </p>
            </div>
            <div className="glass-surface kpi-accent-gold rounded-[20px] p-5">
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Consécutifs &amp; écart moyen
              </p>
              <p className="text-2xl font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums mt-1">
                {analysis.consecutivePairs} paire{analysis.consecutivePairs > 1 ? 's' : ''}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-[#9AA8B8]/80 tabular-nums mt-1">
                Écart moy. : {analysis.avgGap.toFixed(2)}
              </p>
            </div>
          </section>

          {/* Decades chart + Mathematical details */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Répartition par dizaines
              </h2>
              <SimpleBarChart
                data={analysis.decades.map((d) => ({
                  label: d.label,
                  value: d.count,
                }))}
                accent="teal"
                height={170}
              />
            </div>

            <div className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Propriétés mathématiques &amp; écarts
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-[#9AA8B8]">Écarts successifs</dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-[#F4F7FA] text-right">
                    {analysis.gaps.map((g) => `+${g}`).join(' · ')}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-[#9AA8B8]">Écart min / max</dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-[#F4F7FA]">
                    {analysis.minGap} / {analysis.maxGap}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-[#9AA8B8]">
                    Nombres premiers ({analysis.primes.length})
                  </dt>
                  <dd className="font-mono tabular-nums text-teal-700 dark:text-[#36D6D0] text-right">
                    {analysis.primes.length > 0 ? analysis.primes.join(', ') : 'Aucun'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-[#9AA8B8]">
                    Multiples de 3 ({analysis.multiplesOf3.length})
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-[#F4F7FA] text-right">
                    {analysis.multiplesOf3.length > 0 ? analysis.multiplesOf3.join(', ') : 'Aucun'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-600 dark:text-[#9AA8B8]">
                    Multiples de 5 ({analysis.multiplesOf5.length})
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-[#F4F7FA] text-right">
                    {analysis.multiplesOf5.length > 0 ? analysis.multiplesOf5.join(', ') : 'Aucun'}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Exact Probability Table for this k */}
          <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Probabilités théoriques exactes pour {analyzerGrid.length} numéros
              </h2>
              <span className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Tirage de 16 numéros parmi 56 · Loi hypergéométrique
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-[#9AA8B8]">
                    <th className="py-2.5 pr-4 font-medium">Bons numéros (j)</th>
                    <th className="py-2.5 px-4 font-medium text-right">Probabilité</th>
                    <th className="py-2.5 pl-4 font-medium text-right">Cote approximative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] font-mono tabular-nums">
                  {probabilities.map((row) => (
                    <tr key={row.matches} className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]">
                      <td className="py-2.5 pr-4 text-slate-900 dark:text-[#F4F7FA]">
                        {row.matches} / {analyzerGrid.length}
                      </td>
                      <td className="py-2.5 px-4 text-right text-teal-700 dark:text-[#36D6D0]">
                        {formatNumberFr(row.probability * 100, 4)} %
                      </td>
                      <td className="py-2.5 pl-4 text-right text-slate-700 dark:text-[#9AA8B8]">
                        {row.oddsOneIn ? `1 sur ${formatNumberFr(row.oddsOneIn, 1)}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Historical comparison if CSV imported */}
          <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Comparaison avec vos statistiques historiques importées
            </h2>
            {!historicalMatches || !allTimeStats ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-600 dark:text-[#9AA8B8]">
                <p>
                  Aucun historique CSV importé. Importez vos tirages pour observer la fréquence
                  passée de ces numéros (à titre purement descriptif, sans valeur prédictive).
                </p>
                <a
                  href="/statistiques"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/statistiques');
                  }}
                  className="glass-btn-secondary self-start sm:self-center px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Importer des tirages
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                  Basé sur {allTimeStats.totalDraws} tirage(s) importé(s). Ces valeurs décrivent
                  uniquement le passé.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-[#9AA8B8]">
                        <th className="py-2 pr-4 font-medium">Numéro</th>
                        <th className="py-2 px-4 font-medium text-right">Sorties</th>
                        <th className="py-2 px-4 font-medium text-right">Présence</th>
                        <th className="py-2 px-4 font-medium text-right">Classement</th>
                        <th className="py-2 pl-4 font-medium text-right">Dernière sortie</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] font-mono tabular-nums">
                      {historicalMatches.map((s) => (
                        <tr key={s.num} className="hover:bg-teal-500/[0.04] dark:hover:bg-white/[0.035] transition-colors">
                          <td className="py-2 pr-4 font-semibold text-amber-700 dark:text-[#D8BD83]">
                            {String(s.num).padStart(2, '0')}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-900 dark:text-[#F4F7FA]">
                            {s.count}
                          </td>
                          <td className="py-2 px-4 text-right text-teal-700 dark:text-[#36D6D0]">
                            {s.percentage.toFixed(1)} %
                          </td>
                          <td className="py-2 px-4 text-right text-slate-700 dark:text-[#9AA8B8]">
                            #{s.rank} / 56
                          </td>
                          <td className="py-2 pl-4 text-right text-slate-600 dark:text-[#9AA8B8]">
                            {s.lastSeenDrawsAgo === null
                              ? 'Jamais vu'
                              : s.lastSeenDrawsAgo === 0
                                ? `Dernier (${s.lastSeenDate})`
                                : `Il y a ${s.lastSeenDrawsAgo} tirage(s)`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          <AnalyzerBacktestSection grid={analyzerGrid} />
        </div>
      )}

      <section className="glass-surface rounded-[20px] p-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
          Comment analyser une grille et simuler des tirages Keno ?
        </h2>
        <p className="text-sm text-slate-700 dark:text-[#9AA8B8] leading-relaxed">
          L&apos;analyseur Keno examine la structure d&apos;une grille de 4 à 10 numéros : somme
          totale, équilibre pairs/impairs, répartition petits/grands et dizaines, écarts successifs,
          nombres premiers et multiples. Il affiche ensuite les probabilités hypergéométriques
          exactes pour un tirage de 16 numéros parmi 56 ainsi qu&apos;une simulation Monte-Carlo sur
          10 000 tirages aléatoires ou sur votre historique CSV.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
          Toutes les combinaisons de même taille ont rigoureusement les mêmes probabilités exactes
          de correspondance. Ces indicateurs servent à documenter vos grilles à titre informatif et
          non à prévoir le résultat d&apos;un tirage.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
          <a
            href="/arene"
            onClick={(e) => {
              e.preventDefault();
              navigate('/arene');
            }}
            className="font-medium text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] underline underline-offset-4"
          >
            Arène de Duel 365 tirages
          </a>
          <a
            href="/statistiques"
            onClick={(e) => {
              e.preventDefault();
              navigate('/statistiques');
            }}
            className="font-medium text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] underline underline-offset-4"
          >
            Statistiques des tirages Keno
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
          <a
            href="/generateur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/generateur');
            }}
            className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
          >
            Générateur de grilles
          </a>
        </div>
      </section>

      <AdSlot placement="tool" />
    </div>
  );
};
