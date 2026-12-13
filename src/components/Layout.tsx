import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/src/components/Logo';
import { useKeno } from '@/src/context/KenoContext';
import { PAGE_SEO_CONFIG } from '@/src/lib/seoConfig';
import type { PageSlug } from '@/src/types/keno';

const PRIMARY_NAV: { label: string; to: PageSlug }[] = [
  { label: 'Générateur', to: '/generateur' },
  { label: 'Filtres', to: '/filtres' },
  { label: 'Réducteur', to: '/reducteur' },
  { label: 'Statistiques', to: '/statistiques' },
  { label: 'Analyseur', to: '/analyseur' },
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
  const { currentPage, navigate } = useKeno();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (to: PageSlug) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-100">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (5 single-line links) — Zone 3 (1 primary CTA) */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#060B16]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="flex items-center gap-2.5 text-base sm:text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
          >
            <Logo className="w-8 h-8 shrink-0" />
            <span>Keno Optimizer</span>
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-6">
            {PRIMARY_NAV.map((item) => {
              const isActive = currentPage === item.to;
              return (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.to);
                  }}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isActive
                      ? 'text-teal-300 border-teal-400'
                      : 'text-slate-300 border-transparent hover:text-white hover:border-white/25'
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
              onClick={(e) => {
                e.preventDefault();
                handleNav('/probabilites');
              }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-teal-500/20 to-[#D4AF37]/20 border border-teal-400/35 text-teal-100 hover:border-teal-300/60 hover:from-teal-500/30 hover:to-[#D4AF37]/30 transition-all whitespace-nowrap shrink-0"
            >
              Probabilités &amp; Guide
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-white/10 bg-slate-900/60 text-slate-200 hover:text-white hover:border-white/25 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/[0.08] bg-[#070D1B]/95 backdrop-blur-2xl max-h-[82vh] overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {MOBILE_ALL_PAGES.map((section) => (
                <div key={section.group} className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-400">{section.group}</p>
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
                            className={`block py-2.5 px-3 rounded-xl text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-teal-400/15 text-teal-200 border border-teal-400/30'
                                : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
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
        )}
      </header>

      {/* Main Viewport */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {currentPage !== '/' && (
          <nav
            aria-label="Fil d'Ariane"
            className="mb-6 flex items-center gap-2 text-xs text-slate-400"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className="hover:text-teal-300 transition-colors"
            >
              Accueil
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-200 font-medium" aria-current="page">
              {PAGE_SEO_CONFIG[currentPage].breadcrumbName}
            </span>
          </nav>
        )}
        {children}
      </main>

      {/* Structured Footer with all 13 pages + independent notice */}
      <footer className="border-t border-white/[0.08] bg-[#040811]/90 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/[0.07]">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 font-display font-bold text-white text-base">
                <Logo className="w-7 h-7" />
                <span>Keno Optimizer</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Plateforme mathématique indépendante d&apos;aide à la préparation, au filtrage et à
                l&apos;analyse de combinaisons pour le nouveau Keno à 56 numéros.
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Outil indépendant non affilié à la Française des Jeux. Aucune validation de jeu ni
                prédiction de tirage.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-display font-semibold text-white">Outils de préparation</h2>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/" onClick={(e) => { e.preventDefault(); handleNav('/'); }} className="hover:text-teal-300 transition-colors">
                    Accueil
                  </a>
                </li>
                <li>
                  <a href="/generateur" onClick={(e) => { e.preventDefault(); handleNav('/generateur'); }} className="hover:text-teal-300 transition-colors">
                    Générateur de grilles
                  </a>
                </li>
                <li>
                  <a href="/filtres" onClick={(e) => { e.preventDefault(); handleNav('/filtres'); }} className="hover:text-teal-300 transition-colors">
                    Filtres avancés
                  </a>
                </li>
                <li>
                  <a href="/reducteur" onClick={(e) => { e.preventDefault(); handleNav('/reducteur'); }} className="hover:text-teal-300 transition-colors">
                    Réducteur de grilles
                  </a>
                </li>
                <li>
                  <a href="/statistiques" onClick={(e) => { e.preventDefault(); handleNav('/statistiques'); }} className="hover:text-teal-300 transition-colors">
                    Statistiques et historique
                  </a>
                </li>
                <li>
                  <a href="/analyseur" onClick={(e) => { e.preventDefault(); handleNav('/analyseur'); }} className="hover:text-teal-300 transition-colors">
                    Analyseur de grille
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-display font-semibold text-white">Ressources &amp; Méthode</h2>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/probabilites" onClick={(e) => { e.preventDefault(); handleNav('/probabilites'); }} className="hover:text-teal-300 transition-colors">
                    Probabilités et mathématiques
                  </a>
                </li>
                <li>
                  <a href="/guide-keno" onClick={(e) => { e.preventDefault(); handleNav('/guide-keno'); }} className="hover:text-teal-300 transition-colors">
                    Guide du nouveau Keno
                  </a>
                </li>
                <li>
                  <a href="/a-propos" onClick={(e) => { e.preventDefault(); handleNav('/a-propos'); }} className="hover:text-teal-300 transition-colors">
                    À propos
                  </a>
                </li>
                <li>
                  <a href="/contact" onClick={(e) => { e.preventDefault(); handleNav('/contact'); }} className="hover:text-teal-300 transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-display font-semibold text-white">Cadre légal &amp; Prévention</h2>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/jeu-responsable" onClick={(e) => { e.preventDefault(); handleNav('/jeu-responsable'); }} className="hover:text-amber-300 transition-colors">
                    Jeu responsable
                  </a>
                </li>
                <li>
                  <a href="/mentions-legales" onClick={(e) => { e.preventDefault(); handleNav('/mentions-legales'); }} className="hover:text-teal-300 transition-colors">
                    Mentions légales
                  </a>
                </li>
                <li>
                  <a href="/confidentialite" onClick={(e) => { e.preventDefault(); handleNav('/confidentialite'); }} className="hover:text-teal-300 transition-colors">
                    Politique de confidentialité
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} Keno Optimizer · Outil d&apos;analyse combinatoire indépendant.
            </p>
            <p>
              Les tirages restent aléatoires et indépendants · Jouer comporte un risque de perte.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
