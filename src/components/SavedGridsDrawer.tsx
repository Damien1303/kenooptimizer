import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckSquare,
  Download,
  Image as ImageIcon,
  Pencil,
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
  formatNumberFr,
  getMatchProbabilities,
} from '@/src/lib/kenoMath';
import { downloadTicketImage } from '@/src/lib/ticketImage';

const SOURCE_LABELS: Record<string, string> = {
  hero: 'Studio Flash',
  generateur: 'Générateur',
  analyseur: 'Analyseur',
  reducteur: 'Réducteur',
  arene: 'Arène',
};

function drawRandom16(): { drawn: number[]; multiplier: number; title: string } {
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
    title: 'Tirage simulé 20 h',
  };
}

function parse16Numbers(raw: string): number[] | null {
  const tokens = raw
    .trim()
    .split(/[\s,;.\-/|]+/)
    .filter(Boolean);
  const nums: number[] = [];
  const seen = new Set<number>();
  for (const tok of tokens) {
    const val = Number(tok);
    if (!Number.isInteger(val) || val < 1 || val > KENO_MAX_NUMBER || seen.has(val)) {
      return null;
    }
    seen.add(val);
    nums.push(val);
  }
  if (nums.length !== KENO_DRAW_SIZE) return null;
  return nums.sort((a, b) => a - b);
}

