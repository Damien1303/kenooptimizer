import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { computePeriodStats } from '@/src/lib/kenoCsv';
import { DEFAULT_FILTER_CONFIG } from '@/src/lib/kenoFilters';
import {
  OG_IMAGE_URL,
  PAGE_SEO_CONFIG,
  buildSchemaGraphJsonLd,
  normalizePageSlug,
} from '@/src/lib/seoConfig';
import type { FilterConfig, KenoDraw, PageSlug, PeriodStats, SavedGrid } from '@/src/types/keno';

const STORAGE_KEYS = {
  FILTERS: 'keno_optimizer_filters_v1',
  DRAWS: 'keno_optimizer_draws_v1',
  ANALYZER_GRID: 'keno_optimizer_analyzer_grid_v1',
  REDUCER_POOL: 'keno_optimizer_reducer_pool_v1',
  SAVED_GRIDS: 'keno_optimizer_saved_grids_v1',
  THEME: 'keno_optimizer_theme_v1',
  COOKIES: 'keno_optimizer_cookie_consent_v1',
  SOUND: 'keno_optimizer_sound_v1',
};

export type ThemeMode = 'dark' | 'light';

export interface CookiePreferences {
  decided: boolean;
  essential: true;
  analytics: boolean;
  partner: boolean;
  updatedAt: string | null;
}

const DEFAULT_COOKIE_PREFS: CookiePreferences = {
  decided: false,
  essential: true,
  analytics: false,
  partner: false,
  updatedAt: null,
};

interface KenoContextValue {
  currentPage: PageSlug;
  navigate: (to: PageSlug) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  cookiePrefs: CookiePreferences;
  cookieBannerOpen: boolean;
  saveCookiePrefs: (prefs: { analytics: boolean; partner: boolean }) => void;
  openCookieBanner: () => void;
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
  savedGrids: SavedGrid[];
  saveGrid: (numbers: number[], source: SavedGrid['source'], label?: string) => boolean;
  saveManyGrids: (grids: number[][], source: SavedGrid['source']) => number;
  renameSavedGrid: (id: string, label: string) => void;
  removeSavedGrid: (id: string) => void;
  clearSavedGrids: () => void;
  isGridSaved: (numbers: number[]) => boolean;
  vaultOpen: boolean;
  setVaultOpen: React.Dispatch<React.SetStateAction<boolean>>;
  vaultCheckDraw: { drawn: number[]; multiplier: number; title?: string } | null;
  setVaultCheckDraw: React.Dispatch<
    React.SetStateAction<{ drawn: number[]; multiplier: number; title?: string } | null>
  >;
  openVaultWithDraw: (drawn: number[], multiplier?: number, title?: string) => void;
  soundEnabled: boolean;
  setSoundEnabled: React.Dispatch<React.SetStateAction<boolean>>;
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

function scrollToTopInstant(): void {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  } catch {
    window.scrollTo(0, 0);
  }
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export const KenoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageSlug>(() =>
    normalizePageSlug(window.location.pathname),
  );

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(() => ({
    ...DEFAULT_COOKIE_PREFS,
    ...loadStorage<Partial<CookiePreferences>>(STORAGE_KEYS.COOKIES, {}),
    essential: true,
  }));

  const [cookieBannerOpen, setCookieBannerOpen] = useState<boolean>(() => !cookiePrefs.decided);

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

  const [savedGrids, setSavedGrids] = useState<SavedGrid[]>(() =>
    loadStorage<SavedGrid[]>(STORAGE_KEYS.SAVED_GRIDS, []),
  );

