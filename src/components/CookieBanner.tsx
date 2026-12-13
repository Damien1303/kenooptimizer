import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useKeno } from '@/src/context/KenoContext';

export const CookieBanner: React.FC = () => {
  const { cookieBannerOpen, cookiePrefs, saveCookiePrefs, navigate } = useKeno();
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [analytics, setAnalytics] = useState(cookiePrefs.analytics);
  const [partner, setPartner] = useState(cookiePrefs.partner);

  if (!cookieBannerOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion du consentement aux cookies"
      className="fixed bottom-3 inset-x-3 sm:bottom-5 sm:inset-x-6 z-50 pointer-events-none"
    >
      <div className="max-w-4xl mx-auto glass-panel rounded-2xl p-4 sm:p-5 pointer-events-auto shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Préférences de confidentialité et cookies
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Keno Optimizer utilise le stockage local nécessaire au fonctionnement des outils
              (sauvegarde de vos filtres, thème jour/nuit et historique CSV). Vous pouvez accepter
              ou refuser les cookies optionnels à tout moment.{' '}
              <a
                href="/confidentialite"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/confidentialite');
                }}
                className="text-teal-700 dark:text-teal-300 underline underline-offset-4 hover:text-teal-600 dark:hover:text-teal-200"
              >
                Politique de confidentialité
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCustomizeOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.09] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Personnaliser</span>
            </button>
            <button
              type="button"
              onClick={() => saveCookiePrefs({ analytics: false, partner: false })}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Tout refuser
            </button>
            <button
              type="button"
              onClick={() => saveCookiePrefs({ analytics: true, partner: true })}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 dark:bg-teal-400 text-white dark:text-slate-950 hover:bg-teal-500 dark:hover:bg-teal-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Tout accepter
            </button>
          </div>
        </div>

        {customizeOpen && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/50 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Stockage essentiel
                </span>
                <span className="text-teal-700 dark:text-teal-300 font-medium">Toujours actif</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Préférences d&apos;affichage, filtres et données CSV importées localement.
              </p>
            </div>

            <label className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/50 p-3 space-y-1 cursor-pointer">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Mesure d&apos;audience
                </span>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 dark:accent-teal-400"
                />
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Statistiques anonymes de fréquentation des outils.
              </p>
            </label>

            <label className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/50 p-3 space-y-1 cursor-pointer">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Emplacements partenaires
                </span>
                <input
                  type="checkbox"
                  checked={partner}
                  onChange={(e) => setPartner(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 dark:accent-teal-400"
                />
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Adaptation des futurs emplacements partenaires non intrusifs.
              </p>
            </label>

            <div className="sm:col-span-3 flex justify-end pt-1">
              <button
                type="button"
                onClick={() => saveCookiePrefs({ analytics, partner })}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Enregistrer mes choix
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
