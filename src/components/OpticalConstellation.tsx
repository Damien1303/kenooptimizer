import React, { useMemo, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { useKeno } from '@/src/context/KenoContext';
import {
  KENO_DRAW_SIZE,
  KENO_MAX_NUMBER,
  formatNumberFr,
  getDecadeIndex,
} from '@/src/lib/kenoMath';

const PRIME_SET = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53]);
const isPrime = (n: number) => PRIME_SET.has(n);

type LensId = 'all' | 'primes' | 'decades' | 'mult3' | 'draw16';

const ALL_NUMBERS = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1);

const DECADE_LABELS = ['1–10', '11–20', '21–30', '31–40', '41–50', '51–56'] as const;

const DECADE_SWATCHES = [
  'bg-teal-500/14 border-teal-500/35 text-teal-900 dark:bg-[#36D6D0]/16 dark:border-[#36D6D0]/40 dark:text-[#C8FFFC]',
  'bg-sky-500/14 border-sky-500/35 text-sky-900 dark:bg-sky-400/16 dark:border-sky-400/40 dark:text-sky-100',
  'bg-amber-500/14 border-amber-500/35 text-amber-950 dark:bg-[#D8BD83]/18 dark:border-[#D8BD83]/45 dark:text-[#FAF0D7]',
  'bg-indigo-500/14 border-indigo-500/35 text-indigo-950 dark:bg-indigo-400/16 dark:border-indigo-400/40 dark:text-indigo-100',
  'bg-emerald-500/14 border-emerald-500/35 text-emerald-950 dark:bg-emerald-400/16 dark:border-emerald-400/40 dark:text-emerald-100',
  'bg-rose-500/14 border-rose-500/35 text-rose-950 dark:bg-rose-400/16 dark:border-rose-400/40 dark:text-rose-100',
] as const;

function draw16Unique(): number[] {
  const pool = [...ALL_NUMBERS];
  for (let i = 0; i < KENO_DRAW_SIZE; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, KENO_DRAW_SIZE).sort((a, b) => a - b);
}

const LENS_BUTTONS: { id: LensId; label: string }[] = [
  { id: 'all', label: 'Tout (56)' },
  { id: 'primes', label: 'Nombres premiers' },
  { id: 'decades', label: 'Dizaines' },
  { id: 'mult3', label: 'Multiples de 3' },
  { id: 'draw16', label: 'Tirage 16 boules' },
];

