import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { InteractiveLineChart, SimpleBarChart } from '@/src/components/Charts';
import { Heatmap56Board } from '@/src/components/Heatmap56Board';
import { KenoBall } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  CSV_TEMPLATE_HEADERS,
  computePeriodStats,
  filterDrawsByPeriod,
  parseKenoCsv,
  sortDrawsDesc,
} from '@/src/lib/kenoCsv';
import { downloadCsvFile } from '@/src/lib/kenoMath';
import type { CsvImportReport, StatsPeriod } from '@/src/types/keno';

const PERIOD_OPTIONS: { key: StatsPeriod; label: string }[] = [
  { key: '30', label: '30 derniers tirages' },
  { key: '50', label: '50 derniers tirages' },
  { key: '100', label: '100 derniers tirages' },
  { key: '12m', label: '12 derniers mois' },
  { key: 'year', label: 'Année complète' },
  { key: 'all', label: "Tout l'historique" },
];

export const StatistiquesPage: React.FC = () => {
  const { historyDraws, setHistoryDraws, openVaultWithDraw } = useKeno();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [period, setPeriod] = useState<StatsPeriod>('all');
  const [dateSearch, setDateSearch] = useState<string>('');
  const [pastedCsv, setPastedCsv] = useState<string>('');
  const [showPasteBox, setShowPasteBox] = useState<boolean>(false);
  const [importReport, setImportReport] = useState<CsvImportReport | null>(null);
  const [sortBy, setSortBy] = useState<'num' | 'count_desc' | 'count_asc' | 'absent'>('count_desc');
  const [chartMetric, setChartMetric] = useState<'sum' | 'even' | 'consecutive'>('sum');
  const [showFdjGuide, setShowFdjGuide] = useState<boolean>(() => historyDraws.length === 0);

  const processCsvText = (text: string) => {
    const { newDraws, report } = parseKenoCsv(text, historyDraws);
    setImportReport(report);
    if (newDraws.length > 0) {
      setHistoryDraws((prev) => sortDrawsDesc([...prev, ...newDraws]));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result ?? '');
      processCsvText(content);
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleDownloadBlankTemplate = () => {
    downloadCsvFile('modele-tirages-keno.csv', CSV_TEMPLATE_HEADERS, []);
  };

  const periodDraws = useMemo(
    () => filterDrawsByPeriod(historyDraws, period),
    [historyDraws, period],
  );

  const stats = useMemo(() => {
    if (periodDraws.length === 0) return null;
    return computePeriodStats(periodDraws);
  }, [periodDraws]);

  const sortedNumberStats = useMemo(() => {
    if (!stats) return [];
    const copy = [...stats.numberStats];
    if (sortBy === 'num') return copy.sort((a, b) => a.num - b.num);
    if (sortBy === 'count_asc') return copy.sort((a, b) => a.count - b.count || a.num - b.num);
    if (sortBy === 'absent') {
      return copy.sort(
        (a, b) => (b.lastSeenDrawsAgo ?? 999999) - (a.lastSeenDrawsAgo ?? 999999) || a.num - b.num,
      );
    }
    return copy.sort((a, b) => b.count - a.count || a.num - b.num);
  }, [stats, sortBy]);

  const filteredHistoryRows = useMemo(() => {
    const q = dateSearch.trim().toLowerCase();
    if (!q) return periodDraws;
    return periodDraws.filter(
      (d) => d.date.includes(q) || d.drawLabel.toLowerCase().includes(q),
    );
  }, [periodDraws, dateSearch]);

  const chartPoints = useMemo(() => {
    if (!stats) return [];
    return stats.timeline.map((t) => ({
      label: t.date,
      value:
        chartMetric === 'sum'
          ? t.sum
          : chartMetric === 'even'
            ? t.evenCount
            : t.consecutivePairs,
    }));
  }, [stats, chartMetric]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
          Statistiques et historique Keno
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] max-w-3xl">
          Importez manuellement vos tirages officiels au format CSV. Les statistiques ci-dessous
          décrivent exclusivement les tirages importés et ne constituent jamais une prédiction des
          tirages futurs.
        </p>
      </div>

      {/* CSV Import Panel */}
      <section className="glass-panel rounded-[24px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              Importation manuelle CSV (Format 56 numéros)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9AA8B8]">
              Colonnes attendues :{' '}
              <span className="font-mono text-slate-800 dark:text-[#F4F7FA]">A : Date</span> ·{' '}
              <span className="font-mono text-slate-800 dark:text-[#F4F7FA]">
                B à Q : N1 à N16
              </span>{' '}
              ·{' '}
              <span className="font-mono text-slate-800 dark:text-[#F4F7FA]">
                R : Multiplicateur
              </span>{' '}
              · <span className="font-mono text-slate-800 dark:text-[#F4F7FA]">S : Tirage</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>Importer un fichier CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPasteBox((v) => !v)}
              className="glass-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Coller du texte CSV</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBlankTemplate}
              className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Modèle CSV vierge</span>
            </button>
            {historyDraws.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setHistoryDraws([]);
                  setImportReport(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-500/10 border border-rose-300 dark:text-rose-300 dark:border-rose-500/25 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Vider l&apos;historique</span>
              </button>
            )}
          </div>
        </div>

        {showPasteBox && (
          <div className="space-y-3 border-t border-slate-200/80 dark:border-white/[0.08] pt-4">
            <label className="block text-xs text-slate-700 dark:text-[#9AA8B8]">
              Collez vos lignes CSV (séparateur point-virgule ou virgule, format JJ/MM/AAAA ou
              AAAA-MM-JJ) :
            </label>
            <textarea
              rows={5}
              value={pastedCsv}
              onChange={(e) => setPastedCsv(e.target.value)}
              placeholder="2026-12-12;2;5;9;11;14;18;21;25;29;33;36;40;44;48;52;55;2;20h"
              className="w-full rounded-xl bg-white/90 dark:bg-[#080B12]/75 border border-slate-300/80 dark:border-white/15 p-3 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/45"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  processCsvText(pastedCsv);
                  setPastedCsv('');
                }}
                disabled={!pastedCsv.trim()}
                className="glass-btn-primary px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Valider et importer
              </button>
            </div>
          </div>
        )}

        {/* Import Report */}
        {importReport && (
          <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 text-teal-700 dark:text-[#36D6D0] font-medium">
                <CheckCircle2 className="w-4 h-4" />
                {importReport.acceptedCount} ligne(s) acceptée(s)
              </span>
              <span className="text-slate-400 dark:text-slate-500">·</span>
              <span
                className={
                  importReport.rejectedCount > 0
                    ? 'text-amber-700 dark:text-[#D8BD83] font-medium'
                    : 'text-slate-600 dark:text-[#9AA8B8]'
                }
              >
                {importReport.rejectedCount} ligne(s) rejetée(s)
              </span>
              {importReport.duplicateCount > 0 && (
                <>
                  <span className="text-slate-400 dark:text-slate-500">·</span>
                  <span className="text-slate-600 dark:text-[#9AA8B8]">
                    dont {importReport.duplicateCount} doublon(s)
                  </span>
                </>
              )}
            </div>

            {importReport.errors.length > 0 && (
              <div className="rounded-xl border border-amber-300 dark:border-[#D8BD83]/35 bg-amber-50/90 dark:bg-amber-950/25 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-[#D8BD83]" />
                  <span>Détail des anomalies détectées et comment corriger :</span>
                </div>
                <ul className="space-y-1 text-xs text-amber-900 dark:text-amber-100/90 max-h-40 overflow-y-auto font-mono">
                  {importReport.errors.slice(0, 20).map((err, i) => (
                    <li key={i}>
                      Ligne {err.line} : {err.reason}
                    </li>
                  ))}
                  {importReport.errors.length > 20 && (
                    <li>… et {importReport.errors.length - 20} autre(s) ligne(s) rejetée(s).</li>
                  )}
                </ul>
                <p className="text-xs text-slate-700 dark:text-[#9AA8B8] pt-1">
                  Vérifiez que chaque ligne possède bien 19 colonnes (Date en A, 16 entiers uniques
                  entre 1 et 56 de B à Q, Multiplicateur 1/2/3/5 en R et libellé de tirage en S).
                </p>
              </div>
            )}
          </div>
        )}

        {/* Official FDJ Archive Guide */}
        <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-4 space-y-3">
          <button
            type="button"
            onClick={() => setShowFdjGuide((v) => !v)}
            aria-expanded={showFdjGuide}
            className="w-full flex items-center justify-between gap-3 text-left text-sm font-medium text-teal-800 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] transition-colors cursor-pointer"
          >
            <span>
              Comment télécharger l&apos;historique officiel au format CSV sur le site de la FDJ ?
            </span>
            {showFdjGuide ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" />
            )}
          </button>

          {showFdjGuide && (
            <div className="glass-surface rounded-xl p-4 sm:p-5 space-y-4 text-xs sm:text-sm text-slate-700 dark:text-[#9AA8B8] leading-relaxed">
              <p>
                La Française des Jeux met librement à disposition les archives publiques de ses
                tirages sur son site officiel. Keno Optimizer n&apos;établit aucune connexion
                automatique aux serveurs FDJ : l&apos;import reste 100 % manuel et traité localement
                dans votre navigateur.
              </p>

              <ol className="space-y-2 list-decimal list-inside text-slate-700 dark:text-[#9AA8B8]">
                <li>
                  Rendez-vous sur la page officielle des archives Keno sur{' '}
                  <a
                    href="https://www.fdj.fr/jeux-de-tirage/keno/historique"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] underline underline-offset-4"
                  >
                    <span>fdj.fr/jeux-de-tirage/keno/historique</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>{' '}
                  (rubrique{' '}
                  <strong className="text-slate-900 dark:text-[#F4F7FA]">
                    Keno &gt; Historique des tirages
                  </strong>
                  ).
                </li>
                <li>
                  Téléchargez l&apos;archive correspondant exclusivement à la formule actuelle à{' '}
                  <strong className="text-slate-900 dark:text-[#F4F7FA]">56 numéros</strong> (période{' '}
                  <span className="text-amber-700 dark:text-[#D8BD83] font-medium">
                    « Depuis novembre 2025 »
                  </span>
                  , 16 numéros tirés parmi 56 ; les archives antérieures à 70 numéros ne sont pas
                  compatibles).
                </li>
                <li>
                  Décompressez le dossier{' '}
                  <span className="font-mono text-slate-900 dark:text-[#F4F7FA]">.zip</span>{' '}
                  téléchargé pour en extraire le fichier{' '}
                  <span className="font-mono text-slate-900 dark:text-[#F4F7FA]">.csv</span>.
                </li>
                <li>
                  Cliquez sur{' '}
                  <strong className="text-slate-900 dark:text-[#F4F7FA]">
                    « Importer un fichier CSV »
                  </strong>{' '}
                  ci-dessus et sélectionnez ce fichier : notre outil reconnaît automatiquement les
                  colonnes officielles (<span className="font-mono">date_de_tirage</span>,{' '}
                  <span className="font-mono">boule1</span> à{' '}
                  <span className="font-mono">boule16</span>,{' '}
                  <span className="font-mono">multiplicateur</span>) ainsi que le format de
                  référence <span className="font-mono">Date ; N1..N16 ; Multiplicateur ; Tirage</span>.
                </li>
              </ol>
            </div>
          )}
        </div>
      </section>

      {/* Empty State — strictly NO fake statistics */}
      {historyDraws.length === 0 ? (
        <section className="glass-surface rounded-[22px] p-8 sm:p-12 text-center space-y-4">
          <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
            Aucun tirage importé pour l&apos;instant
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#9AA8B8] max-w-xl mx-auto leading-relaxed">
            Keno Optimizer n&apos;affiche aucune statistique fictive ou simulée. Importez votre
            propre fichier CSV contenant vos tirages passés pour débloquer les fréquences des 56
            numéros, les paires observées, les dizaines et les graphiques d&apos;évolution.
          </p>
        </section>
      ) : (
        <div className="space-y-8">
          {/* Period Selector */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-[#080B12]/70 border border-slate-200/80 dark:border-white/[0.08]">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPeriod(opt.key)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    period === opt.key
                      ? 'bg-white text-teal-900 border border-teal-500/50 shadow-sm dark:bg-[#36D6D0]/20 dark:text-[#EEFFFE] dark:border-[#36D6D0]/45 dark:shadow-none'
                      : 'text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-slate-600 dark:text-[#9AA8B8] tabular-nums">
              {periodDraws.length} tirage(s) dans la période · {historyDraws.length} au total
            </span>
          </section>

          {stats && (
            <>
              {/* KPI Summary */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-surface rounded-[20px] p-4 sm:p-5">
                  <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                    Somme moyenne des 16 n°
                  </p>
                  <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                    {stats.avgSum.toFixed(1)}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-[#9AA8B8]/80 tabular-nums mt-0.5">
                    Min {stats.minSum} · Max {stats.maxSum}
                  </p>
                </div>
                <div className="glass-surface rounded-[20px] p-4 sm:p-5">
                  <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">Parité observée</p>
                  <p className="text-2xl font-mono font-bold text-teal-700 dark:text-[#36D6D0] tabular-nums mt-1">
                    {((stats.evenTotal / (stats.evenTotal + stats.oddTotal)) * 100).toFixed(1)} %
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-[#9AA8B8]/80 tabular-nums mt-0.5">
                    {stats.evenTotal} pairs / {stats.oddTotal} impairs
                  </p>
                </div>
                <div className="glass-surface rounded-[20px] p-4 sm:p-5">
                  <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                    Consécutifs par tirage
                  </p>
                  <p className="text-2xl font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums mt-1">
                    {stats.avgConsecutivePairs.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#9AA8B8]/80 mt-0.5">
                    Paires adjacentes en moyenne
                  </p>
                </div>
                <div className="glass-surface rounded-[20px] p-4 sm:p-5">
                  <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                    Paire la plus fréquente
                  </p>
                  <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums mt-1">
                    {stats.topPairs[0]
                      ? `${String(stats.topPairs[0].a).padStart(2, '0')} – ${String(stats.topPairs[0].b).padStart(2, '0')}`
                      : '—'}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-[#9AA8B8]/80 tabular-nums mt-0.5">
                    {stats.topPairs[0]
                      ? `${stats.topPairs[0].count} fois (${stats.topPairs[0].percentage.toFixed(1)} %)`
                      : ''}
                  </p>
                </div>
              </section>

              {/* Charts: Decades + Timeline Evolution */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
                  <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                    Répartition observée par dizaines
                  </h2>
                  <SimpleBarChart
                    data={stats.decades.map((d) => ({
                      label: d.label,
                      value: d.count,
                      subLabel: `${d.percentage.toFixed(1)}%`,
                    }))}
                    accent="teal"
                    height={190}
                  />
                </div>

                <div className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                      Évolution chronologique
                    </h2>
                    <div className="flex gap-1 p-1 rounded-lg bg-slate-100/90 dark:bg-[#080B12]/70 border border-slate-200/80 dark:border-white/[0.08]">
                      {(
                        [
                          { key: 'sum', label: 'Somme' },
                          { key: 'even', label: 'Pairs' },
                          { key: 'consecutive', label: 'Consécutifs' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setChartMetric(m.key)}
                          className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                            chartMetric === m.key
                              ? 'bg-white text-teal-900 shadow-sm dark:bg-[#36D6D0]/20 dark:text-[#36D6D0] dark:shadow-none'
                              : 'text-slate-600 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <InteractiveLineChart
                    points={chartPoints}
                    valueLabel={
                      chartMetric === 'sum'
                        ? 'Somme du tirage'
                        : chartMetric === 'even'
                          ? 'Numéros pairs'
                          : 'Paires consécutives'
                    }
                    accent="gold"
                  />
                </div>
              </section>

              {/* Interactive 56-number Heatmap */}
              <Heatmap56Board numberStats={stats.numberStats} />

              {/* Frequency of 56 numbers */}
              <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                    Fréquence et classement des 56 numéros
                  </h2>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {(
                      [
                        { key: 'count_desc', label: 'Plus fréquents' },
                        { key: 'count_asc', label: 'Moins fréquents' },
                        { key: 'absent', label: 'Plus anciens absents' },
                        { key: 'num', label: 'Ordre 1–56' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => setSortBy(s.key)}
                        className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                          sortBy === s.key
                            ? 'bg-teal-500/18 border-teal-600/50 text-teal-950 dark:bg-[#36D6D0]/20 dark:border-[#36D6D0]/55 dark:text-[#EEFFFE]'
                            : 'bg-white/80 border-slate-300/80 text-slate-600 hover:text-slate-900 dark:bg-[#17263A]/55 dark:border-white/10 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[420px]">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-slate-100/95 dark:bg-[#101827]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-[#9AA8B8]">
                      <tr>
                        <th className="py-2.5 pr-4 font-medium">Numéro</th>
                        <th className="py-2.5 px-4 font-medium text-right">Rang</th>
                        <th className="py-2.5 px-4 font-medium text-right">Sorties</th>
                        <th className="py-2.5 px-4 font-medium text-right">Présence</th>
                        <th className="py-2.5 pl-4 font-medium text-right">Dernière apparition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] font-mono tabular-nums">
                      {sortedNumberStats.map((row) => (
                        <tr key={row.num} className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]">
                          <td className="py-2 pr-4 font-semibold text-teal-700 dark:text-[#36D6D0]">
                            {String(row.num).padStart(2, '0')}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-600 dark:text-[#9AA8B8]">
                            #{row.rank}
                          </td>
                          <td className="py-2 px-4 text-right text-slate-900 dark:text-[#F4F7FA]">
                            {row.count}
                          </td>
                          <td className="py-2 px-4 text-right text-amber-700 dark:text-[#D8BD83]">
                            {row.percentage.toFixed(1)} %
                          </td>
                          <td className="py-2 pl-4 text-right text-slate-600 dark:text-[#9AA8B8]">
                            {row.lastSeenDrawsAgo === null
                              ? 'Absent sur la période'
                              : row.lastSeenDrawsAgo === 0
                                ? `Dernier (${row.lastSeenDate})`
                                : `${row.lastSeenDrawsAgo} tirage(s) · ${row.lastSeenDate}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Top Pairs */}
              <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
                <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                  Paires les plus fréquemment observées
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stats.topPairs.map((pair) => (
                    <div
                      key={`${pair.a}-${pair.b}`}
                      className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#17263A]/45 px-4 py-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <KenoBall number={pair.a} size="sm" variant="gold" />
                        <KenoBall number={pair.b} size="sm" variant="gold" />
                      </div>
                      <div className="text-right font-mono tabular-nums text-xs">
                        <p className="text-slate-900 dark:text-[#F4F7FA] font-semibold">
                          {pair.count} sorties
                        </p>
                        <p className="text-slate-600 dark:text-[#9AA8B8]">
                          {pair.percentage.toFixed(1)} %
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Chronological Draw History & Date Search */}
              <section className="glass-surface rounded-[22px] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                    Historique chronologique des tirages
                  </h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 dark:text-[#9AA8B8]/70 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={dateSearch}
                      onChange={(e) => setDateSearch(e.target.value)}
                      placeholder="Rechercher une date (AAAA-MM)..."
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/90 dark:bg-[#101827]/85 border border-slate-300/80 dark:border-white/12 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[380px]">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-slate-100/95 dark:bg-[#101827]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-[#9AA8B8]">
                      <tr>
                        <th className="py-2.5 pr-4 font-medium">Date</th>
                        <th className="py-2.5 px-3 font-medium">Tirage</th>
                        <th className="py-2.5 px-3 font-medium">16 numéros tirés</th>
                        <th className="py-2.5 px-3 font-medium text-right">Mult.</th>
                        <th className="py-2.5 pl-3 font-medium text-right">Carnet</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] font-mono tabular-nums">
                      {filteredHistoryRows.slice(0, 100).map((draw) => (
                        <tr key={draw.id} className="hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]">
                          <td className="py-2.5 pr-4 text-slate-900 dark:text-[#F4F7FA] whitespace-nowrap">
                            {draw.date}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-[#9AA8B8] whitespace-nowrap">
                            {draw.drawLabel}
                          </td>
                          <td className="py-2.5 px-3 text-teal-800 dark:text-[#36D6D0]/90">
                            {draw.numbers.map((n) => String(n).padStart(2, '0')).join(' · ')}
                          </td>
                          <td className="py-2.5 px-3 text-right text-amber-700 dark:text-[#D8BD83]">
                            x{draw.multiplier}
                          </td>
                          <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                openVaultWithDraw(
                                  draw.numbers,
                                  draw.multiplier,
                                  `Tirage du ${draw.date} (${draw.drawLabel})`,
                                )
                              }
                              className="text-xs font-sans font-semibold text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] cursor-pointer"
                            >
                              Tester
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}

      <AdSlot placement="tool" />
    </div>
  );
};
