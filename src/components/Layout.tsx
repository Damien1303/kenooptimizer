import React, { useEffect, useState } from 'react';
import { Bookmark, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { CommandPalette } from '@/src/components/CommandPalette';
import { ConstellationCanvas } from '@/src/components/ConstellationCanvas';
import { CookieBanner } from '@/src/components/CookieBanner';
import { KenoGuideBot } from '@/src/components/KenoGuideBot';
import { Logo } from '@/src/components/Logo';
import { SavedGridsDrawer } from '@/src/components/SavedGridsDrawer';
import { ScrollProgressRail, SpotlightLayer } from '@/src/components/SpotlightLayer';
import { useKeno } from '@/src/context/KenoContext';
import { PAGE_SEO_CONFIG } from '@/src/lib/seoConfig';
import type { PageSlug } from '@/src/types/keno';

const PRIMARY_NAV: { label: string; to: PageSlug }[] = [
  { label: 'Générateur', to: '/generateur' },
  { label: 'Filtres', to: '/filtres' },
  { label: 'Réducteur', to: '/reducteur' },
  { label: 'Statistiques', to: '/statistiques' },
  { label: 'Analyseur', to: '/analyseur' },
  { label: 'Arène', to: '/arene' },
];

const MOBILE_ALL_PAGES: { group: string; links: { label: string; to: PageSlug }[] }[] = [
  {
    group: 'Outils mathématiques',
    links: [
      { label: 'Accueil', to: '/' },
      { label: 'Générateur de grilles', to: '/generateur' },
      { label: 'Filtres avancés', to: '/filtres' },
      { label: 'Réducteur de grilles', to: '/reducteur' },
      { label: 'Statistiques et historique', to: '/statistiques' },
      { label: 'Analyseur de grille', to: '/analyseur' },
      { label: 'Arène de duel (365 tirages)', to: '/arene' },
    ],
  },
  {
    group: 'Mathématiques & Guide',
    links: [
      { label: 'Probabilités et mathématiques', to: '/probabilites' },
      { label: 'Guide du nouveau Keno', to: '/guide-keno' },
      { label: 'À propos', to: '/a-propos' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    group: 'Cadre & Prévention',
    links: [
      { label: 'Jeu responsable', to: '/jeu-responsable' },
      { label: 'Mentions légales', to: '/mentions-legales' },
      { label: 'Politique de confidentialité', to: '/confidentialite' },
    ],
  },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentPage,
    navigate,
    theme,
    toggleTheme,
    openCookieBanner,
    savedGrids,
    setVaultOpen,
  } = useKeno();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPage]);

  const handleNav = (to: PageSlug) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900 dark:text-[#F4F7FA]">
      <ConstellationCanvas />
      <ScrollProgressRail />
      <SpotlightLayer />
      {/* Top 18+ Regulatory Strip + Day/Night Switch */}
      <div className="relative z-20 border-b border-slate-200/80 dark:border-white/[0.06] bg-white/55 dark:bg-[#080B12]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-4 text-xs">
          <p className="font-medium text-slate-700 dark:text-[#9AA8B8]">
            Site réservé aux personnes majeures (18+)
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Ouvrir la recherche rapide (Ctrl+K)"
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" aria-hidden="true" />
              <span className="hidden sm:inline">Accès rapide</span>
              <span className="hidden md:inline font-mono text-[10px] opacity-65">⌘K</span>
            </button>
            <button
              type="button"
              onClick={() => setVaultOpen(true)}
              aria-label={`Ouvrir mon carnet de grilles (${savedGrids.length})`}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" aria-hidden="true" />
              <span>Carnet ({savedGrids.length})</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode jour' : 'Passer en mode nuit'}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#D8BD83]" aria-hidden="true" />
                  <span>Mode Jour</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
                  <span>Mode Nuit</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Floating Apple Liquid Glass Header (3-Zone Top Bar Contract) */}
      <header className="sticky top-2.5 sm:top-3.5 z-40 px-3 sm:px-6 lg:px-8">
        <div className="relative z-10 max-w-7xl mx-auto glass-header rounded-[20px] sm:rounded-[22px] px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark with frosted glass pastille */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="flex items-center gap-3 text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 dark:text-[#F4F7FA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36D6D0] rounded-xl"
          >
            <span className="inline-flex items-center justify-center p-1 rounded-xl bg-gradient-to-br from-white/95 to-slate-100/80 dark:from-white/[0.12] dark:to-white/[0.04] border border-slate-200/90 dark:border-white/20 shadow-[0_4px_12px_-6px_rgba(13,148,136,0.3),inset_0_1px_0_rgba(255,255,255,0.6)]">
              <Logo className="w-7 h-7 shrink-0" />
            </span>
            <span className="tracking-[-0.02em]">Keno Optimizer</span>
          </a>

          {/* Zone 2: Concise single-line text links */}
          <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-5 xl:gap-7">
            {PRIMARY_NAV.map((item) => {
              const isActive = currentPage === item.to;
              return (
                <a
                  key={item.to}
                  href={item.to}
                  onMouseEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.to);
                  }}
                  className={`relative text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 py-2 ${
                    isActive
                      ? 'nav-active-bar text-teal-800 dark:text-[#4AE3DD]'
                      : 'text-slate-600 dark:text-[#9AA8B8] hover:text-slate-950 dark:hover:text-[#F4F7FA]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA on desktop + mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/probabilites"
              onMouseEnter={() => prefetchRoute('/probabilites')}
              onFocus={() => prefetchRoute('/probabilites')}
              onClick={(e) => {
                e.preventDefault();
                handleNav('/probabilites');
              }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold glass-btn-secondary hover:border-teal-600/40 dark:hover:border-[#36D6D0]/45 text-teal-900 dark:text-[#F4F7FA] whitespace-nowrap shrink-0"
            >
              Probabilités &amp; Guide
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden glass-btn-secondary inline-flex items-center justify-center w-11 h-11 rounded-xl cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Floating Liquid Glass Mobile Drawer (out-of-flow overlay to prevent scroll jump) */}
        {mobileMenuOpen && (
          <>
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 z-0 bg-slate-950/20 dark:bg-black/40 backdrop-blur-[2px] cursor-default"
            />
            <div className="lg:hidden absolute left-3 right-3 sm:left-6 sm:right-6 top-full mt-2.5 z-20 max-w-7xl mx-auto">
              <div className="glass-panel rounded-[22px] max-h-[75dvh] overflow-y-auto overscroll-contain animate-page-enter">
                <div className="px-5 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {MOBILE_ALL_PAGES.map((section) => (
                    <div key={section.group} className="space-y-2">
                      <p className="text-xs font-semibold text-slate-500 dark:text-[#9AA8B8]">
                        {section.group}
                      </p>
                      <ul className="space-y-1">
                        {section.links.map((link) => {
                          const isActive = currentPage === link.to;
                          return (
                            <li key={link.to}>
                              <a
                                href={link.to}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleNav(link.to);
                                }}
                                className={`flex items-center min-h-[44px] px-3.5 rounded-xl text-sm font-medium transition-all ${
                                  isActive
                                    ? 'bg-teal-500/15 dark:bg-[#36D6D0]/15 text-teal-800 dark:text-[#36D6D0] border border-teal-500/30 dark:border-[#36D6D0]/35'
                                    : 'text-slate-700 dark:text-[#F4F7FA]/85 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white'
                                }`}
                              >
                                {link.label}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </header>

      {/* Main Viewport */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div key={currentPage} className="animate-page-enter">
          {currentPage !== '/' && (
            <nav
              aria-label="Fil d'Ariane"
              className="mb-6 flex items-center gap-2 text-xs text-slate-500 dark:text-[#9AA8B8]"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/');
                }}
                className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors"
              >
                Accueil
              </a>
              <span aria-hidden="true">/</span>
              <span
                className="text-slate-900 dark:text-[#F4F7FA] font-medium"
                aria-current="page"
              >
                {PAGE_SEO_CONFIG[currentPage].breadcrumbName}
              </span>
            </nav>
          )}
          {children}
        </div>
      </main>

      {/* Structured Liquid Glass Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/50 dark:bg-[#080B12]/75 backdrop-blur-xl mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          {/* Mandatory Responsible Gaming Notice */}
          <div className="glass-surface rounded-2xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="space-y-1">
              <p className="font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Jouer comporte des risques : endettement, isolement, dépendance
              </p>
              <p className="text-slate-700 dark:text-[#9AA8B8]">
                Appelez le{' '}
                <strong className="font-mono text-slate-900 dark:text-[#D8BD83]">
                  09 74 75 13 13
                </strong>{' '}
                — Joueurs Info Service (appel non surtaxé).
              </p>
            </div>
            <p className="font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0">
              Interdit aux mineurs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-8 border-b border-slate-200/80 dark:border-white/[0.07]">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 font-display font-bold text-slate-900 dark:text-[#F4F7FA] text-base">
                <Logo className="w-7 h-7" />
                <span>Keno Optimizer</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
                Plateforme mathématique indépendante d&apos;aide à la préparation, au filtrage et à
                l&apos;analyse de combinaisons pour le nouveau Keno à 56 numéros.
              </p>
              <p className="text-xs text-slate-500 dark:text-[#9AA8B8]/80 leading-relaxed">
                Outil indépendant non affilié à la Française des Jeux. Aucune validation de jeu ni
                prédiction de tirage.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Outils de préparation
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-[#9AA8B8]">
                <li>
                  <a href="/" onClick={(e) => { e.preventDefault(); handleNav('/'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Accueil
                  </a>
                </li>
                <li>
                  <a href="/generateur" onClick={(e) => { e.preventDefault(); handleNav('/generateur'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Générateur de grilles
                  </a>
                </li>
                <li>
                  <a href="/filtres" onClick={(e) => { e.preventDefault(); handleNav('/filtres'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Filtres avancés
                  </a>
                </li>
                <li>
                  <a href="/reducteur" onClick={(e) => { e.preventDefault(); handleNav('/reducteur'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Réducteur de grilles
                  </a>
                </li>
                <li>
                  <a href="/statistiques" onClick={(e) => { e.preventDefault(); handleNav('/statistiques'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Statistiques et historique
                  </a>
                </li>
                <li>
                  <a href="/analyseur" onClick={(e) => { e.preventDefault(); handleNav('/analyseur'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Analyseur de grille
                  </a>
                </li>
                <li>
                  <a href="/arene" onClick={(e) => { e.preventDefault(); handleNav('/arene'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Arène de duel
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Ressources &amp; Méthode
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-[#9AA8B8]">
                <li>
                  <a href="/probabilites" onClick={(e) => { e.preventDefault(); handleNav('/probabilites'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Probabilités et mathématiques
                  </a>
                </li>
                <li>
                  <a href="/guide-keno" onClick={(e) => { e.preventDefault(); handleNav('/guide-keno'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Guide du nouveau Keno
                  </a>
                </li>
                <li>
                  <a href="/a-propos" onClick={(e) => { e.preventDefault(); handleNav('/a-propos'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    À propos
                  </a>
                </li>
                <li>
                  <a href="/contact" onClick={(e) => { e.preventDefault(); handleNav('/contact'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                Cadre légal &amp; Prévention
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-[#9AA8B8]">
                <li>
                  <a href="/jeu-responsable" onClick={(e) => { e.preventDefault(); handleNav('/jeu-responsable'); }} className="hover:text-amber-700 dark:hover:text-[#D8BD83] transition-colors">
                    Jeu responsable
                  </a>
                </li>
                <li>
                  <a href="/mentions-legales" onClick={(e) => { e.preventDefault(); handleNav('/mentions-legales'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Mentions légales
                  </a>
                </li>
                <li>
                  <a href="/confidentialite" onClick={(e) => { e.preventDefault(); handleNav('/confidentialite'); }} className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors">
                    Politique de confidentialité
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openCookieBanner}
                    className="hover:text-teal-700 dark:hover:text-[#36D6D0] transition-colors cursor-pointer text-left"
                  >
                    Gérer les cookies
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-[#9AA8B8]/80">
            <p>
              © {new Date().getFullYear()} Keno Optimizer · Site réservé aux personnes majeures (18+).
            </p>
            <p>
              Les tirages restent aléatoires et indépendants · Outil non affilié à la FDJ.
            </p>
          </div>
        </div>
      </footer>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <SavedGridsDrawer />
      <KenoGuideBot />
      <CookieBanner />
    </div>
  );
};
