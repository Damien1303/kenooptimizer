import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { useKeno } from '@/src/context/KenoContext';

interface AdSlotProps {
  placement: 'home' | 'editorial' | 'tool';
}

const AMAZON_AFFILIATE_URL = 'https://link.amazon/B05TA0cLV';

export const AdSlot: React.FC<AdSlotProps> = ({ placement }) => {
  const { navigate } = useKeno();

  const heading =
    placement === 'home'
      ? 'Ressources & sélection autour du Keno et des probabilités'
      : placement === 'editorial'
        ? 'Aller plus loin autour du Keno et du hasard mathématique'
        : 'Sélection partenaire · Ouvrages & suivi de grilles Keno';

  const description =
    placement === 'tool'
      ? 'Découvrez une sélection d’ouvrages sur les probabilités et d’accessoires pratiques pour organiser vos grilles. Soutient la gratuité des outils.'
      : 'Prolongez votre lecture avec une sélection dédiée aux mathématiques du hasard, à la combinatoire et à la préparation organisée de vos grilles.';

  return (
    <aside
      aria-label="Sélection partenaire Amazon autour du Keno"
      className="glass-surface kpi-accent-gold rounded-[20px] px-5 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs sm:text-sm"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/12 dark:bg-[#D8BD83]/15 border border-amber-600/25 dark:border-[#D8BD83]/30 text-amber-700 dark:text-[#D8BD83] shrink-0 mt-0.5">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
        </span>

        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <p className="font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
              {heading}
            </p>
            <span className="text-[11px] font-medium text-amber-700 dark:text-[#D8BD83]">
              Partenaire Amazon
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
            {description}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]/80">
            Lien affilié Amazon · Aucune garantie de gain ·{' '}
            <button
              type="button"
              onClick={() => navigate('/jeu-responsable')}
              className="text-teal-700 dark:text-[#36D6D0] hover:underline underline-offset-4 cursor-pointer"
            >
              Charte d&apos;indépendance
            </button>
          </p>
        </div>
      </div>

      <a
        href={AMAZON_AFFILIATE_URL}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="glass-btn-secondary self-start lg:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-amber-800 dark:text-[#D8BD83] hover:border-amber-500/45 dark:hover:border-[#D8BD83]/45 whitespace-nowrap shrink-0"
      >
        <span>Découvrir sur Amazon</span>
        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </aside>
  );
};
