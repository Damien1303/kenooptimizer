import React, { useMemo, useState } from 'react';
import { AdSlot } from '@/src/components/AdSlot';
import { SimpleBarChart } from '@/src/components/Charts';
import { useKeno } from '@/src/context/KenoContext';
import {
  TOTAL_KENO_DRAWS,
  binomial,
  formatBigIntFr,
  formatNumberFr,
  getMatchProbabilities,
} from '@/src/lib/kenoMath';
import { PROBABILITES_FAQS } from '@/src/lib/seoConfig';

export const ProbabilitesPage: React.FC = () => {
  const { navigate } = useKeno();
  const [selectedK, setSelectedK] = useState<number>(7);

  const totalPlayableForK = useMemo(() => binomial(56, selectedK), [selectedK]);
  const rows = useMemo(() => getMatchProbabilities(selectedK), [selectedK]);

  const allGridCounts = useMemo(
    () =>
      [4, 5, 6, 7, 8, 9, 10].map((k) => ({
        k,
        total: binomial(56, k),
      })),
    [],
  );

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white text-balance">
          Probabilités et mathématiques du nouveau Keno
        </h1>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-3xl leading-relaxed">
          Comprendre le modèle hypergéométrique exact d&apos;un tirage de 16 numéros parmi 56, le
          dénombrement des grilles possibles et les limites objectives des systèmes réducteurs.
        </p>
      </header>

      {/* Formula Card */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
          1. Formule mathématique exacte des correspondances
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Au nouveau Keno, chaque tirage extrait sans remise{' '}
          <strong className="text-slate-900 dark:text-white">16 numéros gagnants parmi 56</strong>.
          Le nombre total de tirages équiprobables possibles vaut{' '}
          <span className="font-mono font-semibold text-teal-700 dark:text-teal-300">
            C(56, 16) = {formatBigIntFr(TOTAL_KENO_DRAWS)}
          </span>
          .
        </p>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Pour une grille comportant{' '}
          <span className="font-mono font-semibold text-slate-900 dark:text-white">k</span> numéros
          (entre 4 et 10), le nombre exact de combinaisons de 16 numéros gagnants contenant exactement{' '}
          <span className="font-mono font-semibold text-slate-900 dark:text-white">j</span> numéros
          de votre grille est :
        </p>

        <div className="rounded-xl border border-teal-600/25 dark:border-teal-400/25 bg-slate-100 dark:bg-slate-950/70 p-4 sm:p-5 font-mono text-sm sm:text-base text-teal-800 dark:text-teal-200 overflow-x-auto">
          P(X = j) = [ C(k, j) × C(56 − k, 16 − j) ] / C(56, 16)
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Où <span className="font-mono">C(k, j)</span> compte les manières de choisir les{' '}
          <span className="font-mono">j</span> bons numéros parmi les{' '}
          <span className="font-mono">k</span> joués, et{' '}
          <span className="font-mono">C(56 − k, 16 − j)</span> compte les manières de compléter le
          tirage avec les <span className="font-mono">16 − j</span> autres numéros parmi les{' '}
          <span className="font-mono">56 − k</span> numéros non cochés.
        </p>
      </section>

      {/* Interactive Hypergeometric Explorer */}
      <section className="glass-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
              2. Calculateur de probabilités par taille de grille
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Nombre de grilles possibles de {selectedK} numéros :{' '}
              <span className="font-mono font-semibold text-amber-700 dark:text-[#E5C158] tabular-nums">
                C(56, {selectedK}) = {formatBigIntFr(totalPlayableForK)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[4, 5, 6, 7, 8, 9, 10].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedK(k)}
                className={`min-w-[42px] h-10 px-2.5 rounded-xl font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedK === k
                    ? 'bg-teal-500/15 border-teal-600 text-teal-900 dark:bg-teal-400/20 dark:border-teal-400 dark:text-teal-100'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 dark:bg-slate-900/60 dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                }`}
              >
                {k} n°
              </button>
            ))}
          </div>
        </div>

        <SimpleBarChart
          data={rows.map((r) => ({
            label: `${r.matches} bon${r.matches > 1 ? 's' : ''}`,
            value: Number((r.probability * 100).toFixed(3)),
          }))}
          accent="teal"
          unit=" %"
          height={200}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Correspondances (j)</th>
                <th className="py-2.5 px-4 font-medium text-right">Cas favorables</th>
                <th className="py-2.5 px-4 font-medium text-right">Probabilité exacte</th>
                <th className="py-2.5 pl-4 font-medium text-right">1 chance sur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] font-mono tabular-nums">
              {rows.map((row) => (
                <tr key={row.matches} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-4 text-slate-900 dark:text-white">
                    {row.matches} / {selectedK}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-400 text-xs">
                    {formatBigIntFr(row.favorableCombinations)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-teal-700 dark:text-teal-300">
                    {formatNumberFr(row.probability * 100, 5)} %
                  </td>
                  <td className="py-2.5 pl-4 text-right text-amber-700 dark:text-[#E5C158]">
                    {row.oddsOneIn ? formatNumberFr(row.oddsOneIn, 1) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Combinatorial growth table + Theory vs History */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-surface rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
            3. Dénombrement des grilles possibles C(56, k)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Le nombre de combinaisons croît de façon exponentielle avec la taille de la grille :
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">Taille (k)</th>
                  <th className="py-2 pl-4 font-medium text-right">Grilles possibles C(56, k)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] font-mono tabular-nums">
                {allGridCounts.map((item) => (
                  <tr key={item.k}>
                    <td className="py-2 pr-4 text-slate-900 dark:text-white">
                      {item.k} numéros
                    </td>
                    <td className="py-2 pl-4 text-right text-teal-700 dark:text-teal-300">
                      {formatBigIntFr(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
            4. Fréquence historique vs Probabilité théorique
          </h2>
          <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <p>
              À chaque tirage indépendant, chaque boule de 1 à 56 a exactement{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                16 / 56 = 28,57 %
              </span>{' '}
              de chances d&apos;être extraite.
            </p>
            <p>
              Sur un échantillon fini (par exemple 50 ou 100 tirages), certains numéros sortent
              naturellement plus souvent que d&apos;autres par simple variance aléatoire. C&apos;est
              ce que mesure l&apos;outil{' '}
              <a
                href="/statistiques"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/statistiques');
                }}
                className="text-teal-700 dark:text-teal-300 font-medium underline underline-offset-4"
              >
                Statistiques et historique des tirages Keno
              </a>
              .
            </p>
            <p>
              En revanche, les boules n&apos;ont pas de mémoire : un numéro en retard ne
              &laquo; rattrape &raquo; pas son retard et un numéro fréquent n&apos;est pas
              &laquo; chaud &raquo;.
            </p>
          </div>

          <div className="border-t border-slate-200 dark:border-white/[0.08] pt-4 space-y-2">
            <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              5. Limites des systèmes de réduction
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Un{' '}
              <a
                href="/reducteur"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/reducteur');
                }}
                className="text-amber-700 dark:text-[#E5C158] font-medium underline underline-offset-4"
              >
                réducteur de combinaisons Keno
              </a>{' '}
              permet d&apos;explorer un ensemble élargi (par exemple 18 numéros) à moindre coût en
              sélectionnant un sous-ensemble équilibré de grilles. Toutefois, réduire le nombre de
              grilles réduit proportionnellement l&apos;espace couvert. Sauf jeu intégral ou preuve
              combinatoire de rang inférieur, aucune garantie de gain n&apos;existe.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial FAQ matching Schema.org FAQPage */}
      <section className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">
          Questions fréquentes sur les probabilités du Keno
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PROBABILITES_FAQS.map((item) => (
            <article key={item.q} className="glass-surface rounded-2xl p-5 space-y-2">
              <h3 className="text-sm sm:text-base font-display font-semibold text-slate-900 dark:text-white">
                {item.q}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.a}
              </p>
            </article>
          ))}
        </div>
      </section>

      <AdSlot placement="editorial" />
    </div>
  );
};
