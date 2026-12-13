import React from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Grid3X3,
  Layers,
  Scale,
  SearchCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { useKeno } from '@/src/context/KenoContext';
import { TOTAL_KENO_DRAWS, formatBigIntFr } from '@/src/lib/kenoMath';
import { HOME_FAQS } from '@/src/lib/seoConfig';
import type { PageSlug } from '@/src/types/keno';

const MAIN_TOOLS: {
  title: string;
  description: string;
  to: PageSlug;
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    title: 'Générateur intelligent',
    description:
      'Créez de 1 à 100 grilles aléatoires ou semi-manuelles de 4 à 10 numéros, sans doublons et avec export CSV immédiat.',
    to: '/generateur',
    cta: 'Ouvrir le générateur',
    icon: Grid3X3,
  },
  {
    title: 'Filtres avancés',
    description:
      'Combinez contraintes numériques, parité, dizaines, consécutifs, nombres premiers et sélections personnalisées.',
    to: '/filtres',
    cta: 'Configurer les filtres',
    icon: SlidersHorizontal,
  },
  {
    title: 'Réducteur de combinaisons',
    description:
      'Transformez un grand ensemble de 4 à 56 numéros en un nombre maîtrisé de grilles optimisées pour la couverture des paires.',
    to: '/reducteur',
    cta: 'Lancer le réducteur',
    icon: Layers,
  },
  {
    title: 'Statistiques et historique',
    description:
      'Importez vos propres tirages au format CSV pour explorer fréquences, écarts, dizaines, sommes et paires observées.',
    to: '/statistiques',
    cta: 'Importer un historique',
    icon: BarChart3,
  },
];

const KENO_SPECS = [
  { value: '56 numéros', detail: 'Univers de jeu numéroté de 1 à 56' },
  { value: '16 numéros tirés', detail: 'Extraits aléatoirement à chaque tirage' },
  { value: '4 à 10 numéros', detail: 'Taille modulable pour chaque grille' },
  { value: '1 tirage quotidien', detail: 'Tous les jours à 20 h · Mises de 1 € à 10 €' },
];

