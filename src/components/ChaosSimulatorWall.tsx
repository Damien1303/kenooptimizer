import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Flame, Pause, Play, RotateCcw } from 'lucide-react';
import { prefetchRoute } from '@/src/App';
import { useKeno } from '@/src/context/KenoContext';
import { playBallPop, playFinishChord } from '@/src/lib/kenoAudio';
import { KENO_DRAW_SIZE, KENO_MAX_NUMBER, formatNumberFr } from '@/src/lib/kenoMath';

const TOTAL_TARGET = 1000;
const EXPECTED_PROB = KENO_DRAW_SIZE / KENO_MAX_NUMBER; // 16 / 56 = 0.285714...
const ALL_NUMBERS = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1);

type SpeedKey = 'normal' | 'fast' | 'turbo';
const SPEED_BATCH: Record<SpeedKey, number> = {
  normal: 4,
  fast: 14,
  turbo: 40,
};

function drawOne16(): number[] {
  const pool = ALL_NUMBERS.slice();
  for (let i = 0; i < KENO_DRAW_SIZE; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, KENO_DRAW_SIZE);
}

function heatToneClass(z: number, isDark: boolean): string {
  // z = relative deviation from expected count (clamped visually)
  if (z >= 1.6) {
    return isDark
      ? 'bg-gradient-to-br from-[#F4D996] via-[#D8BD83] to-[#9F7A33] border-[#F6E3B0] text-[#1A1205] shadow-[0_0_20px_-4px_rgba(216,189,131,0.75)]'
      : 'bg-gradient-to-br from-amber-200 via-amber-400 to-amber-500 border-amber-600 text-amber-950 shadow-[0_6px_16px_-6px_rgba(217,119,6,0.55)]';
  }
  if (z >= 0.75) {
    return isDark
      ? 'bg-[#36D6D0]/38 border-[#5EEAE4]/70 text-[#EEFFFE] shadow-[0_0_16px_-6px_rgba(54,214,208,0.6)]'
      : 'bg-teal-300/65 border-teal-600/55 text-teal-950';
  }
  if (z >= 0.15) {
    return isDark
      ? 'bg-[#36D6D0]/18 border-[#36D6D0]/35 text-[#C8FFFC]'
      : 'bg-teal-100/80 border-teal-400/50 text-teal-950';
  }
  if (z <= -1.4) {
    return isDark
      ? 'bg-[#0B1220]/90 border-white/[0.06] text-[#9AA8B8]/55'
      : 'bg-slate-200/75 border-slate-300/70 text-slate-500';
  }
  if (z <= -0.6) {
    return isDark
      ? 'bg-[#111B2D]/85 border-white/[0.09] text-[#9AA8B8]'
      : 'bg-slate-100/90 border-slate-300/80 text-slate-600';
  }
  return isDark
    ? 'bg-[#16243A]/75 border-white/[0.12] text-[#F4F7FA]'
    : 'bg-white/85 border-slate-300/80 text-slate-800';
}

interface SimSnapshot {
  draws: number;
  counts: number[];
  lastDraw: number[];
  maxSpreadPct: number;
  spreadHistory: number[];
}

function createEmptySnapshot(): SimSnapshot {
  return {
    draws: 0,
    counts: new Array(KENO_MAX_NUMBER + 1).fill(0),
    lastDraw: [],
    maxSpreadPct: 0,
    spreadHistory: [],
  };
}