export const OpticalConstellation: React.FC = () => {
  const { sendGridToAnalyzer } = useKeno();
  const [lens, setLens] = useState<LensId>('primes');
  const [selectedNum, setSelectedNum] = useState<number>(7);
  const [sampleDraw, setSampleDraw] = useState<number[]>(() => draw16Unique());
  const [drawPulseKey, setDrawPulseKey] = useState<number>(0);

  const sampleDrawSet = useMemo(() => new Set(sampleDraw), [sampleDraw]);

  const activeCount = useMemo(() => {
    if (lens === 'primes') return ALL_NUMBERS.filter((n) => isPrime(n)).length;
    if (lens === 'mult3') return ALL_NUMBERS.filter((n) => n % 3 === 0).length;
    if (lens === 'draw16') return KENO_DRAW_SIZE;
    return KENO_MAX_NUMBER;
  }, [lens]);

  const selectedMeta = useMemo(() => {
    const parity = selectedNum % 2 === 0 ? 'Pair' : 'Impair';
    const range = selectedNum <= 28 ? 'Petit (1–28)' : 'Grand (29–56)';
    const decade = DECADE_LABELS[getDecadeIndex(selectedNum)] ?? '—';
    const tags: string[] = [];
    if (isPrime(selectedNum)) tags.push('Premier');
    if (selectedNum % 3 === 0) tags.push('Multiple de 3');
    if (selectedNum % 5 === 0) tags.push('Multiple de 5');
    return {
      parity,
      range,
      decade,
      properties: tags.length > 0 ? tags.join(' · ') : 'Composé standard',
    };
  }, [selectedNum]);

  const handleSelectLens = (next: LensId) => {
    setLens(next);
    if (next === 'draw16') {
      const fresh = draw16Unique();
      setSampleDraw(fresh);
      setSelectedNum(fresh[0]);
      setDrawPulseKey((k) => k + 1);
    }
  };

  const handleSendSample = () => {
    const pool =
      lens === 'draw16'
        ? sampleDraw.slice(0, 7)
        : lens === 'primes'
          ? ALL_NUMBERS.filter((n) => isPrime(n)).slice(0, 7)
          : lens === 'mult3'
            ? ALL_NUMBERS.filter((n) => n % 3 === 0).slice(0, 7)
            : [selectedNum, 12, 19, 27, 34, 43, 51]
                .filter((v, i, arr) => arr.indexOf(v) === i)
                .slice(0, 7);
    const completed = [...pool];
    for (const candidate of [4, 11, 22, 31, 40, 48, 55]) {
      if (completed.length >= 7) break;
      if (!completed.includes(candidate)) completed.push(candidate);
    }
    sendGridToAnalyzer(completed.slice(0, 7).sort((a, b) => a - b));
  };

  return (
    <section
      aria-labelledby="constellation-title"
      className="glass-panel rounded-[26px] p-6 sm:p-8 lg:p-10 space-y-6 overflow-hidden"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-[#4AE3DD]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Empreinte optique · Les 56 numéros sous la loupe</span>
          </div>
          <h2
            id="constellation-title"
            className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] text-balance"
          >
            Explorez instantanément la géométrie du Keno
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">
            Changez de lentille mathématique pour révéler les familles numériques ou simuler un
            tirage aléatoire complet de 16 boules sur la matrice intégrale.
          </p>
        </div>

        <div
          role="group"
          aria-label="Lentilles mathématiques de la matrice 56"
          className="flex flex-wrap gap-1.5 p-1 rounded-2xl studio-tray self-start lg:self-auto"
        >
          {LENS_BUTTONS.map((btn) => {
            const active = lens === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSelectLens(btn.id)}
                aria-pressed={active}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-teal-900 shadow-sm dark:bg-[#36D6D0] dark:text-[#042426]'
                    : 'text-slate-600 hover:text-slate-950 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optical 56-Number Matrix */}
      <div className="studio-tray rounded-2xl p-3.5 sm:p-5">
        <div
          key={`${lens}-${drawPulseKey}`}
          className="grid grid-cols-7 sm:grid-cols-8 lg:grid-cols-14 gap-2"
        >
          {ALL_NUMBERS.map((num) => {
            const isSelected = selectedNum === num;
            const primeHit = lens === 'primes' && isPrime(num);
            const mult3Hit = lens === 'mult3' && num % 3 === 0;
            const drawHit = lens === 'draw16' && sampleDrawSet.has(num);
            const decadeHit = lens === 'decades';
            const lit = lens === 'all' || primeHit || mult3Hit || drawHit || decadeHit;

            let toneClasses =
              'bg-white/75 dark:bg-[#162235]/65 border-slate-300/75 dark:border-white/[0.1] text-slate-800 dark:text-[#F4F7FA]';

            if (decadeHit) {
              toneClasses = DECADE_SWATCHES[getDecadeIndex(num)] ?? toneClasses;
            } else if (primeHit || drawHit) {
              toneClasses =
                'animate-ball-pop bg-[radial-gradient(circle_at_30%_24%,#fff6de_0%,#fde68a_42%,#d97706_125%)] dark:bg-[radial-gradient(circle_at_30%_24%,#fff6de_0%,#e6ca8e_44%,#a8843d_118%)] border-amber-500/75 dark:border-[#f0d8a3]/80 text-amber-950 dark:text-[#1f1606] shadow-[0_8px_18px_-6px_rgba(217,119,6,0.45)] dark:shadow-[0_8px_20px_-6px_rgba(216,189,131,0.48)]';
            } else if (mult3Hit) {
              toneClasses =
                'animate-ball-pop bg-[radial-gradient(circle_at_30%_24%,#f0fdfa_0%,#99f6e4_40%,#0f766e_125%)] dark:bg-[radial-gradient(circle_at_30%_24%,#e6fffe_0%,#36d6d0_38%,#0d3d46_118%)] border-teal-600/70 dark:border-[#5eeae4]/75 text-teal-950 dark:text-[#042426] shadow-[0_8px_18px_-6px_rgba(13,148,136,0.45)] dark:shadow-[0_8px_20px_-6px_rgba(54,214,208,0.48)]';
            } else if (!lit) {
              toneClasses =
                'bg-slate-200/35 dark:bg-white/[0.025] border-slate-200/60 dark:border-white/[0.05] text-slate-400 dark:text-[#9AA8B8]/35 opacity-55';
            }

            return (
              <button
                key={num}
                type="button"
                onClick={() => setSelectedNum(num)}
                onMouseEnter={() => setSelectedNum(num)}
                aria-label={`Inspecter le numéro ${num}`}
                className={`relative h-10 sm:h-11 rounded-xl border font-mono text-xs sm:text-sm font-bold tabular-nums transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36D6D0] ${toneClasses} ${
                  isSelected
                    ? 'ring-2 ring-teal-600 dark:ring-[#4AE3DD] ring-offset-1 ring-offset-transparent z-10'
                    : ''
                }`}
              >
                {String(num).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Mathematical DNA Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-700 dark:text-[#9AA8B8]">
          <span className="font-mono text-base font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums">
            N° {String(selectedNum).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{selectedMeta.parity}</span>
          <span aria-hidden="true">·</span>
          <span>{selectedMeta.range}</span>
          <span aria-hidden="true">·</span>
          <span>Dizaine {selectedMeta.decade}</span>
          <span aria-hidden="true">·</span>
          <span className="text-amber-700 dark:text-[#E4C98F] font-medium">
            {selectedMeta.properties}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-teal-700 dark:text-[#4AE3DD]">
            {activeCount}/56 actifs ({formatNumberFr((activeCount / KENO_MAX_NUMBER) * 100, 1)} %)
          </span>
        </div>

        <button
          type="button"
          onMouseEnter={() => prefetchRoute('/analyseur')}
          onClick={handleSendSample}
          className="self-start md:self-auto inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-teal-700 hover:text-teal-600 dark:text-[#4AE3DD] dark:hover:text-[#89F3EE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Tester un extrait de 7 n° dans l&apos;analyseur</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