  const [vaultOpen, setVaultOpen] = useState<boolean>(false);
  const [vaultCheckDraw, setVaultCheckDraw] = useState<{
    drawn: number[];
    multiplier: number;
    title?: string;
  } | null>(null);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SOUND);
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });

  // Sync theme class on <html>
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const saveCookiePrefs = useCallback((next: { analytics: boolean; partner: boolean }) => {
    const updated: CookiePreferences = {
      decided: true,
      essential: true,
      analytics: next.analytics,
      partner: next.partner,
      updatedAt: new Date().toISOString(),
    };
    setCookiePrefs(updated);
    setCookieBannerOpen(false);
    try {
      localStorage.setItem(STORAGE_KEYS.COOKIES, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const openCookieBanner = useCallback(() => {
    setCookieBannerOpen(true);
  }, []);

  const filtersMountedRef = useRef(false);
  const drawsMountedRef = useRef(false);
  const analyzerMountedRef = useRef(false);
  const reducerMountedRef = useRef(false);

  useEffect(() => {
    if (!filtersMountedRef.current) {
      filtersMountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filterConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [filterConfig]);

  useEffect(() => {
    if (!drawsMountedRef.current) {
      drawsMountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.DRAWS, JSON.stringify(historyDraws));
    } catch {
      // Ignore storage quota errors
    }
  }, [historyDraws]);

  useEffect(() => {
    if (!analyzerMountedRef.current) {
      analyzerMountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.ANALYZER_GRID, JSON.stringify(analyzerGrid));
    } catch {
      // Ignore storage quota errors
    }
  }, [analyzerGrid]);

  useEffect(() => {
    if (!reducerMountedRef.current) {
      reducerMountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.REDUCER_POOL, JSON.stringify(reducerPool));
    } catch {
      // Ignore storage quota errors
    }
  }, [reducerPool]);

  const savedGridsMountedRef = useRef(false);
  useEffect(() => {
    if (!savedGridsMountedRef.current) {
      savedGridsMountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_GRIDS, JSON.stringify(savedGrids));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedGrids]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SOUND, String(soundEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled]);

  // Synchronize document title, meta description, unique absolute canonical, OG/Twitter, and JSON-LD
  useEffect(() => {
    const meta = PAGE_SEO_CONFIG[currentPage];
    document.title = meta.title;

    setMetaContent('meta[name="description"]', meta.description);
    setMetaContent('meta[property="og:title"]', meta.title);
    setMetaContent('meta[property="og:description"]', meta.description);
    setMetaContent('meta[property="og:url"]', meta.canonical);
    setMetaContent('meta[property="og:image"]', OG_IMAGE_URL);
    setMetaContent('meta[name="twitter:url"]', meta.canonical);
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

    const hreflangEl = document.querySelector('link[rel="alternate"][hreflang="fr"]');
    if (hreflangEl) {
      hreflangEl.setAttribute('href', meta.canonical);
    }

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

  const isFirstPageRenderRef = useRef(true);
  useLayoutEffect(() => {
    if (isFirstPageRenderRef.current) {
      isFirstPageRenderRef.current = false;
      return;
    }
    scrollToTopInstant();
    const rafId = window.requestAnimationFrame(() => {
      scrollToTopInstant();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [currentPage]);

  const navigate = useCallback((to: PageSlug) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setCurrentPage(to);
    scrollToTopInstant();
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

  const isGridSaved = useCallback(
    (numbers: number[]) => {
      const key = [...numbers].sort((a, b) => a - b).join('-');
      return savedGrids.some((g) => g.numbers.join('-') === key);
    },
    [savedGrids],
  );

  const saveGrid = useCallback(
    (numbers: number[], source: SavedGrid['source'], label?: string): boolean => {
      const sorted = [...new Set(numbers)].filter((n) => n >= 1 && n <= 56).sort((a, b) => a - b);
      if (sorted.length < 4 || sorted.length > 10) return false;
      const key = sorted.join('-');
      let added = false;
      setSavedGrids((prev) => {
        if (prev.some((g) => g.numbers.join('-') === key)) return prev;
        added = true;
        const entry: SavedGrid = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          numbers: sorted,
          label: label || `Grille ${sorted.length} numéros`,
          source,
          createdAt: new Date().toISOString(),
        };
        return [entry, ...prev].slice(0, 30);
      });
      return added;
    },
    [],
  );

  const saveManyGrids = useCallback((grids: number[][], source: SavedGrid['source']): number => {
    let addedCount = 0;
    setSavedGrids((prev) => {
      const existingKeys = new Set(prev.map((g) => g.numbers.join('-')));
      const nextEntries: SavedGrid[] = [];
      for (const raw of grids) {
        if (prev.length + nextEntries.length >= 30) break;
        const sorted = [...new Set(raw)].filter((n) => n >= 1 && n <= 56).sort((a, b) => a - b);
        if (sorted.length < 4 || sorted.length > 10) continue;
        const key = sorted.join('-');
        if (existingKeys.has(key)) continue;
        existingKeys.add(key);
        addedCount++;
        nextEntries.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${addedCount}`,
          numbers: sorted,
          label: `Grille ${sorted.length} numéros`,
          source,
          createdAt: new Date().toISOString(),
        });
      }
      return [...nextEntries, ...prev].slice(0, 30);
    });
    return addedCount;
  }, []);

  const renameSavedGrid = useCallback((id: string, label: string) => {
    const trimmed = label.trim().slice(0, 40);
    if (!trimmed) return;
    setSavedGrids((prev) => prev.map((g) => (g.id === id ? { ...g, label: trimmed } : g)));
  }, []);

  const removeSavedGrid = useCallback((id: string) => {
    setSavedGrids((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const clearSavedGrids = useCallback(() => {
    setSavedGrids([]);
  }, []);

  const openVaultWithDraw = useCallback(
    (drawn: number[], multiplier = 1, title?: string) => {
      setVaultCheckDraw({
        drawn: [...drawn].sort((a, b) => a - b),
        multiplier,
        title,
      });
      setVaultOpen(true);
    },
    [],
  );

  return (
    <KenoContext.Provider
      value={{
        currentPage,
        navigate,
        theme,
        toggleTheme,
        cookiePrefs,
        cookieBannerOpen,
        saveCookiePrefs,
        openCookieBanner,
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
        savedGrids,
        saveGrid,
        saveManyGrids,
        renameSavedGrid,
        removeSavedGrid,
        clearSavedGrids,
        isGridSaved,
        vaultOpen,
        setVaultOpen,
        vaultCheckDraw,
        setVaultCheckDraw,
        openVaultWithDraw,
        soundEnabled,
        setSoundEnabled,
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
