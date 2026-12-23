import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  Download,
  FastForward,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SearchCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { KenoBall, NumberBoard } from '@/src/components/KenoBall';
import { useKeno } from '@/src/context/KenoContext';
import {
  ARENA_BADGES,
  ARENA_MAX_POOL,
  type ArenaLifetimeStats,
  type ArenaSimulationResult,
  type ArenaStrategyKey,
  generateBalancedReferenceGrid,
  loadArenaLifetimeStats,
  recordArenaRun,
  runArenaSimulation,
} from '@/src/lib/arenaEngine';
import { downloadArenaCardImage } from '@/src/lib/arenaImage';
import { playFinishChord, playMatchChime } from '@/src/lib/kenoAudio';
import {
  KENO_DRAW_SIZE,
  KENO_MAX_GRID,
  KENO_MIN_GRID,
  KENO_STAKES,
  formatNumberFr,
  getMatchProbabilities,
  optimizeGridBalance,
} from '@/src/lib/kenoMath';
import { ARENA_FAQS } from '@/src/lib/seoConfig';

const HORIZONS: { count: number; label: string; sub: string }[] = [
  { count: 30, label: '1 mois', sub: '30 tirages' },
  { count: 90, label: '3 mois', sub: '90 tirages' },
  { count: 365, label: '1 an', sub: '365 tirages' },
  { count: 1825, label: '5 ans', sub: '1 825 tirages' },
  { count: 3650, label: '10 ans', sub: '3 650 tirages' },
];

type SpeedMode = 1 | 5 | 0; // 0 = instant

const STRATEGY_META: Record<
  ArenaStrategyKey,
  {
    label: string;
    lightColor: string;
    darkColor: string;
    swatchClass: string;
    labelClass: string;
    borderWinnerClass: string;
  }
> = {
  player: {
    label: 'Votre grille',
    lightColor: '#0D9488',
    darkColor: '#36D6D0',
    swatchClass: 'bg-teal-600 dark:bg-[#36D6D0]',
    labelClass: 'text-teal-700 dark:text-[#36D6D0]',
    borderWinnerClass: 'border-teal-500/60 dark:border-[#36D6D0]/65',
  },
  random: {
    label: 'Flash aléatoire',
    lightColor: '#B45309',
    darkColor: '#D8BD83',
    swatchClass: 'bg-amber-700 dark:bg-[#D8BD83]',
    labelClass: 'text-amber-700 dark:text-[#D8BD83]',
    borderWinnerClass: 'border-amber-500/60 dark:border-[#D8BD83]/65',
  },
  balanced: {
    label: 'Grille équilibrée',
    lightColor: '#64748B',
    darkColor: '#94A3B8',
    swatchClass: 'bg-slate-500 dark:bg-slate-400',
    labelClass: 'text-slate-700 dark:text-slate-300',
    borderWinnerClass: 'border-slate-500/60 dark:border-slate-400/65',
  },
};

interface RaceChartProps {
  result: ArenaSimulationResult;
  visibleCount: number;
  isDark: boolean;
}

