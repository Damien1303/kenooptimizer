import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useKeno } from '@/src/context/KenoContext';
import { DEFAULT_FILTER_CONFIG } from '@/src/lib/kenoFilters';
import { PAGE_SEO_CONFIG, VALID_PAGE_SLUGS } from '@/src/lib/seoConfig';
import type { FilterConfig, PageSlug } from '@/src/types/keno';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface RouteAction {
  to: PageSlug;
  label: string;
}

const CONTEXTUAL_SUGGESTIONS: Partial<Record<PageSlug, string[]>> = {
  '/': [
    'Comment bien débuter sur Keno Optimizer ?',
    'Explique les règles du nouveau Keno à 56 numéros',
    'Quelle différence entre Générateur, Filtres et Réducteur ?',
  ],
  '/generateur': [
    'Comment générer des grilles avec mes numéros favoris ?',
    'Comment fonctionnent le multiplicateur et le calcul de mise ?',
    'Comment exporter mes grilles en PDF ou CSV ?',
  ],
  '/filtres': [
    'Quels filtres équilibrés choisir sans trop restreindre ?',
    'Les filtres augmentent-ils la probabilité de gain ?',
    'Comment activer les filtres historiques avec un CSV ?',
  ],
  '/reducteur': [
    'À quoi sert le réducteur de combinaisons ?',
    'Comment régler le chevauchement maximal entre grilles ?',
    'Que signifie la couverture de paires affichée ?',
  ],
  '/statistiques': [
    'Où télécharger le fichier CSV officiel des tirages FDJ ?',
    'Comment lire la fréquence, l’écart actuel et l’écart max ?',
    'Les numéros chauds sortent-ils plus souvent ensuite ?',
  ],
  '/analyseur': [
    'Comment interpréter la somme, la parité et les dizaines ?',
    'Que représente la dispersion ou l’écart moyen ?',
    'Comment comparer ma grille avec mon historique CSV ?',
  ],
  '/probabilites': [
    'Pourquoi y a-t-il C(56, 16) tirages possibles ?',
    'Quelle est la chance qu’un numéro sorte à 20 h ?',
    'Explique simplement la loi hypergéométrique du Keno',
  ],
  '/guide-keno': [
    'Quelles sont les mises possibles et le Multiplicateur ?',
    'Combien de numéros sont tirés chaque soir ?',
    'Keno Optimizer permet-il de valider une grille ?',
  ],
};

const DEFAULT_SUGGESTIONS = [
  'Comment utiliser les outils de Keno Optimizer ?',
  'Rappelle-moi les règles du Keno à 56 numéros',
  'Comment importer mon fichier CSV historique ?',
];

function countActiveFilters(cfg: FilterConfig): number {
  let count = 0;
  if (cfg.minSum !== null || cfg.maxSum !== null) count++;
  if (cfg.minEven !== null || cfg.maxEven !== null) count++;
  if (cfg.minLow !== null || cfg.maxLow !== null) count++;
  if (cfg.maxSameUnit !== null || cfg.minDistinctUnits !== null) count++;
  if (cfg.maxConsecutive !== null || cfg.consecutivePresence !== 'any') count++;
  if (cfg.minGap !== null || cfg.maxGap !== null || cfg.minAvgGap !== null || cfg.maxAvgGap !== null) {
    count++;
  }
  if (cfg.minPrimes !== null || cfg.maxPrimes !== null) count++;
  if (cfg.minMult3 !== null || cfg.maxMult3 !== null) count++;
  if (cfg.minMult5 !== null || cfg.maxMult5 !== null) count++;
  if (cfg.forbiddenEndings.length > 0 || cfg.requiredEndings.length > 0) count++;
  if (cfg.minZones !== null || cfg.minSpan !== null || cfg.balanceMode !== 'none') count++;
  if (
    cfg.mandatoryNumbers.length > 0 ||
    cfg.excludedNumbers.length > 0 ||
    cfg.favoriteNumbers.length > 0 ||
    cfg.avoidNumbers.length > 0
  ) {
    count++;
  }
  if (cfg.useHistoricalFilters) count++;
  const def = DEFAULT_FILTER_CONFIG.decadeLimits;
  const hasDecadeChange = (Object.keys(def) as (keyof typeof def)[]).some(
    (k) => cfg.decadeLimits[k][0] !== def[k][0] || cfg.decadeLimits[k][1] !== def[k][1],
  );
  if (hasDecadeChange) count++;
  return count;
}

