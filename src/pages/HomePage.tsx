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
import { KenoBall } from '@/src/components/KenoBall';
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

const PREVIEW_BALLS: { n: number; variant: 'teal' | 'gold' }[] = [
  { n: 4, variant: 'teal' },
  { n: 11, variant: 'teal' },
  { n: 18, variant: 'gold' },
  { n: 27, variant: 'teal' },
  { n: 34, variant: 'gold' },
  { n: 43, variant: 'teal' },
  { n: 52, variant: 'teal' },
];

export const HomePage: React.FC = () => {
  const { navigate } = useKeno();

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative pt-4 sm:pt-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-xs sm:text-sm font-medium text-teal-700 dark:text-[#36D6D0]">
              Outil indépendant d&apos;analyse combinatoire · Nouveau Keno 56 numéros
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-display font-bold tracking-tight text-slate-900 dark:text-[#F4F7FA] leading-[1.1] text-balance">
              Préparez vos grilles Keno avec méthode.
            </h1>
            <p className="text-base sm:text-lg text-slate-700 dark:text-[#9AA8B8] leading-relaxed max-w-2xl">
              Générez, filtrez et optimisez vos combinaisons grâce à des outils mathématiques
              avancés.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => navigate('/generateur')}
                className="glass-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Générer mes grilles</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/reducteur')}
                className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Découvrir le réducteur</span>
              </button>
            </div>
          </div>

          {/* Right visual crystalline preview panel */}
          <div className="lg:col-span-5 glass-panel rounded-[24px] p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.09] pb-4">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                  Paramètres du nouveau Keno
                </h2>
                <p className="text-xs text-slate-600 dark:text-[#9AA8B8] mt-0.5">
                  Règles mathématiques exactes intégrées aux calculs
                </p>
              </div>
              <Scale className="w-5 h-5 text-amber-600 dark:text-[#D8BD83]" aria-hidden="true" />
            </div>

            <div className="flex flex-wrap items-center gap-2" aria-hidden="true">
              {PREVIEW_BALLS.map((b) => (
                <KenoBall key={b.n} number={b.n} size="sm" variant={b.variant} />
              ))}
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">
              <div>
                <dt className="text-slate-600 dark:text-[#9AA8B8] text-xs">Univers de tirage</dt>
                <dd className="text-slate-900 dark:text-[#F4F7FA] font-mono font-semibold text-lg tabular-nums mt-0.5">
                  1 à 56
                </dd>
              </div>
              <div>
                <dt className="text-slate-600 dark:text-[#9AA8B8] text-xs">Numéros gagnants</dt>
                <dd className="text-teal-700 dark:text-[#36D6D0] font-mono font-semibold text-lg tabular-nums mt-0.5">
                  16 tirés
                </dd>
              </div>
              <div>
                <dt className="text-slate-600 dark:text-[#9AA8B8] text-xs">Grille jouable</dt>
                <dd className="text-slate-900 dark:text-[#F4F7FA] font-mono font-semibold text-lg tabular-nums mt-0.5">
                  4 à 10 n°
                </dd>
              </div>
              <div>
                <dt className="text-slate-600 dark:text-[#9AA8B8] text-xs">Option Multiplicateur</dt>
                <dd className="text-amber-700 dark:text-[#D8BD83] font-mono font-semibold text-lg tabular-nums mt-0.5">
                  x2 · x3 · x5
                </dd>
              </div>
            </dl>

            <div className="border-t border-slate-200/80 dark:border-white/[0.09] pt-4 flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-[#9AA8B8]">
              <span>Tirages possibles C(56, 16)</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-[#F4F7FA]">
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
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] text-balance">
              Quatre modules interconnectés pour structurer vos jeux
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] max-w-2xl">
              Chaque outil partage vos critères de filtrage et vos sélections pour passer
              fluidement de l&apos;exploration statistique à l&apos;export de vos grilles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/analyseur')}
            className="self-start sm:self-auto inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
                className="glass-surface glass-surface-interactive rounded-[22px] p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-teal-500/12 dark:bg-[#36D6D0]/12 border border-teal-600/25 dark:border-[#36D6D0]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] flex items-center justify-center text-teal-700 dark:text-[#36D6D0] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                      {tool.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-[#9AA8B8] leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => navigate(tool.to)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] transition-colors cursor-pointer"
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
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
            Les caractéristiques du nouveau Keno
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8]">
            Format unifié et mises de 1 €, 2 €, 3 €, 5 € ou 10 € (doublées avec l&apos;option
            Multiplicateur).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KENO_SPECS.map((spec) => (
            <div key={spec.value} className="glass-surface rounded-[20px] p-5 space-y-1.5">
              <p className="text-xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums">
                {spec.value}
              </p>
              <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">{spec.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology & Limits */}
      <section className="glass-panel rounded-[24px] p-6 sm:p-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] text-balance">
              Fonctionnement des outils et limites mathématiques
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-[#9AA8B8] leading-relaxed">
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
                className="text-sm font-semibold text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] underline underline-offset-4"
              >
                Consulter les probabilités Keno
              </a>
              <a
                href="/guide-keno"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/guide-keno');
                }}
                className="text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
              >
                Lire le guide du nouveau Keno
              </a>
              <a
                href="/analyseur"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/analyseur');
                }}
                className="text-sm font-semibold text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] underline underline-offset-4"
              >
                Analyser une grille Keno
              </a>
            </div>
          </div>

          <ul className="space-y-3.5 text-sm text-slate-700 dark:text-[#9AA8B8]">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-[#36D6D0] shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-[#F4F7FA] font-semibold">
                  Tirages indépendants :
                </strong>{' '}
                chaque tirage quotidien de 16 boules parmi 56 est totalement indépendant des
                précédents.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-[#36D6D0] shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-[#F4F7FA] font-semibold">
                  Aucune prédiction :
                </strong>{' '}
                les statistiques CSV décrivent uniquement l&apos;historique importé et n&apos;indiquent
                jamais qu&apos;un numéro a plus de chances de sortir.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-[#36D6D0] shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-[#F4F7FA] font-semibold">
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
        <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
          Questions fréquentes sur le nouveau Keno et nos outils
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {HOME_FAQS.map((item) => (
            <article key={item.q} className="glass-surface rounded-[20px] p-6 space-y-2.5">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                {item.q}
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <AdSlot placement="home" />
    </div>
  );
};