export const HomePage: React.FC = () => {
  const { navigate } = useKeno();

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative pt-4 sm:pt-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-xs sm:text-sm font-medium text-teal-700 dark:text-teal-300/90">
              Outil indépendant d&apos;analyse combinatoire · Nouveau Keno 56 numéros
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] text-balance">
              Préparez vos grilles Keno avec méthode.
            </h1>
            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
              Générez, filtrez et optimisez vos combinaisons grâce à des outils mathématiques
              avancés.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => navigate('/generateur')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-600 to-teal-500 text-white hover:from-teal-500 hover:to-teal-400 dark:from-teal-400 dark:to-teal-300 dark:text-slate-950 dark:hover:from-teal-300 dark:hover:to-teal-200 transition-all shadow-lg shadow-teal-600/20 dark:shadow-teal-500/15 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Générer mes grilles</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/reducteur')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.09] hover:border-slate-400 dark:hover:border-white/30 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Découvrir le réducteur</span>
              </button>
            </div>
          </div>

          {/* Right visual combinatorial preview panel */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-4">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  Paramètres du nouveau Keno
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Règles mathématiques exactes intégrées aux calculs
                </p>
              </div>
              <Scale className="w-5 h-5 text-amber-600 dark:text-[#E5C158]" aria-hidden="true" />
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
              <div>
                <dt className="text-slate-600 dark:text-slate-400 text-xs">Univers de tirage</dt>
                <dd className="text-slate-900 dark:text-white font-mono font-semibold text-lg tabular-nums mt-0.5">
                  1 à 56
                </dd>
              </div>
              <div>
                <dt className="text-slate-600 dark:text-slate-400 text-xs">Numéros gagnants</dt>
                <dd className="text-teal-700 dark:text-teal-300 font-mono font-semibold text-lg tabular-nums mt-0.5">
                  16 tirés
                </dd>
              </div>
              <div>
                <dt className="text-slate-600 dark:text-slate-400 text-xs">Grille jouable</dt>
                <dd className="text-slate-900 dark:text-white font-mono font-semibold text-lg tabular-nums mt-0.5">
                  4 à 10 n°
                </dd>
              </div>
              <div>
                <dt className="text-slate-600 dark:text-slate-400 text-xs">Option Multiplicateur</dt>
                <dd className="text-amber-700 dark:text-[#E5C158] font-mono font-semibold text-lg tabular-nums mt-0.5">
                  x2 · x3 · x5
                </dd>
              </div>
            </dl>

            <div className="border-t border-slate-200 dark:border-white/[0.08] pt-4 flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span>Tirages possibles C(56, 16)</span>
              <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                {formatBigIntFr(TOTAL_KENO_DRAWS)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Main Tools */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white text-balance">
              Quatre modules interconnectés pour structurer vos jeux
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              Chaque outil partage vos critères de filtrage et vos sélections pour passer
              fluidement de l&apos;exploration statistique à l&apos;export de vos grilles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/analyseur')}
            className="self-start sm:self-auto inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <SearchCheck className="w-4 h-4" />
            <span>Tester l&apos;analyseur de grille</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MAIN_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.to}
                className="glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-teal-600/40 dark:hover:border-teal-400/35 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-600/25 dark:bg-teal-400/10 dark:border-teal-400/25 flex items-center justify-center text-teal-700 dark:text-teal-300 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
                      {tool.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => navigate(tool.to)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-600 dark:text-[#E5C158] dark:hover:text-[#F6DF96] transition-colors cursor-pointer"
                  >
                    <span>{tool.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Characteristics Strip of New Keno */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
            Les caractéristiques du nouveau Keno
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Format unifié et mises de 1 €, 2 €, 3 €, 5 € ou 10 € (doublées avec l&apos;option
            Multiplicateur).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KENO_SPECS.map((spec) => (
            <div key={spec.value} className="glass-surface rounded-2xl p-5 space-y-1.5">
              <p className="text-xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                {spec.value}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{spec.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology & Limits */}
      <section className="glass-panel rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white text-balance">
              Fonctionnement des outils et limites mathématiques
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Keno Optimizer automatise le tri combinatoire, le contrôle de structure (somme,
              parité, dizaines, écarts) et la répartition heuristique d&apos;un grand ensemble de
              numéros. Tout calcul est effectué de manière transparente sur des formules exactes ou
              des algorithmes de couverture mesurables.
            </p>
            <div className="flex flex-wrap gap-4 pt-1">
              <a
                href="/probabilites"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/probabilites');
                }}
                className="text-sm font-semibold text-teal-700 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200 underline underline-offset-4"
              >
                Consulter les probabilités Keno
              </a>
              <a
                href="/guide-keno"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/guide-keno');
                }}
                className="text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white underline underline-offset-4"
              >
                Lire le guide du nouveau Keno
              </a>
              <a
                href="/analyseur"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/analyseur');
                }}
                className="text-sm font-semibold text-amber-700 hover:text-amber-600 dark:text-[#E5C158] dark:hover:text-[#F6DF96] underline underline-offset-4"
              >
                Analyser une grille Keno
              </a>
            </div>
          </div>

          <ul className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  Tirages indépendants :
                </strong>{' '}
                chaque tirage quotidien de 16 boules parmi 56 est totalement indépendant des
                précédents.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  Aucune prédiction :
                </strong>{' '}
                les statistiques CSV décrivent uniquement l&apos;historique importé et n&apos;indiquent
                jamais qu&apos;un numéro a plus de chances de sortir.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  Couverture vs garantie :
                </strong>{' '}
                le réducteur distingue systématiquement la couverture mesurée d&apos;une garantie
                mathématique prouvée.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* SEO FAQ */}
      <section className="space-y-6">
        <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          Questions fréquentes sur le nouveau Keno et nos outils
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {HOME_FAQS.map((item) => (
            <article key={item.q} className="glass-surface rounded-2xl p-6 space-y-2.5">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                {item.q}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <AdSlot placement="home" />
    </div>
  );
};