export const SavedGridsDrawer: React.FC = () => {
  const {
    vaultOpen,
    setVaultOpen,
    savedGrids,
    renameSavedGrid,
    removeSavedGrid,
    clearSavedGrids,
    sendGridToAnalyzer,
    navigate,
    soundEnabled,
    historyDraws,
    vaultCheckDraw,
    setVaultCheckDraw,
  } = useKeno();

  const [manualCheckerOpen, setManualCheckerOpen] = useState<boolean>(false);
  const [manualDrawInput, setManualDrawInput] = useState<string>('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');

  useEffect(() => {
    if (!vaultOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVaultOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [vaultOpen, setVaultOpen]);

  const drawnSet = useMemo(() => new Set(vaultCheckDraw?.drawn ?? []), [vaultCheckDraw]);

  const bestScore = useMemo(() => {
    if (!vaultCheckDraw || savedGrids.length === 0) return 0;
    return Math.max(...savedGrids.map((g) => g.numbers.filter((n) => drawnSet.has(n)).length));
  }, [vaultCheckDraw, savedGrids, drawnSet]);

  if (!vaultOpen) return null;

  const handleSimulateAll = () => {
    const next = drawRandom16();
    setVaultCheckDraw(next);
    setManualError(null);
    if (soundEnabled) {
      const nextSet = new Set(next.drawn);
      const anyGoodHit = savedGrids.some((g) => g.numbers.filter((n) => nextSet.has(n)).length >= 4);
      if (anyGoodHit) playMatchChime();
      else playFinishChord();
    }
  };

  const handleManualCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parse16Numbers(manualDrawInput);
    if (!parsed) {
      setManualError('Saisissez exactement 16 numéros distincts compris entre 1 et 56.');
      return;
    }
    setManualError(null);
    setVaultCheckDraw({
      drawn: parsed,
      multiplier: 1,
      title: 'Tirage vérifié manuellement',
    });
    if (soundEnabled) playMatchChime();
  };

  const handleSelectCsvDraw = (drawId: string) => {
    const found = historyDraws.find((d) => d.id === drawId);
    if (!found) return;
    setManualError(null);
    setVaultCheckDraw({
      drawn: found.numbers,
      multiplier: found.multiplier,
      title: `Tirage du ${found.date} (${found.drawLabel})`,
    });
    if (soundEnabled) playFinishChord();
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
        className="relative z-10 w-full sm:max-w-xl h-full drawer-glass border-l border-slate-200/80 dark:border-white/12 flex flex-col animate-page-enter"
      >
        {/* Header */}
        <div className="relative px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-500/35 to-transparent dark:via-[#36D6D0]/40"
          />
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500/20 to-teal-500/5 dark:from-[#36D6D0]/22 dark:to-[#36D6D0]/5 border border-teal-600/25 dark:border-[#36D6D0]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] flex items-center justify-center text-teal-700 dark:text-[#4AE3DD]">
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
                Sauvegarde locale · Vérificateur 16 numéros &amp; Ticket PNG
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
                <span>Simuler 20 h</span>
              </button>

              <button
                type="button"
                onClick={() => setManualCheckerOpen((v) => !v)}
                aria-expanded={manualCheckerOpen}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" aria-hidden="true" />
                <span>Vérifier un tirage</span>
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
                <span>PNG</span>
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
                  setVaultCheckDraw(null);
                }}
                className="ml-auto inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vider</span>
              </button>
            </div>

            {manualCheckerOpen && (
              <div className="studio-tray rounded-xl p-3 space-y-2.5">
                {historyDraws.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <label
                      htmlFor="vault-csv-draw-select"
                      className="text-[11px] font-medium text-slate-600 dark:text-[#9AA8B8] shrink-0"
                    >
                      Depuis votre CSV :
                    </label>
                    <select
                      id="vault-csv-draw-select"
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) handleSelectCsvDraw(e.target.value);
                      }}
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white/90 dark:bg-[#101827] border border-slate-300/80 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-[#F4F7FA]"
                    >
                      <option value="">Choisir un tirage importé…</option>
                      {historyDraws.slice(0, 20).map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.date} · {d.drawLabel} (Mult. x{d.multiplier})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <form onSubmit={handleManualCheck} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={manualDrawInput}
                    onChange={(e) => setManualDrawInput(e.target.value)}
                    placeholder="Collez 16 numéros (ex: 2 5 9 11 14 ... 55)"
                    aria-label="16 numéros du tirage à vérifier"
                    className="flex-1 h-9 px-3 rounded-lg bg-white/90 dark:bg-[#101827] border border-slate-300/80 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/55"
                  />
                  <button
                    type="submit"
                    className="glass-btn-primary px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Vérifier
                  </button>
                </form>

                {manualError && (
                  <p className="text-[11px] text-rose-700 dark:text-rose-300">{manualError}</p>
                )}
              </div>
            )}

            {vaultCheckDraw && (
              <div className="rounded-xl border border-amber-500/35 dark:border-[#E4C98F]/40 bg-gradient-to-br from-amber-500/12 to-amber-500/5 dark:from-[#D8BD83]/14 dark:to-[#D8BD83]/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-[#F4F7FA]">
                    {vaultCheckDraw.title ?? 'Tirage vérifié'} · Meilleure :{' '}
                    <span className="font-mono text-amber-700 dark:text-[#D8BD83]">
                      {bestScore} bon{bestScore > 1 ? 's' : ''}
                    </span>
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {vaultCheckDraw.multiplier > 1 && (
                      <span className="font-mono font-bold text-amber-800 dark:text-[#D8BD83]">
                        Mult. x{vaultCheckDraw.multiplier}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setVaultCheckDraw(null)}
                      aria-label="Effacer la vérification"
                      className="text-slate-500 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {vaultCheckDraw.drawn.map((n) => (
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
                vérifier vos résultats face aux 16 numéros du soir et exporter un ticket PNG.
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
              const hits = vaultCheckDraw
                ? item.numbers.filter((n) => drawnSet.has(n)).length
                : 0;
              const matchRow =
                vaultCheckDraw !== null
                  ? getMatchProbabilities(item.numbers.length).find((r) => r.matches === hits)
                  : undefined;
              const isEditing = editingId === item.id;

              return (
                <div
                  key={item.id}
                  className={`glass-surface rounded-2xl p-4 space-y-3 ${
                    vaultCheckDraw && hits === bestScore && hits >= 3
                      ? 'border-amber-500/55 dark:border-[#E4C98F]/55 shadow-[0_12px_28px_-14px_rgba(217,119,6,0.35)] dark:shadow-[0_0_24px_-12px_rgba(228,201,143,0.45),inset_0_1px_0_rgba(255,248,231,0.22)]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="font-mono font-bold text-slate-500 dark:text-[#9AA8B8]">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>

                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            renameSavedGrid(item.id, editingValue);
                            setEditingId(null);
                          }}
                          className="flex items-center gap-1.5 flex-1 min-w-0"
                        >
                          <input
                            type="text"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            maxLength={40}
                            autoFocus
                            className="flex-1 min-w-0 h-7 px-2 rounded-lg bg-white dark:bg-[#101827] border border-teal-500/50 text-xs text-slate-900 dark:text-[#F4F7FA]"
                          />
                          <button
                            type="submit"
                            aria-label="Valider le nom"
                            className="text-teal-700 dark:text-[#36D6D0] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <span className="font-semibold text-slate-900 dark:text-[#F4F7FA] truncate">
                            {item.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditingValue(item.label);
                            }}
                            aria-label={`Renommer ${item.label}`}
                            className="text-slate-400 hover:text-slate-700 dark:text-[#9AA8B8]/70 dark:hover:text-[#F4F7FA] cursor-pointer shrink-0"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <span className="text-[11px] text-slate-500 dark:text-[#9AA8B8] hidden sm:inline shrink-0">
                            · {SOURCE_LABELS[item.source] ?? item.source}
                          </span>
                        </>
                      )}
                    </div>

                    {vaultCheckDraw ? (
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
                      const isHit = vaultCheckDraw !== null && drawnSet.has(n);
                      return (
                        <KenoBall
                          key={n}
                          number={n}
                          size="sm"
                          variant={vaultCheckDraw ? (isHit ? 'gold' : 'neutral') : 'teal'}
                        />
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.06] text-[11px]">
                    <span className="font-mono text-slate-500 dark:text-[#9AA8B8] tabular-nums">
                      {matchRow?.oddsOneIn
                        ? `Cote : 1 sur ${formatNumberFr(matchRow.oddsOneIn, 1)}`
                        : `Somme ${info.sum} · P/I ${info.evenCount}/${info.oddCount}`}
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
