import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Send, Sparkles, Square, X } from 'lucide-react';
import { useKeno } from '@/src/context/KenoContext';
import { DEFAULT_FILTER_CONFIG } from '@/src/lib/kenoFilters';
import { VALID_PAGE_SLUGS } from '@/src/lib/seoConfig';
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

const TEASER_SESSION_KEY = 'keno_guide_teaser_seen_v1';

const INITIAL_SUGGESTIONS = [
  'Comment fonctionne l’Arène de duel ?',
  'Comment fonctionne le réducteur ?',
  'Probabilités pour 8 numéros',
  'Que font les filtres avancés ?',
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
        <strong key={idx} className="font-semibold text-white">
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
                className="mt-2 w-1.5 h-1.5 rounded-full bg-[#2dd4bf] shrink-0"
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
              <span className="font-mono text-xs font-semibold text-[#5eead4] mt-0.5 shrink-0">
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-[#5eead4] transition-colors cursor-pointer"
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

const KenoOrbAvatar: React.FC<{ size?: 'sm' | 'lg'; animated?: boolean }> = ({
  size = 'lg',
  animated = false,
}) => {
  const isLg = size === 'lg';
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 bg-gradient-to-br from-[#2dd4bf] to-[#22d3ee] shadow-[inset_0_-3px_6px_rgba(8,47,73,0.28),inset_0_2px_4px_rgba(255,255,255,0.65)] ${
        isLg ? 'w-16 h-16' : 'w-10 h-10'
      }`}
    >
      {/* White top-left specular Keno ball highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 28% 24%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.28) 28%, transparent 58%)',
        }}
      />
      <Sparkles
        aria-hidden="true"
        className={`relative text-[#082f49] ${isLg ? 'w-6 h-6' : 'w-4 h-4'} ${
          animated ? 'animate-guide-spin motion-reduce:animate-none' : ''
        }`}
      />
    </span>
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
  const [teaserVisible, setTeaserVisible] = useState(false);
  const [cookieBannerHeight, setCookieBannerHeight] = useState(0);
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
  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;

  const activeFilterCount = useMemo(() => countActiveFilters(filterConfig), [filterConfig]);

  // Track real rendered height of CookieBanner so mobile launcher is never obscured behind it
  useEffect(() => {
    if (!cookieBannerOpen) {
      setCookieBannerHeight(0);
      return;
    }

    const measure = () => {
      const dialogEl = document.querySelector<HTMLElement>(
        '[aria-label="Gestion du consentement aux cookies"]',
      );
      if (!dialogEl) {
        setCookieBannerHeight(0);
        return;
      }
      const rect = dialogEl.getBoundingClientRect();
      const distanceFromViewportBottom = Math.max(0, window.innerHeight - rect.top);
      setCookieBannerHeight(Math.ceil(distanceFromViewportBottom));
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    const dialogEl = document.querySelector<HTMLElement>(
      '[aria-label="Gestion du consentement aux cookies"]',
    );
    const observer =
      typeof ResizeObserver !== 'undefined' && dialogEl ? new ResizeObserver(measure) : null;
    if (observer && dialogEl) observer.observe(dialogEl);
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [cookieBannerOpen]);

  // Show teaser bubble once per session, 4s after arrival
  useEffect(() => {
    try {
      if (sessionStorage.getItem(TEASER_SESSION_KEY) === '1') return;
    } catch {
      return;
    }

    const timerId = window.setTimeout(() => {
      if (isOpenRef.current) return;
      try {
        if (sessionStorage.getItem(TEASER_SESSION_KEY) === '1') return;
        sessionStorage.setItem(TEASER_SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setTeaserVisible(true);
    }, 4000);

    return () => window.clearTimeout(timerId);
  }, []);

  // Anchor scroll to top of current turn so user always reads from the start of the response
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
      setTeaserVisible(false);
      const id = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const dismissTeaser = () => {
    setTeaserVisible(false);
    try {
      sessionStorage.setItem(TEASER_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const openChat = () => {
    dismissTeaser();
    setIsOpen(true);
  };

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
          const line = evt.split('\n').find((l) => l.startsWith('data: '));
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

  const floatingBottomStyle: React.CSSProperties = {
    bottom: cookieBannerOpen
      ? `calc(${cookieBannerHeight > 0 ? cookieBannerHeight + 14 : 220}px + env(safe-area-inset-bottom, 0px))`
      : 'calc(28px + env(safe-area-inset-bottom, 0px))',
    right: '24px',
  };

  const desktopDrawerBottomClass = cookieBannerOpen ? 'sm:bottom-28' : 'sm:bottom-6';

  return (
    <>
      {/* Floating Keno Orb Launcher */}
      {!isOpen && (
        <div
          style={floatingBottomStyle}
          className="fixed z-[45] flex flex-col items-end transition-[bottom] duration-200 motion-reduce:transition-none"
        >
          {/* One-time-per-session Teaser Bubble after 4s */}
          {teaserVisible && (
            <div
              role="status"
              className="mb-3 max-w-[260px] glass-chat-window rounded-2xl px-3.5 py-2.5 shadow-xl flex items-start gap-2.5 animate-guide-drawer motion-reduce:animate-none"
            >
              <button
                type="button"
                onClick={openChat}
                className="text-left text-xs font-medium leading-snug text-slate-800 dark:text-[#F4F7FA] hover:text-teal-700 dark:hover:text-[#5eead4] transition-colors cursor-pointer"
              >
                Une question sur les grilles ou le réducteur ?
              </button>
              <button
                type="button"
                onClick={dismissTeaser}
                aria-label="Fermer l’info-bulle"
                className="shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full text-slate-500 dark:text-[#9AA8B8] hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* 64px Keno Ball Button expanding into pill on hover */}
          <div className="relative">
            {/* Slow pulsing turquoise halo every 3s */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#2dd4bf]/75 animate-guide-halo motion-reduce:animate-none"
            />

            <button
              type="button"
              onClick={openChat}
              aria-label="Ouvrir l'assistant"
              className="group relative inline-flex items-center h-16 min-w-16 rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#22d3ee] border border-white/50 shadow-[0_14px_34px_-6px_rgba(45,212,191,0.6),0_0_24px_rgba(34,211,238,0.34),inset_0_2px_4px_rgba(255,255,255,0.6)] transition-all duration-300 ease-out hover:-translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2dd4bf] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer"
            >
              <KenoOrbAvatar size="lg" animated />

              <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:pr-5 group-focus-visible:max-w-[160px] group-focus-visible:opacity-100 group-focus-visible:pr-5 transition-all duration-300 ease-out motion-reduce:transition-none">
                <span className="pl-2 text-sm font-display font-bold text-[#082f49]">
                  Guide Assistant
                </span>
              </span>

              {/* Online green status dot on edge */}
              <span
                aria-hidden="true"
                className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white dark:border-[#080B12] shadow-[0_0_8px_rgba(52,211,153,0.9)]"
              />
            </button>
          </div>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`fixed inset-0 sm:inset-auto sm:right-6 ${desktopDrawerBottomClass} z-50 sm:w-[420px] sm:max-w-[calc(100vw-3rem)]`}
        >
          <section
            role="dialog"
            aria-label="Guide Assistant"
            className="w-full h-dvh sm:h-[min(78vh,620px)] flex flex-col glass-chat-window rounded-none sm:rounded-[20px] overflow-hidden animate-guide-drawer motion-reduce:animate-none"
          >
            {/* Header */}
            <header className="relative px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 border-b border-slate-900/10 dark:border-white/10 shrink-0">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#2dd4bf]/70 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-500/30 to-transparent dark:via-[#36D6D0]/35"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <KenoOrbAvatar size="sm" />
                    <span
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white dark:border-[#101827]"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-display font-bold text-slate-900 dark:text-[#F4F7FA] truncate">
                      Guide Assistant
                    </h2>
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                      <span>En ligne</span>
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
                      className="glass-btn-secondary inline-flex items-center justify-center w-10 h-10 rounded-xl cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    title="Fermer l’assistant"
                    aria-label="Fermer l’assistant"
                    className="glass-btn-secondary inline-flex items-center justify-center w-10 h-10 rounded-xl cursor-pointer"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="mt-2 text-[11px] text-slate-600 dark:text-[#9AA8B8]">
                Outil d&apos;information · Aucun gain garanti · 18+
              </p>
            </header>

            {/* Conversation body */}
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
              {/* Initial welcome dark bubble + clickable suggestions */}
              <div className="rounded-2xl rounded-bl-sm p-3.5 space-y-3 text-sm bg-gradient-to-br from-slate-900/95 to-slate-800/92 text-slate-100 border border-slate-700/65 dark:from-[#0E182A]/95 dark:to-[#09111F]/92 dark:text-[#F4F7FA] dark:border-white/12 shadow-[0_12px_28px_-14px_rgba(15,23,42,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]">
                <p className="leading-relaxed">
                  Bonjour ! Je suis votre guide pour{' '}
                  <strong className="font-semibold text-white">Keno Optimizer</strong>. Posez-moi
                  vos questions sur l&apos;Arène de duel, les grilles, les filtres, le réducteur ou
                  les probabilités.
                </p>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-slate-300 dark:text-[#9AA8B8]">
                    Suggestions rapides :
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {INITIAL_SUGGESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => void sendPrompt(q)}
                        className="text-left px-3 py-2 rounded-xl text-xs font-medium bg-white/8 hover:bg-white/14 border border-white/12 text-slate-100 hover:text-[#5eead4] transition-colors cursor-pointer disabled:opacity-50"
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
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm leading-relaxed font-medium bg-gradient-to-br from-[#2dd4bf] to-[#22d3ee] text-[#082f49] shadow-[0_8px_20px_-6px_rgba(45,212,191,0.45)] whitespace-pre-wrap">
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
                    <div className="max-w-[92%] rounded-2xl rounded-bl-sm px-3.5 py-3 text-sm bg-gradient-to-br from-slate-900/95 to-slate-800/92 text-slate-100 border border-slate-700/65 dark:from-[#0E182A]/95 dark:to-[#09111F]/92 dark:text-[#F4F7FA] dark:border-white/12 shadow-[0_12px_28px_-14px_rgba(15,23,42,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]">
                      {isPendingEmpty ? (
                        <div className="flex items-center gap-2 py-0.5" aria-label="Saisie en cours">
                          <span className="inline-flex gap-1.5" aria-hidden="true">
                            <span className="w-2 h-2 rounded-full bg-[#2dd4bf] animate-pulse motion-reduce:animate-none" />
                            <span className="w-2 h-2 rounded-full bg-[#2dd4bf] animate-pulse [animation-delay:160ms] motion-reduce:animate-none" />
                            <span className="w-2 h-2 rounded-full bg-[#2dd4bf] animate-pulse [animation-delay:320ms] motion-reduce:animate-none" />
                          </span>
                        </div>
                      ) : (
                        <AssistantMessageContent text={msg.text} onNavigate={handleRouteFromBot} />
                      )}
                    </div>
                  </div>
                );
              })}

              {errorMsg && (
                <div className="rounded-xl p-3 text-xs bg-rose-500/15 border border-rose-400/35 text-rose-900 dark:text-rose-200 space-y-2">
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

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-900/10 dark:border-white/10 space-y-1.5 shrink-0"
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Posez votre question…"
                  maxLength={1500}
                  className="flex-1 min-h-[44px] max-h-28 resize-none rounded-xl px-3.5 py-2.5 text-sm bg-white/90 dark:bg-white/[0.06] border border-slate-300/80 dark:border-white/15 text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-500 dark:placeholder:text-[#9AA8B8]/80 shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_4px_rgba(0,0,0,0.45)] focus:outline-none focus:ring-2 focus:ring-[#2dd4bf]/60 focus:border-[#2dd4bf]/60 transition-colors"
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
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#2dd4bf] to-[#22d3ee] text-[#082f49] border border-white/40 shadow-[0_8px_18px_-6px_rgba(45,212,191,0.5)] hover:brightness-105 active:scale-95 transition-all cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed motion-reduce:transition-none"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-center text-slate-500 dark:text-[#9AA8B8]/85">
                Entrée pour envoyer · Maj+Entrée pour nouvelle ligne
              </p>
            </form>
          </section>
        </div>
      )}
    </>
  );
};