const ArenaRaceChart: React.FC<RaceChartProps> = ({ result, visibleCount, isDark }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const width = 820;
  const height = 284;
  const padL = 52;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const clampedCount = Math.max(1, Math.min(visibleCount, result.steps.length));
  const totalSlots = Math.max(1, result.steps.length - 1);

  const chartData = useMemo(() => {
    const slice = result.steps.slice(0, clampedCount);
    const maxAbsRaw = slice.reduce((acc, s) => {
      const p = Math.abs(s.playerCumulHits - s.expectedCumulHits);
      const r = Math.abs(s.randomCumulHits - s.expectedCumulHits);
      const b = Math.abs(s.balancedCumulHits - s.expectedCumulHits);
      return Math.max(acc, p, r, b);
    }, 3);
    const yBound = Math.ceil(maxAbsRaw * 1.18);

    const xOf = (idx: number) => padL + (idx / totalSlots) * plotW;
    const yOf = (val: number) => padT + plotH / 2 - (val / yBound) * (plotH / 2);

    const stride = Math.max(1, Math.floor(slice.length / 260));
    const buildPath = (picker: (s: (typeof slice)[number]) => number) => {
      let d = '';
      for (let i = 0; i < slice.length; i++) {
        if (i !== 0 && i !== slice.length - 1 && i % stride !== 0) continue;
        const x = xOf(i).toFixed(1);
        const y = yOf(picker(slice[i])).toFixed(1);
        d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      }
      return d;
    };

    const lastIdx = slice.length - 1;
    const lastStep = slice[lastIdx];

    return {
      yBound,
      xOf,
      yOf,
      playerPath: buildPath((s) => s.playerCumulHits - s.expectedCumulHits),
      randomPath: buildPath((s) => s.randomCumulHits - s.expectedCumulHits),
      balancedPath: buildPath((s) => s.balancedCumulHits - s.expectedCumulHits),
      lastPoint: {
        x: xOf(lastIdx),
        pY: yOf(lastStep.playerCumulHits - lastStep.expectedCumulHits),
        rY: yOf(lastStep.randomCumulHits - lastStep.expectedCumulHits),
        bY: yOf(lastStep.balancedCumulHits - lastStep.expectedCumulHits),
      },
    };
  }, [result.steps, clampedCount, totalSlots, plotW, plotH]);

  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
    const idx = Math.round(ratio * totalSlots);
    setHoverIdx(Math.min(idx, clampedCount - 1));
  };

  const hovered = hoverIdx !== null && hoverIdx < clampedCount ? result.steps[hoverIdx] : null;
  const zeroY = chartData.yOf(0);
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)';
  const zeroStroke = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.32)';
  const axisText = isDark ? '#9AA8B8' : '#475569';

  const colorP = isDark ? STRATEGY_META.player.darkColor : STRATEGY_META.player.lightColor;
  const colorR = isDark ? STRATEGY_META.random.darkColor : STRATEGY_META.random.lightColor;
  const colorB = isDark ? STRATEGY_META.balanced.darkColor : STRATEGY_META.balanced.lightColor;

  const formatSigned = (val: number) =>
    `${val >= 0 ? '+' : ''}${formatNumberFr(val, Math.abs(val) < 10 ? 1 : 0)}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {(['player', 'random', 'balanced'] as ArenaStrategyKey[]).map((key) => (
            <span
              key={key}
              className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-[#F4F7FA]/90"
            >
              <span className={`w-4 h-0.5 rounded-full ${STRATEGY_META[key].swatchClass}`} />
              <span>{STRATEGY_META[key].label}</span>
            </span>
          ))}
        </div>
        <span className="text-slate-500 dark:text-[#9AA8B8] font-mono tabular-nums">
          Écart cumulé à l&apos;espérance ({formatNumberFr(result.expectedAvgHits, 2)} bons/tirage)
        </span>
      </div>

      <div className="relative studio-tray rounded-[18px] p-2.5 sm:p-3.5 overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block cursor-crosshair select-none"
          role="img"
          aria-label="Courbe comparative de l'écart cumulé à l'espérance théorique entre les trois stratégies"
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {isDark && (
            <defs>
              <filter id="arena-player-glow" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="2.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
          )}
          {/* Horizontal gridlines */}
          {[-chartData.yBound, -chartData.yBound / 2, chartData.yBound / 2, chartData.yBound].map(
            (tick) => {
              const y = chartData.yOf(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={width - padR}
                    y1={y}
                    y2={y}
                    stroke={gridStroke}
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill={axisText}
                    className="font-mono tabular-nums"
                  >
                    {tick > 0 ? `+${Math.round(tick)}` : Math.round(tick)}
                  </text>
                </g>
              );
            },
          )}

          {/* Zero equilibrium baseline */}
          <line
            x1={padL}
            x2={width - padR}
            y1={zeroY}
            y2={zeroY}
            stroke={zeroStroke}
            strokeWidth="1.25"
            strokeDasharray="6 5"
          />
          <text
            x={padL - 8}
            y={zeroY + 4}
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill={axisText}
            className="font-mono"
          >
            0
          </text>

          {/* X-axis endpoints */}
          <text x={padL} y={height - 10} fontSize="11" fill={axisText} className="font-mono">
            #1
          </text>
          <text
            x={padL + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            fontSize="11"
            fill={axisText}
            className="font-mono"
          >
            #{Math.max(1, Math.round(result.steps.length / 2))}
          </text>
          <text
            x={width - padR}
            y={height - 10}
            textAnchor="end"
            fontSize="11"
            fill={axisText}
            className="font-mono"
          >
            #{result.steps.length.toLocaleString('fr-FR')}
          </text>

          {/* Strategy Lines */}
          <path
            d={chartData.balancedPath}
            fill="none"
            stroke={colorB}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d={chartData.randomPath}
            fill="none"
            stroke={colorR}
            strokeWidth="2.3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={chartData.playerPath}
            fill="none"
            stroke={colorP}
            strokeWidth="2.9"
            strokeLinejoin="round"
            strokeLinecap="round"
            filter={isDark ? 'url(#arena-player-glow)' : undefined}
          />

          {/* Live leading markers */}
          <circle cx={chartData.lastPoint.x} cy={chartData.lastPoint.bY} r="4" fill={colorB} />
          <circle cx={chartData.lastPoint.x} cy={chartData.lastPoint.rY} r="4.5" fill={colorR} />
          <circle
            cx={chartData.lastPoint.x}
            cy={chartData.lastPoint.pY}
            r="11"
            fill={isDark ? 'rgba(54,214,208,0.22)' : 'rgba(13,148,136,0.16)'}
          />
          <circle
            cx={chartData.lastPoint.x}
            cy={chartData.lastPoint.pY}
            r="5.5"
            fill={colorP}
            stroke={isDark ? '#080B12' : '#FFFFFF'}
            strokeWidth="1.75"
          />

          {/* Hover crosshair */}
          {hovered && hoverIdx !== null && (
            <line
              x1={chartData.xOf(hoverIdx)}
              x2={chartData.xOf(hoverIdx)}
              y1={padT}
              y2={padT + plotH}
              stroke={zeroStroke}
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}
        </svg>

        {hovered && (
          <div className="mt-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#101827]/95 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-xs">
            <span className="font-semibold text-slate-900 dark:text-[#F4F7FA] font-mono">
              {hovered.dateLabel} (×{hovered.multiplier})
            </span>
            <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
              <span className="text-teal-700 dark:text-[#36D6D0]">
                Vous : {formatSigned(hovered.playerCumulHits - hovered.expectedCumulHits)}
              </span>
              <span className="text-amber-700 dark:text-[#D8BD83]">
                Flash : {formatSigned(hovered.randomCumulHits - hovered.expectedCumulHits)}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                Équil. : {formatSigned(hovered.balancedCumulHits - hovered.expectedCumulHits)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ArenePage: React.FC = () => {
  const {
    analyzerGrid,
    savedGrids,
    historyDraws,
    theme,
    soundEnabled,
    setSoundEnabled,
    saveGrid,
    isGridSaved,
    sendGridToAnalyzer,
    setReducerPool,
    navigate,
    setVaultOpen,
  } = useKeno();

  const [playerGrid, setPlayerGrid] = useState<number[]>(() =>
    analyzerGrid.length >= KENO_MIN_GRID && analyzerGrid.length <= KENO_MAX_GRID
      ? [...analyzerGrid].sort((a, b) => a - b)
      : generateBalancedReferenceGrid(7),
  );
  const [boardOpen, setBoardOpen] = useState(false);
  const [sourceMode, setSourceMode] = useState<'simulated' | 'csv'>('simulated');
  const [horizon, setHorizon] = useState<number>(365);
  const [stake, setStake] = useState<number>(2);
  const [useMultiplier, setUseMultiplier] = useState<boolean>(false);
  const [speed, setSpeed] = useState<SpeedMode>(5);

  const [result, setResult] = useState<ArenaSimulationResult | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [lifetimeStats, setLifetimeStats] = useState<ArenaLifetimeStats>(() =>
    loadArenaLifetimeStats(),
  );
  const [newRunId, setNewRunId] = useState<number>(0);
  const recordedRunRef = useRef<number>(-1);
  const lastSoundStepRef = useRef<number>(-1);

  const activeMode: 'simulated' | 'csv' =
    sourceMode === 'csv' && historyDraws.length > 0 ? 'csv' : 'simulated';

  const isExpandedPool = playerGrid.length > KENO_MAX_GRID;
  const canStart = playerGrid.length >= KENO_MIN_GRID && playerGrid.length <= ARENA_MAX_POOL;

  const probLookup = useMemo(() => {
    const map = new Map<number, number | null>();
    if (playerGrid.length >= KENO_MIN_GRID) {
      getMatchProbabilities(playerGrid.length).forEach((row) => map.set(row.matches, row.oddsOneIn));
    }
    return map;
  }, [playerGrid.length]);

  const startDuel = useCallback(
    (gridOverride?: number[]) => {
      const targetGrid = gridOverride ?? playerGrid;
      if (targetGrid.length < KENO_MIN_GRID || targetGrid.length > ARENA_MAX_POOL) return;

      const sim = runArenaSimulation({
        playerGrid: targetGrid,
        drawsCount: horizon,
        stake,
        useMultiplier,
        csvDraws: activeMode === 'csv' ? historyDraws : null,
      });

      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const runId = Date.now();
      setNewRunId(runId);
      lastSoundStepRef.current = -1;
      setResult(sim);

      if (reduceMotion || speed === 0) {
        setVisibleCount(sim.steps.length);
        setIsPlaying(false);
      } else {
        setVisibleCount(1);
        setIsPlaying(true);
      }
    },
    [playerGrid, horizon, stake, useMultiplier, activeMode, historyDraws, speed],
  );

  // Playback ticker
  useEffect(() => {
    if (!result || !isPlaying) return;
    if (visibleCount >= result.steps.length) {
      setIsPlaying(false);
      return;
    }

    const total = result.steps.length;
    const baseChunk =
      total <= 60 ? 1 : total <= 200 ? 2 : total <= 600 ? 4 : total <= 2000 ? 18 : 36;
    const chunk = speed === 1 ? Math.max(1, Math.floor(baseChunk / 2)) : baseChunk * 2;
    const delayMs = speed === 1 ? 70 : 32;

    const timer = window.setTimeout(() => {
      const nextCount = Math.min(total, visibleCount + chunk);
      const stepSlice = result.steps.slice(visibleCount, nextCount);
      if (soundEnabled && stepSlice.some((s) => s.playerHits >= result.highThreshold)) {
        if (nextCount - lastSoundStepRef.current >= Math.max(6, chunk)) {
          lastSoundStepRef.current = nextCount;
          playMatchChime();
        }
      }
      setVisibleCount(nextCount);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [result, isPlaying, visibleCount, speed, soundEnabled]);

  // Record finished run once into localStorage lifetime stats
  useEffect(() => {
    if (!result || visibleCount < result.steps.length || newRunId === 0) return;
    if (recordedRunRef.current === newRunId) return;
    recordedRunRef.current = newRunId;

    setLifetimeStats((prev) => recordArenaRun(prev, result));
    if (soundEnabled) {
      playFinishChord();
    }
  }, [result, visibleCount, newRunId, soundEnabled]);

  const toggleGridNumber = useCallback((num: number) => {
    setPlayerGrid((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      if (prev.length >= ARENA_MAX_POOL) return prev;
      return [...prev, num].sort((a, b) => a - b);
    });
  }, []);

  const handleLoadAnalyzer = () => {
    if (analyzerGrid.length >= KENO_MIN_GRID && analyzerGrid.length <= KENO_MAX_GRID) {
      setPlayerGrid([...analyzerGrid].sort((a, b) => a - b));
    }
  };

  const handleFlashGrid = () => {
    const size =
      playerGrid.length >= KENO_MIN_GRID && playerGrid.length <= ARENA_MAX_POOL
        ? playerGrid.length
        : 7;
    setPlayerGrid(generateBalancedReferenceGrid(size));
  };

  const handleQuickPoolSize = (size: number) => {
    const clamped = Math.max(KENO_MIN_GRID, Math.min(ARENA_MAX_POOL, size));
    setPlayerGrid(generateBalancedReferenceGrid(clamped));
  };

  const handleBalanceGrid = () => {
    if (playerGrid.length < KENO_MIN_GRID) return;
    if (playerGrid.length > KENO_MAX_GRID) {
      setPlayerGrid(generateBalancedReferenceGrid(playerGrid.length));
      return;
    }
    setPlayerGrid(optimizeGridBalance(playerGrid));
  };

  const handleSendToReducer = () => {
    if (playerGrid.length < KENO_MIN_GRID) return;
    setReducerPool([...playerGrid].sort((a, b) => a - b));
    navigate('/reducteur');
  };

  const handleTogglePlay = () => {
    if (!result) {
      startDuel();
      return;
    }
    if (visibleCount >= result.steps.length) {
      setVisibleCount(1);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleInstantFinish = () => {
    if (!result) return;
    setVisibleCount(result.steps.length);
    setIsPlaying(false);
  };

  const isComplete = Boolean(result && visibleCount >= result.steps.length);
  const currentStep = result
    ? result.steps[Math.max(0, Math.min(visibleCount - 1, result.steps.length - 1))]
    : null;

  const liveSummaries = useMemo(() => {
    if (!result || !currentStep) return null;
    if (isComplete) return result.summaries;

    const slice = result.steps.slice(0, Math.max(1, visibleCount));
    const build = (
      key: ArenaStrategyKey,
      hitsGetter: (s: (typeof slice)[number]) => number,
      cumulGetter: (s: (typeof slice)[number]) => number,
      highGetter: (s: (typeof slice)[number]) => number,
    ) => {
      let best = 0;
      let bestDate = slice[0].dateLabel;
      let dry = 0;
      let maxDry = 0;
      for (const s of slice) {
        const h = hitsGetter(s);
        if (h > best) {
          best = h;
          bestDate = s.dateLabel;
        }
        if (h >= result.highThreshold) {
          dry = 0;
        } else {
          dry++;
          if (dry > maxDry) maxDry = dry;
        }
      }
      return {
        key,
        label: STRATEGY_META[key].label,
        totalHits: cumulGetter(currentStep),
        avgHits: cumulGetter(currentStep) / slice.length,
        bestMatch: best,
        bestDateLabel: bestDate,
        highHitsCount: highGetter(currentStep),
        maxDryStreak: maxDry,
      };
    };

    return {
      player: build(
        'player',
        (s) => s.playerHits,
        (s) => s.playerCumulHits,
        (s) => s.playerCumulHighHits,
      ),
      random: build(
        'random',
        (s) => s.randomHits,
        (s) => s.randomCumulHits,
        (s) => s.randomCumulHighHits,
      ),
      balanced: build(
        'balanced',
        (s) => s.balancedHits,
        (s) => s.balancedCumulHits,
        (s) => s.balancedCumulHighHits,
      ),
    };
  }, [result, currentStep, visibleCount, isComplete]);

  const liveLeader = useMemo<ArenaStrategyKey | 'tie'>(() => {
    if (!liveSummaries) return 'tie';
    const arr = (['player', 'random', 'balanced'] as ArenaStrategyKey[])
      .map((k) => ({ key: k, total: liveSummaries[k].totalHits }))
      .sort((a, b) => b.total - a.total);
    return arr[0].total === arr[1].total ? 'tie' : arr[0].key;
  }, [liveSummaries]);

  const playerSet = useMemo(() => new Set(playerGrid), [playerGrid]);
  const savedAlready = isGridSaved(playerGrid);
  const progressPct = result ? Math.round((visibleCount / result.steps.length) * 100) : 0;

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs sm:text-sm font-medium text-teal-700 dark:text-[#36D6D0]">
            Simulation comparative en direct · 3 stratégies face aux mêmes tirages
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-[#F4F7FA]">
            Laboratoire de Duel Keno
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
            Mesurez concrètement la variance entre <strong className="text-slate-900 dark:text-[#F4F7FA]">votre grille</strong>, un{' '}
            <strong className="text-slate-900 dark:text-[#F4F7FA]">flash aléatoire</strong> et une{' '}
            <strong className="text-slate-900 dark:text-[#F4F7FA]">grille équilibrée</strong> sur 1 mois à 10 ans de tirages simulés ou sur votre historique CSV réel.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            aria-label={soundEnabled ? 'Couper les effets sonores' : 'Activer les effets sonores'}
            className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-teal-700 dark:text-[#36D6D0]" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500 dark:text-[#9AA8B8]" />
            )}
            <span>{soundEnabled ? 'Son actif' : 'Son coupé'}</span>
          </button>
          <button
            type="button"
            onClick={() => setVaultOpen(true)}
            className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-4 h-4 text-amber-700 dark:text-[#D8BD83]" />
            <span>Carnet ({savedGrids.length})</span>
          </button>
        </div>
      </header>

      {/* Two-Zone Sandbox: Control Deck + Live Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Control Deck */}
        <section className="lg:col-span-4 glass-panel rounded-[24px] p-5 sm:p-6 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                {isExpandedPool
                  ? `Combinaison élargie (${playerGrid.length}/${ARENA_MAX_POOL})`
                  : `Votre grille (${playerGrid.length} numéros)`}
              </h2>
              <button
                type="button"
                onClick={() => setBoardOpen((o) => !o)}
                className="text-xs font-semibold text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] cursor-pointer whitespace-nowrap"
              >
                {boardOpen ? 'Masquer 1–56' : 'Modifier 1–56'}
              </button>
            </div>

            {playerGrid.length <= KENO_MAX_GRID ? (
              <div className="flex flex-wrap gap-2">
                {playerGrid.map((n) => (
                  <KenoBall key={n} number={n} variant="teal" size="sm" />
                ))}
                {playerGrid.length === 0 && (
                  <p className="text-xs text-slate-500 dark:text-[#9AA8B8]">
                    Sélectionnez entre 4 et {ARENA_MAX_POOL} numéros.
                  </p>
                )}
              </div>
            ) : (
              <div className="studio-tray rounded-2xl p-2.5 space-y-2">
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto overscroll-contain">
                  {playerGrid.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => toggleGridNumber(n)}
                      title={`Retirer le numéro ${n}`}
                      className="min-w-[28px] h-7 px-1 rounded-lg border font-mono text-[11px] font-bold tabular-nums bg-teal-500/15 dark:bg-[#36D6D0]/18 border-teal-600/45 dark:border-[#36D6D0]/45 text-teal-900 dark:text-[#7CF0EB] hover:bg-rose-500/15 hover:border-rose-500/50 hover:text-rose-700 dark:hover:text-rose-200 transition-colors cursor-pointer"
                    >
                      {String(n).padStart(2, '0')}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-[#9AA8B8] leading-snug">
                  Mode duel élargi ({playerGrid.length} n° face à 16 boules tirées). Envoyez ensuite cet ensemble au{' '}
                  <button
                    type="button"
                    onClick={handleSendToReducer}
                    className="font-semibold text-teal-700 dark:text-[#36D6D0] underline underline-offset-2 cursor-pointer"
                  >
                    Réducteur
                  </button>{' '}
                  pour générer vos grilles de 4 à 10 numéros.
                </p>
              </div>
            )}

            {playerGrid.length > 0 && playerGrid.length < KENO_MIN_GRID && (
              <p className="text-xs text-rose-700 dark:text-rose-300">
                Ajoutez encore {KENO_MIN_GRID - playerGrid.length} numéro(s) pour lancer un duel.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleFlashGrid}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" />
                <span>Flash</span>
              </button>
              <button
                type="button"
                onClick={handleBalanceGrid}
                disabled={!canStart}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-[#D8BD83]" />
                <span>Équilibrer</span>
              </button>
              <button
                type="button"
                onClick={handleLoadAnalyzer}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600 dark:text-[#9AA8B8]" />
                <span>Analyseur</span>
              </button>
              <button
                type="button"
                onClick={handleSendToReducer}
                disabled={!canStart}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                  isExpandedPool
                    ? 'bg-teal-500/18 dark:bg-[#36D6D0]/18 border-teal-600/55 dark:border-[#36D6D0]/55 text-teal-900 dark:text-[#4AE3DD]'
                    : 'glass-btn-secondary text-slate-700 dark:text-[#F4F7FA]/85'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-teal-700 dark:text-[#36D6D0]" />
                <span>Réduire</span>
              </button>
            </div>

            {savedGrids.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="arena-saved-select"
                  className="block text-xs font-medium text-slate-600 dark:text-[#9AA8B8]"
                >
                  Charger depuis le Carnet
                </label>
                <select
                  id="arena-saved-select"
                  defaultValue=""
                  onChange={(e) => {
                    const found = savedGrids.find((g) => g.id === e.target.value);
                    if (found) setPlayerGrid([...found.numbers].sort((a, b) => a - b));
                  }}
                  className="w-full glass-input rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-[#F4F7FA]"
                >
                  <option value="" disabled>
                    Choisir une grille enregistrée…
                  </option>
                  {savedGrids.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label} ({g.numbers.length} num.)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {boardOpen && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap gap-1">
                    {[10, 15, 20, 30, 40].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => handleQuickPoolSize(sz)}
                        className={`px-2 py-1 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                          playerGrid.length === sz
                            ? 'bg-teal-500/18 dark:bg-[#36D6D0]/20 border-teal-600/55 dark:border-[#36D6D0]/55 text-teal-900 dark:text-[#4AE3DD]'
                            : 'border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] text-slate-600 dark:text-[#9AA8B8] hover:border-teal-500/45'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlayerGrid([])}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-[#9AA8B8] dark:hover:text-white underline underline-offset-2 cursor-pointer"
                  >
                    Vider
                  </button>
                </div>
                <div className="studio-tray rounded-[16px] p-2">
                  <NumberBoard
                    selected={playerGrid}
                    onToggle={toggleGridNumber}
                    maxSelectable={ARENA_MAX_POOL}
                    compact
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
                  Sélection libre de {KENO_MIN_GRID} à {ARENA_MAX_POOL} numéros ({playerGrid.length}/{ARENA_MAX_POOL}).
                </p>
              </div>
            )}
          </div>

          <hr className="border-slate-200/80 dark:border-white/[0.08]" />

          {/* Source Mode */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-[#F4F7FA]">
              Source des tirages
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSourceMode('simulated')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  activeMode === 'simulated'
                    ? 'bg-teal-500/15 dark:bg-[#36D6D0]/15 border-teal-600/50 dark:border-[#36D6D0]/55 text-teal-900 dark:text-[#36D6D0]'
                    : 'glass-btn-secondary text-slate-700 dark:text-[#9AA8B8]'
                }`}
              >
                Tirages simulés
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('csv')}
                disabled={historyDraws.length === 0}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  historyDraws.length === 0
                    ? 'opacity-50 cursor-not-allowed border-slate-200 dark:border-white/10 text-slate-500 dark:text-[#9AA8B8]'
                    : activeMode === 'csv'
                      ? 'bg-amber-500/15 dark:bg-[#D8BD83]/18 border-amber-500/60 dark:border-[#D8BD83]/60 text-amber-900 dark:text-[#D8BD83] cursor-pointer'
                      : 'glass-btn-secondary text-slate-700 dark:text-[#9AA8B8] cursor-pointer'
                }`}
              >
                CSV ({historyDraws.length})
              </button>
            </div>
            {historyDraws.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-[#9AA8B8]">
                Importez vos tirages FDJ dans{' '}
                <button
                  type="button"
                  onClick={() => navigate('/statistiques')}
                  className="text-teal-700 dark:text-[#36D6D0] underline underline-offset-2 cursor-pointer"
                >
                  Statistiques
                </button>{' '}
                pour dueler sur l&apos;historique réel.
              </p>
            )}
          </div>

          {/* Horizon Selector */}
          {activeMode === 'simulated' && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-[#F4F7FA]">
                Horizon du duel
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
                {HORIZONS.map((h) => {
                  const selected = horizon === h.count;
                  return (
                    <button
                      key={h.count}
                      type="button"
                      onClick={() => setHorizon(h.count)}
                      className={`px-2.5 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                        selected
                          ? 'bg-teal-500/15 dark:bg-[#36D6D0]/15 border-teal-600/50 dark:border-[#36D6D0]/55 text-teal-900 dark:text-[#36D6D0]'
                          : 'border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] text-slate-700 dark:text-[#9AA8B8] hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <span className="block text-xs font-bold">{h.label}</span>
                      <span className="block text-[11px] opacity-80 font-mono tabular-nums">
                        {h.count.toLocaleString('fr-FR')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stake & Multiplier */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-[#F4F7FA]">
              Mise unitaire (budget théorique)
            </p>
            <div className="flex flex-wrap gap-2">
              {KENO_STAKES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStake(s)}
                  className={`px-3 py-1.5 rounded-xl border font-mono text-xs font-semibold cursor-pointer transition-colors ${
                    stake === s
                      ? 'bg-amber-500/15 dark:bg-[#D8BD83]/18 border-amber-500/60 dark:border-[#D8BD83]/60 text-amber-900 dark:text-[#D8BD83]'
                      : 'border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] text-slate-700 dark:text-[#9AA8B8]'
                  }`}
                >
                  {s} €
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-[#9AA8B8] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={useMultiplier}
                onChange={(e) => setUseMultiplier(e.target.checked)}
                className="rounded border-slate-300 dark:border-white/20 text-teal-600 focus:ring-teal-500"
              />
              <span>Option Multiplicateur (×2 mise : {stake * 2} € / tirage)</span>
            </label>
          </div>

          {/* Speed */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-[#F4F7FA]">
              Vitesse d&apos;animation
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { v: 1 as SpeedMode, label: '×1' },
                  { v: 5 as SpeedMode, label: '×5' },
                  { v: 0 as SpeedMode, label: 'Instantané' },
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSpeed(item.v)}
                  className={`px-2 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    speed === item.v
                      ? 'bg-teal-500/15 dark:bg-[#36D6D0]/15 border-teal-600/50 dark:border-[#36D6D0]/55 text-teal-900 dark:text-[#36D6D0]'
                      : 'border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] text-slate-700 dark:text-[#9AA8B8]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Launch & Playback Actions */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={!canStart}
              onClick={() => startDuel()}
              className="w-full glass-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Swords className="w-4 h-4" />
              <span>{result ? 'Relancer un nouveau duel' : 'Lancer le duel'}</span>
            </button>

            {result && (
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="glass-btn-secondary inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pause' : isComplete ? 'Revoir' : 'Suite'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleInstantFinish}
                  disabled={isComplete}
                  className="glass-btn-secondary inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-45"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>Fin</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisibleCount(1);
                    setIsPlaying(true);
                  }}
                  className="glass-btn-secondary inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Début</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Live Animated Stage */}
        <section className="lg:col-span-8 space-y-6">
          {!result ? (
            <div className="prism-frame">
              <div className="glass-panel rounded-[25.5px] p-8 sm:p-12 text-center space-y-5">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-teal-500/20 to-amber-500/10 dark:from-[#36D6D0]/22 dark:to-[#D8BD83]/10 border border-teal-600/30 dark:border-[#36D6D0]/40 shadow-[0_12px_28px_-10px_rgba(13,148,136,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] flex items-center justify-center text-teal-700 dark:text-[#4AE3DD]">
                  <Swords className="w-7 h-7" />
                </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
                  Prêt à affronter le hasard sur {horizon.toLocaleString('fr-FR')} tirages ?
                </h2>
                <p className="text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
                  Votre grille affronte en temps réel un Flash aléatoire renouvelé à chaque tirage et
                  une grille équilibrée de référence. Observez les séries, records, cotes exactes et
                  l&apos;écart cumulé à l&apos;espérance mathématique.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={() => startDuel()}
                  className="glass-btn-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-4 h-4" />
                  <span>Démarrer le duel maintenant</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSpeed(0);
                    startDuel();
                  }}
                  disabled={!canStart}
                  className="glass-btn-secondary inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  <FastForward className="w-4 h-4" />
                  <span>Résultat instantané</span>
                </button>
              </div>
              </div>
            </div>
          ) : (
            <>
              {/* Live Chart Card */}
              <div className="glass-panel rounded-[24px] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <h2 className="text-lg font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
                      Course cumulée face à l&apos;espérance
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                      {result.mode === 'csv'
                        ? `Historique CSV réel · ${result.totalDraws.toLocaleString('fr-FR')} tirages`
                        : `Simulation aléatoire · ${result.totalDraws.toLocaleString('fr-FR')} tirages`}{' '}
                      · Seuil marquant : <span className="font-mono font-semibold">{result.highThreshold}+</span> bons
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="text-sm font-bold text-slate-900 dark:text-[#F4F7FA]">
                      {visibleCount.toLocaleString('fr-FR')} / {result.totalDraws.toLocaleString('fr-FR')}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-[#9AA8B8]">
                      {isComplete ? 'Duel terminé' : `${progressPct} %`}
                    </p>
                  </div>
                </div>

                {/* Slim Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-600 via-teal-400 to-amber-400 dark:from-[#27C8C2] dark:via-[#5EEAE4] dark:to-[#E4C98F] shadow-[0_0_12px_rgba(54,214,208,0.55)] transition-all duration-100 motion-reduce:transition-none"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <ArenaRaceChart result={result} visibleCount={visibleCount} isDark={theme === 'dark'} />

                {/* Latest Draw Strip */}
                {currentStep && (
                  <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900 dark:text-[#F4F7FA]">
                        {currentStep.dateLabel} · 16 boules tirées
                      </span>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        <span className="text-amber-700 dark:text-[#D8BD83] font-semibold">
                          Multiplicateur ×{currentStep.multiplier}
                        </span>
                        <span className="text-teal-700 dark:text-[#36D6D0] font-semibold">
                          Vous : {currentStep.playerHits}/{Math.min(result.gridSize, KENO_DRAW_SIZE)}
                        </span>
                      </div>
                    </div>
                    <div className="studio-tray rounded-2xl p-2.5 sm:p-3 flex flex-wrap gap-1.5">
                      {currentStep.drawn.map((num) => (
                        <KenoBall
                          key={num}
                          number={num}
                          variant={playerSet.has(num) ? 'teal' : 'neutral'}
                          size="sm"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 3 Strategy Live Score Cards */}
              {liveSummaries && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(['player', 'random', 'balanced'] as ArenaStrategyKey[]).map((key) => {
                    const summary = liveSummaries[key];
                    const meta = STRATEGY_META[key];
                    const isLeader = liveLeader === key;
                    const odds = probLookup.get(summary.bestMatch);
                    return (
                      <article
                        key={key}
                        className={`glass-surface rounded-[20px] p-5 space-y-3 border transition-all ${
                          key === 'player'
                            ? 'kpi-accent-teal'
                            : key === 'random'
                              ? 'kpi-accent-gold'
                              : 'kpi-accent-neutral'
                        } ${
                          isLeader
                            ? `${meta.borderWinnerClass} shadow-[0_14px_30px_-16px_rgba(13,148,136,0.3)] dark:shadow-[0_14px_34px_-16px_rgba(54,214,208,0.3)]`
                            : 'border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className={`text-sm font-display font-bold ${meta.labelClass}`}>
                            {meta.label}
                          </h3>
                          {isLeader && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-900 dark:text-[#F4F7FA]">
                              <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-[#D8BD83]" />
                              {isComplete ? 'Vainqueur' : 'En tête'}
                            </span>
                          )}
                          {liveLeader === 'tie' && (
                            <span className="text-[11px] font-medium text-slate-500 dark:text-[#9AA8B8]">
                              Ex æquo
                            </span>
                          )}
                        </div>

                        <p className="text-2xl font-mono font-bold tabular-nums text-slate-900 dark:text-[#F4F7FA]">
                          {summary.totalHits.toLocaleString('fr-FR')}{' '}
                          <span className="text-xs font-sans font-medium text-slate-500 dark:text-[#9AA8B8]">
                            bons
                          </span>
                        </p>

                        <dl className="space-y-1.5 text-xs font-mono tabular-nums text-slate-600 dark:text-[#9AA8B8]">
                          <div className="flex justify-between">
                            <dt className="font-sans">Moyenne</dt>
                            <dd className="text-slate-900 dark:text-[#F4F7FA]">
                              {formatNumberFr(summary.avgHits, 2)} / tirage
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="font-sans">Record</dt>
                            <dd className="text-slate-900 dark:text-[#F4F7FA]">
                              {summary.bestMatch}/{Math.min(result.gridSize, KENO_DRAW_SIZE)}
                              {odds ? ` (1/${formatNumberFr(odds, 0)})` : ''}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="font-sans">Séries {result.highThreshold}+ bons</dt>
                            <dd className="text-slate-900 dark:text-[#F4F7FA]">
                              {summary.highHitsCount.toLocaleString('fr-FR')}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="font-sans">Plus longue attente</dt>
                            <dd className="text-slate-900 dark:text-[#F4F7FA]">
                              {summary.maxDryStreak.toLocaleString('fr-FR')} tir.
                            </dd>
                          </div>
                        </dl>

                        {key === 'balanced' && (
                          <p className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] text-[11px] font-mono text-slate-500 dark:text-[#9AA8B8] max-h-16 overflow-y-auto leading-relaxed">
                            {result.balancedGrid.map((n) => String(n).padStart(2, '0')).join(' · ')}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Result Actions & Share Card */}
              <div className="glass-surface rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                  Espérance identique pour les 3 grilles :{' '}
                  <strong className="font-mono text-slate-900 dark:text-[#F4F7FA]">
                    {formatNumberFr(result.expectedTotalHits, 1)}
                  </strong>{' '}
                  bons · Budget théorique :{' '}
                  <strong className="font-mono text-amber-700 dark:text-[#D8BD83]">
                    {result.totalBudget.toLocaleString('fr-FR')} €
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => downloadArenaCardImage(result)}
                    className="glass-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Carte PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSendToReducer}
                    className="glass-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border-teal-600/40 dark:border-[#36D6D0]/45 text-teal-900 dark:text-[#4AE3DD]"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Envoyer au Réducteur ({playerGrid.length} n°)</span>
                  </button>
                  {!isExpandedPool && (
                    <>
                      <button
                        type="button"
                        onClick={() => saveGrid(playerGrid, 'arene', `Duel ${playerGrid.length} num.`)}
                        disabled={savedAlready}
                        className="glass-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {savedAlready ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-[#36D6D0]" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                        <span>{savedAlready ? 'Dans le Carnet' : 'Sauvegarder'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => sendGridToAnalyzer(playerGrid)}
                        className="glass-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        <SearchCheck className="w-3.5 h-3.5" />
                        <span>Analyseur</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Bottom Insights Grid: Top Moments + Lifetime Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 glass-surface rounded-[22px] p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
              Grands moments observés
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
              Les scores les plus rares relevés durant ce duel, classés avec leur cote hypergéométrique exacte.
            </p>
          </div>

          {!result || result.topMoments.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-[#9AA8B8] py-4">
              {result
                ? `Aucun tirage n’a atteint ${result.highThreshold} bons numéros sur cet échantillon.`
                : 'Lancez un duel pour afficher les meilleurs tirages observés.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-[#9AA8B8]">
                    <th className="py-2 pr-3 font-medium">Tirage</th>
                    <th className="py-2 pr-3 font-medium">Stratégie</th>
                    <th className="py-2 pr-3 font-medium">Score</th>
                    <th className="py-2 pr-3 font-medium">Cote exacte</th>
                    <th className="py-2 font-medium text-right">Mult.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] font-mono tabular-nums">
                  {result.topMoments.map((m, idx) => (
                    <tr
                      key={`${m.strategy}-${m.step}-${idx}`}
                      className="hover:bg-teal-500/[0.04] dark:hover:bg-white/[0.035] transition-colors"
                    >
                      <td className="py-2.5 pr-3 text-slate-700 dark:text-[#F4F7FA]/90">
                        {m.dateLabel}
                      </td>
                      <td className={`py-2.5 pr-3 font-sans font-semibold ${STRATEGY_META[m.strategy].labelClass}`}>
                        {STRATEGY_META[m.strategy].label}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-[#F4F7FA]">
                        {m.hits}/{Math.min(m.gridSize, KENO_DRAW_SIZE)}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-[#9AA8B8]">
                        {m.oddsOneIn ? `1 sur ${formatNumberFr(m.oddsOneIn, 0)}` : '—'}
                      </td>
                      <td className="py-2.5 text-right text-amber-700 dark:text-[#D8BD83] font-semibold">
                        ×{m.multiplier}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-600 dark:text-[#9AA8B8] leading-relaxed">
            <strong className="text-slate-900 dark:text-[#F4F7FA]">Rappel mathématique :</strong>{' '}
            toute grille de k numéros possède exactement la même espérance de bons numéros à chaque tirage indépendant. Un écart positif observé sur 30, 365 ou 3 650 tirages reflète la variance aléatoire et ne constitue jamais un avantage prédictif.
          </p>
        </section>

        {/* Lifetime Stats & Mathematical Badges */}
        <section className="lg:col-span-5 glass-surface rounded-[22px] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
                Votre palmarès local
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#9AA8B8]">
                Sauvegardé uniquement dans votre navigateur
              </p>
            </div>
            <Award className="w-5 h-5 text-amber-700 dark:text-[#D8BD83] shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="studio-tray rounded-xl p-3">
              <p className="text-[11px] font-sans text-slate-500 dark:text-[#9AA8B8]">Duels terminés</p>
              <p className="text-lg font-bold text-slate-900 dark:text-[#F4F7FA]">
                {lifetimeStats.totalRuns.toLocaleString('fr-FR')}
              </p>
            </div>
            <div className="studio-tray rounded-xl p-3">
              <p className="text-[11px] font-sans text-slate-500 dark:text-[#9AA8B8]">Tirages simulés</p>
              <p className="text-lg font-bold text-slate-900 dark:text-[#F4F7FA]">
                {lifetimeStats.totalDrawsSimulated.toLocaleString('fr-FR')}
              </p>
            </div>
            <div className="studio-tray rounded-xl p-3">
              <p className="text-[11px] font-sans text-slate-500 dark:text-[#9AA8B8]">Meilleur score</p>
              <p className="text-lg font-bold text-teal-700 dark:text-[#36D6D0]">
                {lifetimeStats.bestMatchSize > 0
                  ? `${lifetimeStats.bestMatchHits}/${lifetimeStats.bestMatchSize}`
                  : '—'}
              </p>
            </div>
            <div className="studio-tray rounded-xl p-3">
              <p className="text-[11px] font-sans text-slate-500 dark:text-[#9AA8B8]">Cote la plus rare</p>
              <p className="text-lg font-bold text-amber-700 dark:text-[#D8BD83]">
                {lifetimeStats.bestOddsOneIn > 0
                  ? `1/${formatNumberFr(lifetimeStats.bestOddsOneIn, 0)}`
                  : '—'}
              </p>
            </div>
          </div>

          <p className="text-xs font-mono text-slate-600 dark:text-[#9AA8B8]">
            Victoires cumulées — Vous :{' '}
            <strong className="text-teal-700 dark:text-[#36D6D0]">{lifetimeStats.playerWins}</strong>{' '}
            · Flash :{' '}
            <strong className="text-amber-700 dark:text-[#D8BD83]">{lifetimeStats.randomWins}</strong>{' '}
            · Équilibrée :{' '}
            <strong className="text-slate-800 dark:text-slate-200">{lifetimeStats.balancedWins}</strong>
          </p>

          <ul className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
            {ARENA_BADGES.map((badge) => {
              const unlocked = lifetimeStats.unlockedBadges.includes(badge.id);
              return (
                <li
                  key={badge.id}
                  className={`flex items-start gap-3 text-xs ${
                    unlocked ? 'text-slate-900 dark:text-[#F4F7FA]' : 'text-slate-500 dark:text-[#9AA8B8]/70'
                  }`}
                >
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-[#36D6D0] shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                  )}
                  <div>
                    <p className="font-semibold">{badge.label}</p>
                    <p className="text-[11px] opacity-85">{badge.condition}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Internal Links */}
      <nav aria-label="Outils associés" className="glass-surface rounded-[20px] p-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="text-xs font-medium text-slate-600 dark:text-[#9AA8B8]">
          Explorer aussi :
        </span>
        <a
          href="/reducteur"
          onClick={(e) => {
            e.preventDefault();
            navigate('/reducteur');
          }}
          className="font-medium text-teal-700 hover:text-teal-600 dark:text-[#36D6D0] dark:hover:text-[#6EE7E2] underline underline-offset-4"
        >
          Réducteur de grilles
        </a>
        <a
          href="/generateur"
          onClick={(e) => {
            e.preventDefault();
            navigate('/generateur');
          }}
          className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
        >
          Générateur de grilles
        </a>
        <a
          href="/analyseur"
          onClick={(e) => {
            e.preventDefault();
            navigate('/analyseur');
          }}
          className="font-medium text-amber-700 hover:text-amber-600 dark:text-[#D8BD83] dark:hover:text-[#E9D3A3] underline underline-offset-4"
        >
          Analyseur de grille
        </a>
        <a
          href="/statistiques"
          onClick={(e) => {
            e.preventDefault();
            navigate('/statistiques');
          }}
          className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
        >
          Statistiques CSV
        </a>
        <a
          href="/probabilites"
          onClick={(e) => {
            e.preventDefault();
            navigate('/probabilites');
          }}
          className="font-medium text-slate-700 hover:text-slate-900 dark:text-[#F4F7FA]/85 dark:hover:text-white underline underline-offset-4"
        >
          Probabilités Keno
        </a>
      </nav>

      {/* SEO FAQ */}
      <section className="space-y-5">
        <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-[#F4F7FA]">
          Questions fréquentes sur le Laboratoire de Duel
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ARENA_FAQS.map((item) => (
            <article key={item.q} className="glass-surface rounded-[20px] p-6 space-y-2">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-[#F4F7FA]">
                {item.q}
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#9AA8B8] leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <AdSlot placement="tool" />
    </div>
  );
};