export const ChaosSimulatorWall: React.FC = () => {
  const { theme, soundEnabled, sendGridToAnalyzer } = useKeno();
  const [speed, setSpeed] = useState<SpeedKey>('fast');
  const [running, setRunning] = useState<boolean>(false);
  const [snap, setSnap] = useState<SimSnapshot>(() => {
    // Seed immediately with 120 realistic simulated draws so viewport looks alive on first glance
    const counts = new Array(KENO_MAX_NUMBER + 1).fill(0);
    const spreadHistory: number[] = [];
    let lastDraw: number[] = [];
    for (let d = 1; d <= 120; d++) {
      lastDraw = drawOne16();
      for (const n of lastDraw) counts[n] += 1;
      if (d % 10 === 0) {
        let maxDiff = 0;
        for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
          const diff = Math.abs(counts[n] / d - EXPECTED_PROB) * 100;
          if (diff > maxDiff) maxDiff = diff;
        }
        spreadHistory.push(maxDiff);
      }
    }
    let maxSpreadPct = 0;
    for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
      const diff = Math.abs(counts[n] / 120 - EXPECTED_PROB) * 100;
      if (diff > maxSpreadPct) maxSpreadPct = diff;
    }
    return { draws: 120, counts, lastDraw, maxSpreadPct, spreadHistory };
  });

  const countsRef = useRef<number[]>(snap.counts.slice());
  const drawsRef = useRef<number>(snap.draws);
  const historyRef = useRef<number[]>(snap.spreadHistory.slice());
  const speedRef = useRef<SpeedKey>(speed);
  const soundRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (!running) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      let lastDraw: number[] = [];
      while (drawsRef.current < TOTAL_TARGET) {
        drawsRef.current += 1;
        lastDraw = drawOne16();
        for (const n of lastDraw) countsRef.current[n] += 1;
        if (drawsRef.current % 20 === 0) {
          let maxDiff = 0;
          for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
            const diff = Math.abs(countsRef.current[n] / drawsRef.current - EXPECTED_PROB) * 100;
            if (diff > maxDiff) maxDiff = diff;
          }
          historyRef.current.push(maxDiff);
        }
      }
      let finalMax = 0;
      for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
        const diff = Math.abs(countsRef.current[n] / drawsRef.current - EXPECTED_PROB) * 100;
        if (diff > finalMax) finalMax = diff;
      }
      setSnap({
        draws: drawsRef.current,
        counts: countsRef.current.slice(),
        lastDraw,
        maxSpreadPct: finalMax,
        spreadHistory: historyRef.current.slice(),
      });
      setRunning(false);
      return;
    }

    let rafId = 0;
    let tickCount = 0;

    const step = () => {
      if (drawsRef.current >= TOTAL_TARGET) {
        setRunning(false);
        if (soundRef.current) playFinishChord();
        return;
      }

      const batch = Math.min(SPEED_BATCH[speedRef.current], TOTAL_TARGET - drawsRef.current);
      let lastDraw: number[] = [];
      for (let b = 0; b < batch; b++) {
        drawsRef.current += 1;
        lastDraw = drawOne16();
        for (const n of lastDraw) countsRef.current[n] += 1;
        if (drawsRef.current % 15 === 0 || drawsRef.current === TOTAL_TARGET) {
          let maxDiff = 0;
          for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
            const diff = Math.abs(countsRef.current[n] / drawsRef.current - EXPECTED_PROB) * 100;
            if (diff > maxDiff) maxDiff = diff;
          }
          historyRef.current.push(maxDiff);
        }
      }

      let maxSpreadPct = 0;
      for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
        const diff = Math.abs(countsRef.current[n] / drawsRef.current - EXPECTED_PROB) * 100;
        if (diff > maxSpreadPct) maxSpreadPct = diff;
      }

      tickCount += 1;
      if (soundRef.current && tickCount % 4 === 0) {
        playBallPop((lastDraw[0] ?? 1) % 10);
      }

      setSnap({
        draws: drawsRef.current,
        counts: countsRef.current.slice(),
        lastDraw,
        maxSpreadPct,
        spreadHistory: historyRef.current.slice(),
      });

      if (drawsRef.current >= TOTAL_TARGET) {
        setRunning(false);
        if (soundRef.current) playFinishChord();
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [running]);

  const handleToggleRun = () => {
    if (drawsRef.current >= TOTAL_TARGET) {
      countsRef.current = new Array(KENO_MAX_NUMBER + 1).fill(0);
      drawsRef.current = 0;
      historyRef.current = [];
      setSnap(createEmptySnapshot());
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    setRunning(false);
    countsRef.current = new Array(KENO_MAX_NUMBER + 1).fill(0);
    drawsRef.current = 0;
    historyRef.current = [];
    setSnap(createEmptySnapshot());
  };

  const lastDrawSet = useMemo(() => new Set(snap.lastDraw), [snap.lastDraw]);
  const isDark = theme === 'dark';

  const stats = useMemo(() => {
    if (snap.draws === 0) {
      return { hotNum: null as number | null, hotPct: 0, coldNum: null as number | null, coldPct: 0, top7: [] as number[] };
    }
    const entries = ALL_NUMBERS.map((n) => ({ n, c: snap.counts[n] }));
    const sorted = [...entries].sort((a, b) => b.c - a.c || a.n - b.n);
    return {
      hotNum: sorted[0].n,
      hotPct: (sorted[0].c / snap.draws) * 100,
      coldNum: sorted[sorted.length - 1].n,
      coldPct: (sorted[sorted.length - 1].c / snap.draws) * 100,
      top7: sorted.slice(0, 7).map((e) => e.n).sort((a, b) => a - b),
    };
  }, [snap]);

  // Theoretical binomial standard deviation for z-score heat scaling
  const expectedCount = snap.draws * EXPECTED_PROB;
  const stdDev = Math.sqrt(Math.max(1, snap.draws * EXPECTED_PROB * (1 - EXPECTED_PROB)));

  const convergencePath = useMemo(() => {
    const pts = snap.spreadHistory;
    if (pts.length < 2) return '';
    const w = 220;
    const h = 44;
    const maxV = Math.max(10, ...pts);
    return pts
      .map((v, idx) => {
        const x = (idx / (pts.length - 1)) * w;
        const y = h - 4 - (v / maxV) * (h - 10);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [snap.spreadHistory]);

  const progressPct = Math.min(100, (snap.draws / TOTAL_TARGET) * 100);

  return (
    <section
      aria-labelledby="chaos-wall-title"
      className="glass-panel rounded-[26px] p-6 sm:p-8 lg:p-10 space-y-6 overflow-hidden"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-slate-200/80 dark:border-white/[0.08] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-[#E4C98F]">
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>Mur Thermique · 1 000 tirages en direct</span>
          </div>
          <h2
            id="chaos-wall-title"
            className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-[#F4F7FA] text-balance"
          >
            Regardez la loi des grands nombres opérer sous vos yeux
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#9AA8B8]">
            Simulez 1 000 tirages indépendants en temps réel sur les 56 numéros. Plus le compteur
            monte, plus chaque fréquence converge naturellement vers{' '}
            <span className="font-mono font-semibold text-slate-900 dark:text-[#F4F7FA]">
              28,57 % (16/56)
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Vitesse de simulation"
            className="inline-flex p-1 rounded-xl studio-tray text-xs font-semibold"
          >
            {([
              ['normal', 'Lent'],
              ['fast', 'Rapide'],
              ['turbo', 'Turbo'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSpeed(key)}
                aria-pressed={speed === key}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  speed === key
                    ? 'bg-white text-teal-900 shadow-sm dark:bg-[#36D6D0] dark:text-[#042426]'
                    : 'text-slate-600 hover:text-slate-950 dark:text-[#9AA8B8] dark:hover:text-[#F4F7FA]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleRun}
            className="glass-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            {running ? (
              <>
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{snap.draws >= TOTAL_TARGET ? 'Relancer 1 000' : 'Lancer la pluie'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Réinitialiser la simulation thermique"
            className="glass-btn-secondary inline-flex items-center justify-center w-10 h-10 rounded-xl cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Live Convergence Readout Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9AA8B8]">
            Tirages simulés
          </p>
          <p className="text-2xl font-mono font-bold text-slate-900 dark:text-[#F4F7FA] tabular-nums">
            {snap.draws}
            <span className="text-sm font-normal text-slate-500 dark:text-[#9AA8B8]">
              {' '}/ {TOTAL_TARGET}
            </span>
          </p>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-amber-400 dark:from-[#36D6D0] dark:to-[#E4C98F] transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-0.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9AA8B8]">
            Pic aléatoire actuel
          </p>
          <p className="text-xl font-mono font-bold text-amber-700 dark:text-[#E4C98F] tabular-nums">
            {stats.hotNum ? `N° ${String(stats.hotNum).padStart(2, '0')}` : '—'}
          </p>
          <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-[#9AA8B8]">
            {stats.hotNum ? `${formatNumberFr(stats.hotPct, 1)} %` : 'en attente'}
          </p>
        </div>

        <div className="space-y-0.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9AA8B8]">
            Creux aléatoire actuel
          </p>
          <p className="text-xl font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
            {stats.coldNum ? `N° ${String(stats.coldNum).padStart(2, '0')}` : '—'}
          </p>
          <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-[#9AA8B8]">
            {stats.coldNum ? `${formatNumberFr(stats.coldPct, 1)} %` : 'en attente'}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-medium text-slate-500 dark:text-[#9AA8B8]">
              Écart max vs 28,57 %
            </span>
            <span className="font-mono font-bold text-teal-700 dark:text-[#4AE3DD] tabular-nums">
              ±{formatNumberFr(snap.maxSpreadPct, 1)} pt
            </span>
          </div>
          <div className="studio-tray rounded-xl px-2 py-1 h-[44px] flex items-center">
            {convergencePath ? (
              <svg viewBox="0 0 220 44" className="w-full h-full overflow-visible" aria-hidden="true">
                <path
                  d={convergencePath}
                  fill="none"
                  stroke={isDark ? '#4AE3DD' : '#0D9488'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-[#9AA8B8] mx-auto">
                Courbe de convergence
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 56-Ball Live Thermal Heatmap Wall */}
      <div className="studio-tray rounded-2xl p-3 sm:p-5">
        <div className="grid grid-cols-7 sm:grid-cols-8 lg:grid-cols-14 gap-1.5 sm:gap-2">
          {ALL_NUMBERS.map((num) => {
            const count = snap.counts[num];
            const pct = snap.draws > 0 ? (count / snap.draws) * 100 : 0;
            const z = snap.draws > 0 ? (count - expectedCount) / stdDev : 0;
            const justDrawn = running && lastDrawSet.has(num);

            return (
              <div
                key={num}
                title={`N° ${num} : ${count} sorties sur ${snap.draws} (${formatNumberFr(pct, 1)} %)`}
                className={`relative rounded-xl border py-2 px-1 text-center transition-[background-color,border-color,transform] duration-150 ${heatToneClass(z, isDark)} ${
                  justDrawn ? 'scale-[1.06] ring-2 ring-white/80 dark:ring-[#36D6D0] z-10' : ''
                }`}
              >
                <span className="block font-mono text-xs sm:text-sm font-bold tabular-nums leading-none">
                  {String(num).padStart(2, '0')}
                </span>
                <span className="block font-mono text-[10px] opacity-80 tabular-nums mt-1 leading-none">
                  {snap.draws > 0 ? `${formatNumberFr(pct, 0)}%` : '0%'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Disclaimer + Direct Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-[#9AA8B8]">
        <p>
          Simulation 100 % aléatoire et pédagogique : les pics et creux changent à chaque essai et
          ne prédisent jamais les tirages réels.
        </p>

        {stats.top7.length === 7 && (
          <button
            type="button"
            onMouseEnter={() => prefetchRoute('/analyseur')}
            onClick={() => sendGridToAnalyzer(stats.top7)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:text-teal-600 dark:text-[#4AE3DD] dark:hover:text-[#89F3EE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Inspecter les 7 du pic dans l&apos;analyseur</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
};