function parseInlineBold(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function extractRouteActions(rawText: string): { cleanText: string; actions: RouteAction[] } {
  const actions: RouteAction[] = [];
  const seen = new Set<string>();
  const cleanText = rawText
    .replace(/\[\[ROUTE:([^|\]]+)\|([^\]]+)\]\]/g, (_match, rawPath: string, rawLabel: string) => {
      const to = rawPath.trim();
      const label = rawLabel.trim();
      if (VALID_PAGE_SLUGS.has(to) && label && !seen.has(to)) {
        seen.add(to);
        actions.push({ to: to as PageSlug, label });
      }
      return '';
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { cleanText, actions };
}

const AssistantMessageContent: React.FC<{
  text: string;
  onNavigate: (to: PageSlug) => void;
}> = ({ text, onNavigate }) => {
  const { cleanText, actions } = useMemo(() => extractRouteActions(text), [text]);
  const lines = cleanText.split('\n');

  return (
    <div className="space-y-2 leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" aria-hidden="true" />;
        }

        const bulletMatch = line.match(/^[-•*]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span
                className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-[#36D6D0] shrink-0"
                aria-hidden="true"
              />
              <span>{parseInlineBold(bulletMatch[1])}</span>
            </div>
          );
        }

        const numMatch = line.match(/^(\d+[.)])\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="font-mono text-xs font-semibold text-teal-700 dark:text-[#36D6D0] mt-0.5 shrink-0">
                {numMatch[1]}
              </span>
              <span>{parseInlineBold(numMatch[2])}</span>
            </div>
          );
        }

        return <p key={idx}>{parseInlineBold(line)}</p>;
      })}

      {actions.length > 0 && (
        <div className="pt-1.5 flex flex-wrap gap-2">
          {actions.map((act) => (
            <button
              key={act.to}
              type="button"
              onClick={() => onNavigate(act.to)}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-teal-800 dark:text-[#36D6D0] cursor-pointer"
            >
              <span>{act.label}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const KenoGuideBot: React.FC = () => {
  const {
    currentPage,
    navigate,
    cookieBannerOpen,
    historyDraws,
    filterConfig,
    analyzerGrid,
    reducerPool,
  } = useKeno();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const anchorIdRef = useRef<string | null>(null);
  const userScrolledRef = useRef(false);

  const suggestions = CONTEXTUAL_SUGGESTIONS[currentPage] ?? DEFAULT_SUGGESTIONS;
  const currentPageLabel = PAGE_SEO_CONFIG[currentPage].breadcrumbName;
  const activeFilterCount = useMemo(() => countActiveFilters(filterConfig), [filterConfig]);

  useEffect(() => {
    if (!isOpen || !scrollRef.current || !anchorIdRef.current || userScrolledRef.current) return;
    const container = scrollRef.current;
    const anchorEl = msgRefs.current[anchorIdRef.current];
    if (!anchorEl) return;

    const rafId = window.requestAnimationFrame(() => {
      const desiredTop = Math.max(0, anchorEl.offsetTop - 12);
      const maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
      const nextTop = Math.min(desiredTop, maxTop);
      if (Math.abs(container.scrollTop - nextTop) > 2) {
        container.scrollTop = nextTop;
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, messages, isStreaming]);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleRouteFromBot = (to: PageSlug) => {
    navigate(to);
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const resetConversation = () => {
    stopStreaming();
    anchorIdRef.current = null;
    userScrolledRef.current = false;
    setMessages([]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  const sendPrompt = async (promptText: string, reuseExistingUserMessage = false) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantId = `a-${Date.now() + 1}`;

    const historyForApi = reuseExistingUserMessage
      ? messages.filter((m) => m.text.trim().length > 0)
      : [...messages.filter((m) => m.text.trim().length > 0), userMessage];

    userScrolledRef.current = false;
    if (reuseExistingUserMessage) {
      anchorIdRef.current = assistantId;
      setMessages((prev) => [
        ...prev.filter((m) => m.text.trim().length > 0),
        { id: assistantId, role: 'assistant', text: '' },
      ]);
    } else {
      anchorIdRef.current = userMessage.id;
      setInput('');
      setMessages((prev) => [
        ...prev,
        userMessage,
        { id: assistantId, role: 'assistant', text: '' },
      ]);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch('/api/guide-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          currentPage,
          messages: historyForApi.map((m) => ({ role: m.role, text: m.text })),
          appContext: {
            historyDrawCount: historyDraws.length,
            analyzerGridSize: analyzerGrid.length,
            reducerPoolSize: reducerPool.length,
            filtersEnabled: filterConfig.enabled,
            activeFilterCount,
          },
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('text/event-stream')) {
        let serverError = 'Impossible de joindre l’assistant pour le moment.';
        try {
          const data = (await response.json()) as { error?: string };
          if (data?.error) serverError = data.error;
        } catch {
          // Ignore non-JSON body
        }
        throw new Error(serverError);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Flux de réponse indisponible.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const line = evt
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;
          try {
            const payload = JSON.parse(line.slice(6)) as {
              delta?: string;
              done?: boolean;
              error?: string;
            };
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.delta) {
              accumulated += payload.delta;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m)),
              );
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }

      if (!accumulated.trim()) {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg('Aucune réponse reçue. Veuillez réessayer.');
        setLastFailedPrompt(trimmed);
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.text.trim().length > 0));
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.text.trim().length > 0));
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Une erreur est survenue lors de la communication avec l’assistant.',
        );
        setLastFailedPrompt(trimmed);
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt(input);
    }
  };

  return (
    <>
      {/* Floating Liquid Glass Launcher */}
      {!isOpen && (
        <div
          className={`fixed right-4 sm:right-6 z-40 transition-all duration-200 ${
            cookieBannerOpen ? 'bottom-32 sm:bottom-28' : 'bottom-4 sm:bottom-6'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Ouvrir l’assistant guide Keno Optimizer"
            className="glass-panel group inline-flex items-center gap-2.5 pl-2.5 pr-2.5 sm:pr-4 py-2 rounded-full cursor-pointer hover:border-teal-600/45 dark:hover:border-[#36D6D0]/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36D6D0]"
          >
            <span className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-teal-600 to-teal-700 dark:from-[#36D6D0] dark:to-[#1CA8A3] text-white dark:text-[#080B12] shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.55),0_4px_12px_rgba(54,214,208,0.28)]">
              <Compass className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" aria-hidden="true" />
            </span>
            <span className="hidden sm:flex flex-col items-start text-left pr-0.5">
              <span className="text-xs font-display font-bold text-slate-900 dark:text-[#F4F7FA] leading-tight">
                Guide Assistant
              </span>
              <span className="text-[11px] text-slate-600 dark:text-[#9AA8B8] leading-tight">
                Aide &amp; explications
              </span>
            </span>
          </button>
        </div>
      )}

      {/* Floating Liquid Glass Assistant Drawer */}
      {isOpen && (
        <div
          className={`fixed left-3 right-3 sm:left-auto sm:right-6 z-50 sm:w-[420px] max-w-[calc(100vw-1.5rem)] ${
            cookieBannerOpen ? 'bottom-32 sm:bottom-28' : 'bottom-3 sm:bottom-6'
          }`}
        >
          <section
            role="dialog"
            aria-label="Assistant guide Keno Optimizer"
            className="w-full h-[min(78vh,620px)] flex flex-col glass-panel rounded-[24px] overflow-hidden animate-page-enter"
          >
          {/* Header */}
          <header className="px-4 py-3.5 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/55 dark:bg-white/[0.03] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-teal-500/12 dark:bg-[#36D6D0]/15 border border-teal-600/25 dark:border-[#36D6D0]/30 text-teal-700 dark:text-[#36D6D0] shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-display font-bold text-slate-900 dark:text-[#F4F7FA] truncate">
                  Guide Keno Optimizer
                </h2>
                <p className="text-[11px] text-slate-600 dark:text-[#9AA8B8] truncate">
                  Contexte : {currentPageLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetConversation}
                  title="Nouvelle discussion"
                  aria-label="Réinitialiser la conversation"
                  className="glass-btn-secondary inline-flex items-center justify-center w-9 h-9 rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Fermer l’assistant"
                aria-label="Fermer l’assistant"
                className="glass-btn-secondary inline-flex items-center justify-center w-9 h-9 rounded-xl cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div
            ref={scrollRef}
            onWheel={() => {
              userScrolledRef.current = true;
            }}
            onTouchMove={() => {
              userScrolledRef.current = true;
            }}
            onPointerDown={() => {
              userScrolledRef.current = true;
            }}
            className="relative flex-1 overflow-y-auto px-4 py-4 space-y-3.5"
          >
            {/* Initial guide intro */}
            <div className="glass-surface rounded-2xl rounded-bl-sm p-3.5 space-y-2.5 text-sm text-slate-800 dark:text-[#F4F7FA]/95">
              <p className="leading-relaxed">
                Bonjour ! Je suis le guide interactif de <strong className="font-semibold text-slate-950 dark:text-white">Keno Optimizer</strong>. Je peux vous expliquer comment configurer chaque outil, importer l’historique CSV officiel ou comprendre les règles du Keno à 56 numéros.
              </p>

              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-[#9AA8B8]">
                  Questions rapides sur cette page :
                </p>
                <div className="flex flex-col gap-1.5">
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void sendPrompt(q)}
                      className="glass-surface-interactive text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-[#F4F7FA] hover:text-teal-800 dark:hover:text-[#36D6D0] cursor-pointer disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Conversation turns */}
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div
                    key={msg.id}
                    ref={(el) => {
                      msgRefs.current[msg.id] = el;
                    }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm leading-relaxed bg-teal-700 text-white dark:bg-[#36D6D0]/20 dark:text-[#F4F7FA] border border-teal-800/20 dark:border-[#36D6D0]/35 shadow-sm whitespace-pre-wrap">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const isPendingEmpty = isStreaming && msg.text.length === 0;
              return (
                <div
                  key={msg.id}
                  ref={(el) => {
                    msgRefs.current[msg.id] = el;
                  }}
                  className="flex justify-start"
                >
                  <div className="max-w-[92%] glass-surface rounded-2xl rounded-bl-sm px-3.5 py-3 text-sm text-slate-800 dark:text-[#F4F7FA]/95">
                    {isPendingEmpty ? (
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#9AA8B8]">
                        <span className="inline-flex gap-1" aria-hidden="true">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-[#36D6D0] animate-pulse" />
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-[#36D6D0] animate-pulse [animation-delay:150ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-[#36D6D0] animate-pulse [animation-delay:300ms]" />
                        </span>
                        <span>Rédaction en cours…</span>
                      </div>
                    ) : (
                      <AssistantMessageContent text={msg.text} onNavigate={handleRouteFromBot} />
                    )}
                  </div>
                </div>
              );
            })}

            {errorMsg && (
              <div className="rounded-xl p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-200 space-y-2">
                <p>{errorMsg}</p>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendPrompt(lastFailedPrompt, true)}
                    className="glass-btn-secondary px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
                  >
                    Réessayer
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Input composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/50 dark:bg-white/[0.02] space-y-2 shrink-0"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Posez votre question sur Keno Optimizer…"
                maxLength={1500}
                className="flex-1 min-h-[44px] max-h-28 resize-none rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-white/[0.06] border border-slate-300/80 dark:border-white/15 text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-500 dark:placeholder:text-[#9AA8B8]/75 focus:outline-none focus:ring-2 focus:ring-teal-600/45 dark:focus:ring-[#36D6D0]/50"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Arrêter la réponse"
                  className="glass-btn-secondary inline-flex items-center justify-center w-11 h-11 rounded-xl cursor-pointer shrink-0"
                >
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Envoyer la question"
                  className="glass-btn-primary inline-flex items-center justify-center w-11 h-11 rounded-xl cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="text-[11px] text-center text-slate-500 dark:text-[#9AA8B8]/85">
              Guide pédagogique · Aucune prédiction de tirage (18+)
            </p>
          </form>
          </section>
        </div>
      )}
    </>
  );
};
