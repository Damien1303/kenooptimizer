import React from 'react';
import { useKeno } from '@/src/context/KenoContext';

interface AdSlotProps {
  placement: 'home' | 'editorial' | 'tool';
}

export const AdSlot: React.FC<AdSlotProps> = ({ placement }) => {
  const { navigate } = useKeno();

  const label =
    placement === 'home'
      ? 'Espace partenaire réservé · Format bannière horizontale'
      : placement === 'editorial'
        ? 'Espace partenaire éditorial · Contenu sponsorisé discret'
        : 'Espace partenaire discret · Soutien à la gratuité des outils';

  return (
    <aside
      aria-label="Emplacement partenaire"
      className="glass-surface rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-[#9AA8B8]"
    >
      <div className="space-y-0.5">
        <p className="text-slate-800 dark:text-[#F4F7FA] font-medium">Information de transparence</p>
        <p className="text-slate-500 dark:text-[#9AA8B8]/85">{label}</p>
      </div>
      <button
        type="button"
        onClick={() => navigate('/jeu-responsable')}
        className="self-start sm:self-center text-teal-700 dark:text-[#36D6D0] hover:text-teal-600 dark:hover:text-[#6EE7E2] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        Charte d&apos;indépendance &amp; Jeu responsable
      </button>
    </aside>
  );
};
