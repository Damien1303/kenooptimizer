import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { useKeno } from '@/src/context/KenoContext';
import { KENO_MULTIPLIERS, KENO_STAKES } from '@/src/lib/kenoMath';
import { GUIDE_FAQS } from '@/src/lib/seoConfig';

export const GuideKenoPage: React.FC = () => {
  const { navigate } = useKeno();
  const [gridsCount, setGridsCount] = useState<number>(5);
  const [stake, setStake] = useState<number>(2);
  const [useMultiplier, setUseMultiplier] = useState<boolean>(false);

  const totalCost = gridsCount * stake * (useMultiplier ? 2 : 1);

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white text-balance">
          Guide complet du nouveau Keno (56 numéros)
        </h1>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-3xl leading-relaxed">
          Tout ce qu&apos;il faut savoir sur les règles de la formule à 56 numéros : choix des
          grilles, horaire du tirage quotidien, paliers de mises et fonctionnement de l&apos;option
          Multiplicateur.
        </p>
      </header>

      {/* Core Rules */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="glass-surface rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
            1. Format de la grille et du tirage
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <li>· L&apos;univers comporte exactement 56 numéros, numérotés de 1 à 56.</li>
            <li>· Une grille contient entre 4 et 10 numéros choisis par le joueur.</li>
            <li>· Lors du tirage, 16 numéros gagnants sont extraits aléatoirement parmi les 56.</li>
            <li>· Un seul tirage quotidien a lieu chaque jour à 20 h.</li>
          </ul>
        </article>

        <article className="glass-surface rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
            2. Mises et option Multiplicateur
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <li>
              · Mises de base disponibles :{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {KENO_STAKES.map((s) => `${s} €`).join(', ')}
              </span>
              .
            </li>
            <li>
              · Option Multiplicateur : la mise engagée est doublée pour chaque grille cochée avec
              l&apos;option.
            </li>
            <li>
              · Un coefficient multiplicateur tiré au sort ({KENO_MULTIPLIERS.map((m) => `x${m}`).join(', ')})
              s&apos;applique alors aux gains éventuels de ce tirage.
            </li>
          </ul>
        </article>
      </section>

      {/* Interactive Budget Calculator */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
            Simulateur de coût de préparation
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Estimez le budget total selon votre nombre de grilles, votre mise unitaire et
            l&apos;option Multiplicateur avant de jouer en point de vente ou sur le site officiel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Nombre de grilles préparées
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={gridsCount}
              onChange={(e) =>
                setGridsCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
              }
              className="w-full h-11 px-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-white/15 text-sm font-mono text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Mise unitaire
            </span>
            <div className="flex flex-wrap gap-1.5">
              {KENO_STAKES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStake(s)}
                  className={`h-11 px-3.5 rounded-xl font-mono text-xs font-semibold border cursor-pointer ${
                    stake === s
                      ? 'bg-teal-500/15 border-teal-600 text-teal-900 dark:bg-teal-400/20 dark:border-teal-400 dark:text-teal-100'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 dark:bg-slate-900/60 dark:border-white/10 dark:text-slate-300'
                  }`}
                >
                  {s} €
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={useMultiplier}
                onChange={(e) => setUseMultiplier(e.target.checked)}
                className="w-4 h-4 accent-amber-600 dark:accent-[#E5C158]"
              />
              <span>Option Multiplicateur (mise ×2)</span>
            </label>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-slate-400">Coût total estimé</span>
              <span className="text-xl font-mono font-bold text-amber-700 dark:text-[#E5C158] tabular-nums">
                {totalCost.toLocaleString('fr-FR')} €
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow links */}
      <section className="glass-surface rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
          Préparer vos grilles avec Keno Optimizer
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Keno Optimizer est un atelier mathématique indépendant : aucune prise de jeu ni aucun
          paiement n&apos;est effectué sur la plateforme. Utilisez nos outils pour préparer vos
          combinaisons, les vérifier dans l&apos;analyseur, puis les exporter en CSV ou PDF.
        </p>
        <div className="flex flex-wrap gap-5 pt-1">
          <a
            href="/generateur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/generateur');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-600 dark:text-teal-300 dark:hover:text-teal-200"
          >
            <span>Générateur de grilles Keno gratuit</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/reducteur"
            onClick={(e) => {
              e.preventDefault();
              navigate('/reducteur');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-600 dark:text-[#E5C158] dark:hover:text-[#F6DF96]"
          >
            <span>Réducteur Keno</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/filtres"
            onClick={(e) => {
              e.preventDefault();
              navigate('/filtres');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <span>Filtres avancés Keno</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/probabilites"
            onClick={(e) => {
              e.preventDefault();
              navigate('/probabilites');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <span>Probabilités Keno</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Editorial FAQ matching Schema.org FAQPage */}
      <section className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">
          Questions fréquentes sur le nouveau Keno FDJ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GUIDE_FAQS.map((item) => (
            <article key={item.q} className="glass-surface rounded-2xl p-6 space-y-2">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                {item.q}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <AdSlot placement="editorial" />
    </div>
  );
};
