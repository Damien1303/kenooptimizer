import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Image as ImageIcon,
  Play,
  SearchCheck,
  Trash2,
  X,
} from 'lucide-react';
import { KenoBall } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import { playFinishChord, playMatchChime } from '@/src/lib/kenoAudio';
import {
  KENO_DRAW_SIZE,
  KENO_MAX_NUMBER,
  KENO_MULTIPLIERS,
  analyzeGrid,
  computeGridBalanceScore,
  exportGridsToCsv,
} from '@/src/lib/kenoMath';
import { downloadTicketImage } from '@/src/lib/ticketImage';

const SOURCE_LABELS: Record<string, string> = {
  hero: 'Studio Flash',
  generateur: 'Générateur',
  analyseur: 'Analyseur',
  reducteur: 'Réducteur',
};

function drawRandom16(): { drawn: number[]; multiplier: number } {
  const pool = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1);
  for (let i = 0; i < KENO_DRAW_SIZE; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return {
    drawn: pool.slice(0, KENO_DRAW_SIZE).sort((a, b) => a - b),
    multiplier: KENO_MULTIPLIERS[Math.floor(Math.random() * KENO_MULTIPLIERS.length)],
  };
}

export const SavedGridsDrawer: React.FC = () => {
  const {
    vaultOpen,
    setVaultOpen,
    savedGrids,
    removeSavedGrid,
    clearSavedGrids,
    sendGridToAnalyzer,
    navigate,
    soundEnabled,
  } = useKeno();

  const [simDraw, setSimDraw] = useState<{ drawn: number[]; multiplier: number } | null>(null);

  useEffect(() => {
    if (!vaultOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVaultOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [vaultOpen, setVaultOpen]);

  const drawnSet = useMemo(() => new Set(simDraw?.drawn ?? []), [simDraw]);

  const bestScore = useMemo(() => {
    if (!simDraw || savedGrids.length === 0) return 0;
    return Math.max(...savedGrids.map((g) => g.numbers.filter((n) => drawnSet.has(n)).length));
  }, [simDraw, savedGrids, drawnSet]);

  if (!vaultOpen) return null;

  const handleSimulateAll = () => {
    const next = drawRandom16();
    setSimDraw(next);
    if (soundEnabled) {
      const nextSet = new Set(next.drawn);
      const anyGoodHit = savedGrids.some((g) => g.numbers.filter((n) => nextSet.has(n)).length >= 4);
      if (anyGoodHit) playMatchChime();
      else playFinishChord();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Fermer le carnet de grilles"
        onClick={() => setVaultOpen(false)}
        className="fixed inset-0 bg-slate-950/50 dark:bg-black/65 backdrop-blur-sm cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-vault-title"
        className="relative z-10 w-full sm:max-w-xl h-full bg-white/95 dark:bg-[#0D1524]/95 backdrop-blur-2xl border-l border-slate-200/80 dark:border-white/12 shadow-2xl flex flex-col animate-page-enter"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 dark:bg-[#36D6D0]/15 border border-teal-600/25 dark:border-[#36D6D0]/30 flex items-center justify-center text-teal-700 dark:text-[#36D6D0]">
              <Bookmark className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="saved-vault-title"
                className="text-base font-display font-bold text-slate-900 dark:text-[#F4F7FA]"
              >
                Mon Carnet de Grilles ({savedGrids.length}/30)
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Sauvegarde locale · Export ticket PNG &amp; test multi-grilles
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVaultOpen(false)}
            aria-label="Fermer le carnet"
            className="w-9 h-9 rounded-xl glass-btn-secondary inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Toolbar */}
        {savedGrids.length > 0 && (
          <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-white/[0.08] space-y-3 bg-slate-50/70 dark:bg-white/[0.02]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSimulateAll}
                className="glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Tester sur 1 tirage 20 h</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadTicketImage(
                    savedGrids.map((g) => g.numbers),
                    'Mon Carnet Keno Optimizer',
                  )
                }
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-700 dark:text-[#D8BD83]" aria-hidden="true" />
                <span>Ticket PNG</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  exportGridsToCsv(
                    savedGrids.map((g) => g.numbers),
                    'carnet-keno-optimizer.csv',
                  )
                }
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>CSV</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearSavedGrids();
                  setSimDraw(null);
                }}
                className="ml-auto inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vider</span>
              </button>
            </div>

            {simDraw && (
              <div className="rounded-xl border border-amber-500/30 dark:border-[#D8BD83]/30 bg-amber-500/10 dark:bg-[#D8BD83]/10 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-[#F4F7FA]">
                    Tirage simulé · Meilleure grille :{' '}
                    <span className="font-mono text-amber-700 dark:text-[#D8BD83]">
                      {bestScore} numéros
                    </span>
                  </span>
                  <span className="font-mono font-bold text-amber-800 dark:text-[#D8BD83]">
                    Mult. x{simDraw.multiplier}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {simDraw.drawn.map((n) => (
                    <span
                      key={n}
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-[10px] font-semibold bg-white/80 dark:bg-[#17263A] border border-slate-300/70 dark:border-white/15 text-slate-800 dark:text-[#F4F7FA]"
                    >
                      {String(n).padStart(2, '0')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Saved Grids List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {savedGrids.length === 0 ? (
            <div className="glass-surface rounded-2xl p-8 text-center space-y-4 mt-4">
              <p className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Votre carnet est vide pour l&apos;instant
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
                Cliquez sur l&apos;icône signet (« Sauvegarder ») dans le Studio Flash, le
                Générateur, le Réducteur ou l&apos;Analyseur pour conserver vos grilles préférées,
                les tester ensemble et exporter un ticket PNG.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVaultOpen(false);
                  navigate('/generateur');
                }}
                className="glass-btn-primary px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Créer des grilles
              </button>
            </div>
          ) : (
            savedGrids.map((item, idx) => {
              const info = analyzeGrid(item.numbers);
              const balance = computeGridBalanceScore(item.numbers);
              const hits = simDraw ? item.numbers.filter((n) => drawnSet.has(n)).length : 0;

              return (
                <div
                  key={item.id}
                  className="glass-surface rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-slate-500 dark:text-[#9AA8B8]">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-[#F4F7FA] truncate">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
                        · {SOURCE_LABELS[item.source] ?? item.source}
                      </span>
                    </div>

                    {simDraw ? (
                      <span className="font-mono font-bold text-amber-700 dark:text-[#D8BD83] tabular-nums shrink-0">
                        {hits} / {item.numbers.length} bon{hits > 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-teal-700 dark:text-[#36D6D0] tabular-nums shrink-0">
                        Équilibre {balance.score}/100
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.numbers.map((n) => {
                      const isHit = simDraw !== null && drawnSet.has(n);
                      return (
                        <KenoBall
                          key={n}
                          number={n}
                          size="sm"
                          variant={simDraw ? (isHit ? 'gold' : 'neutral') : 'teal'}
                        />
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.06] text-[11px]">
                    <span className="font-mono text-slate-500 dark:text-[#9AA8B8] tabular-nums">
                      Somme {info.sum} · P/I {info.evenCount}/{info.oddCount}
                    </span>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTicketImage(
                            [item.numbers],
                            item.label,
                            `ticket-grille-${item.numbers.length}n.png`,
                          )
                        }
                        className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] font-medium cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>PNG</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setVaultOpen(false);
                          sendGridToAnalyzer(item.numbers);
                        }}
                        className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] font-medium cursor-pointer"
                      >
                        <SearchCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Analyser</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeSavedGrid(item.id)}
                        aria-label={`Supprimer ${item.label}`}
                        className="text-rose-700 hover:text-rose-600 dark:text-rose-300 dark:hover:text-rose-200 cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
