import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Bookmark,
  Compass,
  Grid3X3,
  Layers,
  Moon,
  Search,
  SearchCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useKeno } from '@/src/context/KenoContext';
import { KENO_MAX_NUMBER } from '@/src/lib/kenoMath';
import type { PageSlug } from '@/src/types/keno';

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Actions rapides';
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

function makeQuickBalanced7(): number[] {
  const pool = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1);
  for (let i = 0; i < 7; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 7).sort((a, b) => a - b);
}

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const {
    navigate,
    sendGridToAnalyzer,
    setVaultOpen,
    theme,
    toggleTheme,
    soundEnabled,
    setSoundEnabled,
  } = useKeno();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'flash-analyze',
        group: 'Actions rapides',
        label: 'Tirer 7 numéros & ouvrir dans l’Analyseur',
        hint: 'Express',
        icon: Sparkles,
        run: () => sendGridToAnalyzer(makeQuickBalanced7()),
      },
      {
        id: 'vault',
        group: 'Actions rapides',
        label: 'Ouvrir mon Carnet de grilles sauvegardées',
        hint: 'Carnet',
        icon: Bookmark,
        run: () => setVaultOpen(true),
      },
      {
        id: 'theme',
        group: 'Actions rapides',
        label: theme === 'dark' ? 'Passer en Mode Jour' : 'Passer en Mode Nuit',
        hint: 'Apparence',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => toggleTheme(),
      },
      {
        id: 'sound',
        group: 'Actions rapides',
        label: soundEnabled ? 'Couper les effets sonores' : 'Activer les effets sonores',
        hint: 'Audio',
        icon: soundEnabled ? VolumeX : Volume2,
        run: () => setSoundEnabled((v) => !v),
      },
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Accueil',
        hint: '/',
        icon: Compass,
        run: () => navigate('/'),
      },
      {
        id: 'nav-gen',
        group: 'Navigation',
        label: 'Générateur de grilles Keno',
        hint: '1 à 100 grilles',
        icon: Grid3X3,
        run: () => navigate('/generateur'),
      },
      {
        id: 'nav-filtres',
        group: 'Navigation',
        label: 'Filtres avancés',
        hint: 'Combinaisons',
        icon: SlidersHorizontal,
        run: () => navigate('/filtres'),
      },
      {
        id: 'nav-red',
        group: 'Navigation',
        label: 'Réducteur de combinaisons',
        hint: 'Couverture',
        icon: Layers,
        run: () => navigate('/reducteur'),
      },
      {
        id: 'nav-stats',
        group: 'Navigation',
        label: 'Statistiques et historique CSV',
        hint: 'Import CSV',
        icon: BarChart3,
        run: () => navigate('/statistiques'),
      },
      {
        id: 'nav-ana',
        group: 'Navigation',
        label: 'Analyseur de grille',
        hint: 'Monte-Carlo',
        icon: SearchCheck,
        run: () => navigate('/analyseur'),
      },
      {
        id: 'nav-arena',
        group: 'Navigation',
        label: 'Arène de Duel (365 à 3 650 tirages)',
        hint: 'Simulation',
        icon: Swords,
        run: () => navigate('/arene'),
      },
      {
        id: 'nav-prob',
        group: 'Navigation',
        label: 'Probabilités et mathématiques',
        hint: 'Loi exacte',
        icon: BookOpen,
        run: () => navigate('/probabilites' as PageSlug),
      },
      {
        id: 'nav-guide',
        group: 'Navigation',
        label: 'Guide du nouveau Keno (56 numéros)',
        hint: 'Règles',
        icon: BookOpen,
        run: () => navigate('/guide-keno' as PageSlug),
      },
    ],
    [navigate, sendGridToAnalyzer, setSoundEnabled, setVaultOpen, soundEnabled, theme, toggleTheme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, filtered, onClose, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Palette de commande rapide"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/45 dark:bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl glass-chat-window rounded-[24px] overflow-hidden animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-500/60 to-transparent dark:via-[#4AE3DD]/70"
        />
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-white/[0.09]">
          <Search className="w-4 h-4 text-teal-700 dark:text-[#4AE3DD] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Aller vers un outil ou lancer une action…"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-[#F4F7FA] placeholder:text-slate-400 dark:placeholder:text-[#9AA8B8]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la recherche rapide"
            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <li className="py-8 text-center text-sm text-slate-500 dark:text-[#9AA8B8]">
              Aucun outil trouvé pour « {query} ».
            </li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-teal-500/14 border-teal-500/30 text-teal-950 dark:bg-[#36D6D0]/18 dark:border-[#36D6D0]/35 dark:text-[#EEFFFE]'
                        : 'border-transparent text-slate-700 hover:bg-slate-900/[0.04] dark:text-[#F4F7FA]/85 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-teal-700 dark:text-[#4AE3DD]'
                            : 'text-slate-400 dark:text-[#9AA8B8]'
                        }`}
                      />
                      <span className="font-medium truncate">{item.label}</span>
                    </span>
                    <span className="text-xs font-mono text-slate-400 dark:text-[#9AA8B8]/80 shrink-0">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-slate-500 dark:text-[#9AA8B8]">
          <span>↑↓ Naviguer · Entrée Ouvrir · Échap Fermer</span>
          <span className="font-mono studio-tray px-2 py-0.5 rounded-md text-[10px]">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
};
