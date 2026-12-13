import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { computePeriodStats } from '@/src/lib/kenoCsv';
import { DEFAULT_FILTER_CONFIG } from '@/src/lib/kenoFilters';
import {
  OG_IMAGE_URL,
  PAGE_SEO_CONFIG,
  buildSchemaGraphJsonLd,
  normalizePageSlug,
} from '@/src/lib/seoConfig';
import type { FilterConfig, KenoDraw, PageSlug, PeriodStats } from '@/src/types/keno';

const STORAGE_KEYS = {
  FILTERS: 'keno_optimizer_filters_v1',
  DRAWS: 'keno_optimizer_draws_v1',
  ANALYZER_GRID: 'keno_optimizer_analyzer_grid_v1',
  REDUCER_POOL: 'keno_optimizer_reducer_pool_v1',
};

interface KenoContextValue {
  currentPage: PageSlug;
  navigate: (to: PageSlug) => void;
  filterConfig: FilterConfig;
  setFilterConfig: React.Dispatch<React.SetStateAction<FilterConfig>>;
  resetFilters: () => void;
  historyDraws: KenoDraw[];
  setHistoryDraws: React.Dispatch<React.SetStateAction<KenoDraw[]>>;
  allTimeStats: PeriodStats | null;
  analyzerGrid: number[];
  setAnalyzerGrid: React.Dispatch<React.SetStateAction<number[]>>;
  sendGridToAnalyzer: (grid: number[]) => void;
  reducerPool: number[];
  setReducerPool: React.Dispatch<React.SetStateAction<number[]>>;
}

const KenoContext = createContext<KenoContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', content);
}

export const KenoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageSlug>(() =>
    normalizePageSlug(window.location.pathname),
  );

  const [filterConfig, setFilterConfig] = useState<FilterConfig>(() => ({
    ...DEFAULT_FILTER_CONFIG,
    ...loadStorage<Partial<FilterConfig>>(STORAGE_KEYS.FILTERS, {}),
  }));

  const [historyDraws, setHistoryDraws] = useState<KenoDraw[]>(() =>
    loadStorage<KenoDraw[]>(STORAGE_KEYS.DRAWS, []),
  );

  const [analyzerGrid, setAnalyzerGrid] = useState<number[]>(() =>
    loadStorage<number[]>(STORAGE_KEYS.ANALYZER_GRID, [4, 12, 19, 27, 34, 41, 48, 53]),
  );

  const [reducerPool, setReducerPool] = useState<number[]>(() =>
    loadStorage<number[]>(STORAGE_KEYS.REDUCER_POOL, [
      2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41, 45, 49, 52, 55,
    ]),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filterConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [filterConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DRAWS, JSON.stringify(historyDraws));
    } catch {
      // Ignore storage quota errors
    }
  }, [historyDraws]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ANALYZER_GRID, JSON.stringify(analyzerGrid));
    } catch {
      // Ignore storage quota errors
    }
  }, [analyzerGrid]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REDUCER_POOL, JSON.stringify(reducerPool));
    } catch {
      // Ignore storage quota errors
    }
  }, [reducerPool]);

  // Synchronize document title, meta description, unique absolute canonical, OG/Twitter, and JSON-LD
  useEffect(() => {
    const meta = PAGE_SEO_CONFIG[currentPage];
    document.title = meta.title;

    setMetaContent('meta[name="description"]', meta.description);
    setMetaContent('meta[property="og:title"]', meta.title);
    setMetaContent('meta[property="og:description"]', meta.description);
    setMetaContent('meta[property="og:url"]', meta.canonical);
    setMetaContent('meta[property="og:image"]', OG_IMAGE_URL);
    setMetaContent('meta[name="twitter:title"]', meta.title);
    setMetaContent('meta[name="twitter:description"]', meta.description);
    setMetaContent('meta[name="twitter:image"]', OG_IMAGE_URL);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', meta.canonical);

    const jsonLdEl = document.getElementById('keno-seo-jsonld');
    if (jsonLdEl) {
      jsonLdEl.textContent = buildSchemaGraphJsonLd(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPage(normalizePageSlug(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: PageSlug) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setCurrentPage(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resetFilters = useCallback(() => {
    setFilterConfig(DEFAULT_FILTER_CONFIG);
  }, []);

  const allTimeStats = useMemo(() => {
    if (historyDraws.length === 0) return null;
    return computePeriodStats(historyDraws);
  }, [historyDraws]);

  const sendGridToAnalyzer = useCallback(
    (grid: number[]) => {
      setAnalyzerGrid([...grid].sort((a, b) => a - b));
      navigate('/analyseur');
    },
    [navigate],
  );

  return (
    <KenoContext.Provider
      value={{
        currentPage,
        navigate,
        filterConfig,
        setFilterConfig,
        resetFilters,
        historyDraws,
        setHistoryDraws,
        allTimeStats,
        analyzerGrid,
        setAnalyzerGrid,
        sendGridToAnalyzer,
        reducerPool,
        setReducerPool,
      }}
    >
      {children}
    </KenoContext.Provider>
  );
};

export function useKeno(): KenoContextValue {
  const ctx = useContext(KenoContext);
  if (!ctx) throw new Error('useKeno must be used inside KenoProvider');
  return ctx;
}
