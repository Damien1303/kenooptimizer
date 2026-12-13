import React, { useMemo } from 'react';
import { AdSlot } from '@/src/components/AdSlot';
import { SimpleBarChart } from '@/src/components/Charts';
import { KenoBall, NumberBoard } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import { analyzeGrid, formatNumberFr, getMatchProbabilities } from '@/src/lib/kenoMath';

export const AnalyseurPage: React.FC = () => {
  const { analyzerGrid, setAnalyzerGrid, allTimeStats, navigate } = useKeno();

  const toggleNumber = (num: number) => {
    setAnalyzerGrid((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      if (prev.length >= 10) return prev;
      return [...prev, num].sort((a, b) => a - b);
    });
  };

  const isValidGrid = analyzerGrid.length >= 4 && analyzerGrid.length <= 10;
  const analysis = useMemo(() => analyzeGrid(analyzerGrid), [analyzerGrid]);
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
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white">
          Analyseur de grille Keno
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
          Saisissez manuellement entre 4 et 10 numéros pour inspecter la structure mathématique de
          votre grille, ses écarts, sa répartition et ses probabilités exactes de correspondance.
        </p>
      </div>

      {/* Selector */}
      <section className="glass-panel rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Numéros sélectionnés ({analyzerGrid.length} / 10) :
            </span>
            {analyzerGrid.length === 0 ? (
              <span className="text-xs text-slate-500">Aucun numéro sélectionné</span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {analyzerGrid.map((n) => (
                  <KenoBall key={n} number={n} size="sm" variant="gold" />
                ))}
              </div>
            )}
          </div>
          {analyzerGrid.length > 0 && (
            <button
              type="button"
              onClick={() => setAnalyzerGrid([])}
              className="self-start sm:self-center text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Effacer la grille
            </button>
          )}
        </div>

        <NumberBoard
          selected={analyzerGrid}
          onToggle={toggleNumber}
          maxSelectable={10}
          highlightVariant="gold"
        />

        {!isValidGrid && (
          <p className="text-sm text-amber-800 dark:text-amber-300">
            Sélectionnez au moins 4 numéros (et au maximum 10) pour afficher l&apos;analyse complète.
          </p>
        )}
      </section>

      {isValidGrid && (
        <div className="space-y-8">
          {/* Primary metrics */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-surface rounded-2xl p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">Somme totale</p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {analysis.sum}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Moyenne : {(analysis.sum / analysis.count).toFixed(1)} par n°
              </p>
            </div>
            <div className="glass-surface rounded-2xl p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">Pairs / Impairs</p>
              <p className="text-2xl font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums mt-1">
                {analysis.evenCount} / {analysis.oddCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Équilibre de parité</p>
            </div>
            <div className="glass-surface rounded-2xl p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Petits (1–28) / Grands (29–56)
              </p>
              <p className="text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                {analysis.lowCount} / {analysis.highCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Amplitude : {analysis.span}</p>
            </div>
            <div className="glass-surface rounded-2xl p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Consécutifs &amp; écart moyen
              </p>
              <p className="text-2xl font-mono font-bold text-amber-700 dark:text-[#E5C158] tabular-nums mt-1">
                {analysis.consecutivePairs} paire{analysis.consecutivePairs > 1 ? 's' : ''}
              </p>
              <p className="text-xs font-mono text-slate-500 tabular-nums mt-1">
                Écart moy. : {analysis.avgGap.toFixed(2)}
              </p>
            </div>
          </section>

          {/* Decades chart + Mathematical details */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-surface rounded-2xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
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

            <div className="glass-surface rounded-2xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
                Propriétés mathématiques &amp; écarts
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-slate-400">Écarts successifs</dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-slate-200 text-right">
                    {analysis.gaps.map((g) => `+${g}`).join(' · ')}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-slate-400">Écart min / max</dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {analysis.minGap} / {analysis.maxGap}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-slate-400">
                    Nombres premiers ({analysis.primes.length})
                  </dt>
                  <dd className="font-mono tabular-nums text-teal-700 dark:text-teal-300 text-right">
                    {analysis.primes.length > 0 ? analysis.primes.join(', ') : 'Aucun'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/[0.06] pb-2.5">
                  <dt className="text-slate-600 dark:text-slate-400">
                    Multiples de 3 ({analysis.multiplesOf3.length})
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-slate-200 text-right">
                    {analysis.multiplesOf3.length > 0 ? analysis.multiplesOf3.join(', ') : 'Aucun'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-400">
                    Multiples de 5 ({analysis.multiplesOf5.length})
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-800 dark:text-slate-200 text-right">
                    {analysis.multiplesOf5.length > 0 ? analysis.multiplesOf5.join(', ') : 'Aucun'}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Exact Probability Table for this k */}
          <section className="glass-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
                Probabilités théoriques exactes pour {analyzerGrid.length} numéros
              </h2>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                Tirage de 16 numéros parmi 56 · Loi hypergéométrique
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Bons numéros (j)</th>
                    <th className="py-2.5 px-4 font-medium text-right">Probabilité</th>
                    <th className="py-2.5 pl-4 font-medium text-right">Cote approximative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] font-mono tabular-nums">
                  {probabilities.map((row) => (
                    <tr key={row.matches} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-4 text-slate-900 dark:text-white">
                        {row.matches} / {analyzerGrid.length}
                      </td>
                      <td className="py-2.5 px-4 text-right text-teal-700 dark:text-teal-300">
                        {formatNumberFr(row.probability * 100, 4)} %
                      </td>
                      <td className="py-2.5 pl-4 text-right text-slate-700 dark:text-slate-300">
                        {row.oddsOneIn ? `1 sur ${formatNumberFr(row.oddsOneIn, 1)}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Historical comparison if CSV imported */}
          <section className="glass-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
              Comparaison avec vos statistiques historiques importées
            </h2>
            {!historicalMatches || !allTimeStats ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
                <p>
                  Aucun historique CSV importé. Importez vos tirages pour observer la fréquence
                  passée de ces numéros (à titre purement descriptif, sans valeur prédictive).
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/statistiques')}
                  className="self-start sm:self-center px-4 py-2 rounded-xl text-xs font-semibold border border-teal-600/35 text-teal-800 hover:bg-teal-500/10 dark:border-teal-400/35 dark:text-teal-200 dark:hover:bg-teal-400/10 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Importer des tirages
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Basé sur {allTimeStats.totalDraws} tirage(s) importé(s). Ces valeurs décrivent
                  uniquement le passé.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400">
                        <th className="py-2 pr-4 font-medium">Numéro</th>
                        <th className="py-2 px-4 font-medium text-right">Sorties</th>
                        <th className="py-2 px-4 font-medium text-right">Présence</th>
                        <th className="py-2 px-4 font-medium text-right">Classement</th>
                        <th className="py-2 pl-4 font-medium text-right">Dernière sortie</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] font-mono tabular-nums">
                      {historicalMatches.map((s) => (
                        <tr key={s.num}>
                          <td className="py-2 pr-4 font-semibold text-amber-700 dark:text-[#E5C158]">
                            {String(s.num).padStart(2, '0')}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-900 dark:text-white">
                            {s.count}
                          </td>
                          <td className="py-2 px-4 text-right text-teal-700 dark:text-teal-300">
                            {s.percentage.toFixed(1)} %
                          </td>
                          <td className="py-2 px-4 text-right text-slate-700 dark:text-slate-300">
                            #{s.rank} / 56
                          </td>
                          <td className="py-2 pl-4 text-right text-slate-600 dark:text-slate-400">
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
        </div>
      )}

      <AdSlot placement="tool" />
    </div>
  );
};
