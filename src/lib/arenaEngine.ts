import {
  KENO_DRAW_SIZE,
  KENO_MAX_NUMBER,
  KENO_MULTIPLIERS,
  analyzeGrid,
  getMatchProbabilities,
} from '@/src/lib/kenoMath';
import type { KenoDraw } from '@/src/types/keno';

export type ArenaStrategyKey = 'player' | 'random' | 'balanced';

export interface ArenaStepPoint {
  step: number; // 1..totalDraws
  dateLabel: string;
  drawn: number[];
  multiplier: number;
  playerHits: number;
  randomHits: number;
  balancedHits: number;
  playerCumulHits: number;
  randomCumulHits: number;
  balancedCumulHits: number;
  expectedCumulHits: number;
  playerCumulHighHits: number; // >= highThreshold
  randomCumulHighHits: number;
  balancedCumulHighHits: number;
}

export interface ArenaRecordMoment {
  step: number;
  dateLabel: string;
  strategy: ArenaStrategyKey;
  hits: number;
  gridSize: number;
  multiplier: number;
  oddsOneIn: number | null;
  drawn: number[];
}

export interface ArenaStrategySummary {
  key: ArenaStrategyKey;
  label: string;
  totalHits: number;
  avgHits: number;
  bestMatch: number;
  bestStep: number;
  bestDateLabel: string;
  highHitsCount: number; // >= highThreshold
  maxDryStreak: number; // longest streak with < highThreshold
  counts: number[]; // hits distribution 0..k
}

export interface ArenaSimulationResult {
  mode: 'simulated' | 'csv';
  totalDraws: number;
  gridSize: number;
  highThreshold: number;
  stake: number;
  useMultiplier: boolean;
  totalBudget: number;
  expectedTotalHits: number;
  expectedAvgHits: number;
  playerGrid: number[];
  balancedGrid: number[];
  steps: ArenaStepPoint[];
  summaries: Record<ArenaStrategyKey, ArenaStrategySummary>;
  topMoments: ArenaRecordMoment[];
  winner: ArenaStrategyKey | 'tie';
}

export interface ArenaLifetimeStats {
  totalRuns: number;
  totalDrawsSimulated: number;
  bestMatchRatio: number; // hits / gridSize
  bestMatchHits: number;
  bestMatchSize: number;
  bestOddsOneIn: number;
  playerWins: number;
  randomWins: number;
  balancedWins: number;
  unlockedBadges: string[];
}

const STORAGE_KEY = 'keno_optimizer_arena_stats_v1';

export const EMPTY_ARENA_STATS: ArenaLifetimeStats = {
  totalRuns: 0,
  totalDrawsSimulated: 0,
  bestMatchRatio: 0,
  bestMatchHits: 0,
  bestMatchSize: 0,
  bestOddsOneIn: 0,
  playerWins: 0,
  randomWins: 0,
  balancedWins: 0,
  unlockedBadges: [],
};

export interface ArenaBadgeDef {
  id: string;
  label: string;
  condition: string;
}

export const ARENA_BADGES: ArenaBadgeDef[] = [
  {
    id: 'first_duel',
    label: 'Premier duel',
    condition: 'Terminer une simulation complète dans le Laboratoire',
  },
  {
    id: 'thousand_draws',
    label: 'Grand échantillon',
    condition: 'Simuler 1 000 tirages cumulés ou plus',
  },
  {
    id: 'rare_hit',
    label: 'Rencontre rare',
    condition: 'Observer une cote supérieure ou égale à 1 sur 200',
  },
  {
    id: 'perfect_eye',
    label: 'Série mémorable',
    condition: 'Atteindre au moins 75 % de bons numéros sur une grille',
  },
  {
    id: 'scientist',
    label: 'Esprit statistique',
    condition: 'Lancer 5 duels ou tester son historique CSV',
  },
];

export function loadArenaLifetimeStats(): ArenaLifetimeStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_ARENA_STATS;
    return { ...EMPTY_ARENA_STATS, ...(JSON.parse(raw) as Partial<ArenaLifetimeStats>) };
  } catch {
    return EMPTY_ARENA_STATS;
  }
}

export function recordArenaRun(
  prev: ArenaLifetimeStats,
  result: ArenaSimulationResult,
): ArenaLifetimeStats {
  const player = result.summaries.player;
  const probRow = getMatchProbabilities(result.gridSize).find(
    (r) => r.matches === player.bestMatch,
  );
  const odds = probRow?.oddsOneIn ?? 0;
  const ratio = result.gridSize > 0 ? player.bestMatch / result.gridSize : 0;

  const isBetterRatio =
    ratio > prev.bestMatchRatio ||
    (ratio === prev.bestMatchRatio && player.bestMatch > prev.bestMatchHits);

  const totalRuns = prev.totalRuns + 1;
  const totalDrawsSimulated = prev.totalDrawsSimulated + result.totalDraws;
  const bestOddsOneIn = Math.max(prev.bestOddsOneIn, odds);

  const unlocked = new Set(prev.unlockedBadges);
  unlocked.add('first_duel');
  if (totalDrawsSimulated >= 1000) unlocked.add('thousand_draws');
  if (bestOddsOneIn >= 200) unlocked.add('rare_hit');
  if (ratio >= 0.75 || prev.bestMatchRatio >= 0.75) unlocked.add('perfect_eye');
  if (totalRuns >= 5 || result.mode === 'csv') unlocked.add('scientist');

  const next: ArenaLifetimeStats = {
    totalRuns,
    totalDrawsSimulated,
    bestMatchRatio: isBetterRatio ? ratio : prev.bestMatchRatio,
    bestMatchHits: isBetterRatio ? player.bestMatch : prev.bestMatchHits,
    bestMatchSize: isBetterRatio ? result.gridSize : prev.bestMatchSize,
    bestOddsOneIn,
    playerWins: prev.playerWins + (result.winner === 'player' ? 1 : 0),
    randomWins: prev.randomWins + (result.winner === 'random' ? 1 : 0),
    balancedWins: prev.balancedWins + (result.winner === 'balanced' ? 1 : 0),
    unlockedBadges: [...unlocked],
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }

  return next;
}

function drawUniqueNumbers(count: number): number[] {
  const deck = new Uint8Array(KENO_MAX_NUMBER);
  for (let i = 0; i < KENO_MAX_NUMBER; i++) deck[i] = i + 1;
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (KENO_MAX_NUMBER - i));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return Array.from(deck.slice(0, count)).sort((a, b) => a - b);
}

export function generateBalancedReferenceGrid(size: number, avoidKey?: string): number[] {
  let best = drawUniqueNumbers(size);
  let bestScore = Number.POSITIVE_INFINITY;
  const half = size / 2;

  for (let attempt = 0; attempt < 48; attempt++) {
    const candidate = attempt === 0 ? best : drawUniqueNumbers(size);
    if (avoidKey && candidate.join('-') === avoidKey) continue;
    const info = analyzeGrid(candidate);
    const activeDecades = info.decades.filter((d) => d.count > 0).length;
    const score =
      Math.abs(info.evenCount - half) +
      Math.abs(info.lowCount - half) +
      info.consecutivePairs * 1.5 +
      Math.max(0, Math.min(5, size) - activeDecades) * 2;
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
      if (score <= 0.5) break;
    }
  }

  return best;
}

export const ARENA_MAX_POOL = 40;

export function getHighHitThreshold(gridSize: number): number {
  if (gridSize <= 5) return 3;
  if (gridSize <= 7) return 4;
  if (gridSize <= 10) return 5;
  return Math.min(
    KENO_DRAW_SIZE,
    Math.max(6, Math.ceil((gridSize * KENO_DRAW_SIZE) / KENO_MAX_NUMBER) + 2),
  );
}

export function runArenaSimulation(options: {
  playerGrid: number[];
  drawsCount: number;
  stake: number;
  useMultiplier: boolean;
  csvDraws?: KenoDraw[] | null;
}): ArenaSimulationResult {
  const playerGrid = [...new Set(options.playerGrid)]
    .filter((n) => n >= 1 && n <= KENO_MAX_NUMBER)
    .sort((a, b) => a - b);
  const k = playerGrid.length;
  const useCsv = Boolean(options.csvDraws && options.csvDraws.length > 0);
  const orderedCsv = useCsv
    ? [...options.csvDraws!].sort((a, b) => a.date.localeCompare(b.date))
    : [];
  const totalDraws = useCsv ? orderedCsv.length : options.drawsCount;
  const highThreshold = getHighHitThreshold(k);
  const balancedGrid = generateBalancedReferenceGrid(k, playerGrid.join('-'));

  const playerMask = new Uint8Array(KENO_MAX_NUMBER + 1);
  for (const n of playerGrid) playerMask[n] = 1;

  const balancedMask = new Uint8Array(KENO_MAX_NUMBER + 1);
  for (const n of balancedGrid) balancedMask[n] = 1;

  const probMap = new Map<number, number | null>(
    getMatchProbabilities(k).map((row) => [row.matches, row.oddsOneIn]),
  );

  const deck = new Uint8Array(KENO_MAX_NUMBER);
  const pickDeck = new Uint8Array(KENO_MAX_NUMBER);
  for (let i = 0; i < KENO_MAX_NUMBER; i++) {
    deck[i] = i + 1;
    pickDeck[i] = i + 1;
  }

  const initCounts = () => new Array<number>(k + 1).fill(0);
  const counts: Record<ArenaStrategyKey, number[]> = {
    player: initCounts(),
    random: initCounts(),
    balanced: initCounts(),
  };
  const cumulHits: Record<ArenaStrategyKey, number> = {
    player: 0,
    random: 0,
    balanced: 0,
  };
  const cumulHighHits: Record<ArenaStrategyKey, number> = {
    player: 0,
    random: 0,
    balanced: 0,
  };
  const bestMatch: Record<ArenaStrategyKey, number> = {
    player: -1,
    random: -1,
    balanced: -1,
  };
  const bestStep: Record<ArenaStrategyKey, number> = {
    player: 1,
    random: 1,
    balanced: 1,
  };
  const bestDateLabel: Record<ArenaStrategyKey, string> = {
    player: '',
    random: '',
    balanced: '',
  };
  const currentDry: Record<ArenaStrategyKey, number> = {
    player: 0,
    random: 0,
    balanced: 0,
  };
  const maxDry: Record<ArenaStrategyKey, number> = {
    player: 0,
    random: 0,
    balanced: 0,
  };

  const expectedAvgHits = (k * KENO_DRAW_SIZE) / KENO_MAX_NUMBER;
  const steps: ArenaStepPoint[] = [];
  const topMoments: ArenaRecordMoment[] = [];
  const drawnMask = new Uint8Array(KENO_MAX_NUMBER + 1);

  const recordMoment = (
    step: number,
    dateLabel: string,
    strategy: ArenaStrategyKey,
    hits: number,
    multiplier: number,
    drawn: number[],
  ) => {
    if (hits < highThreshold) return;
    if (
      topMoments.length < 8 ||
      hits > topMoments[topMoments.length - 1].hits ||
      (hits === topMoments[topMoments.length - 1].hits &&
        multiplier > topMoments[topMoments.length - 1].multiplier)
    ) {
      topMoments.push({
        step,
        dateLabel,
        strategy,
        hits,
        gridSize: k,
        multiplier,
        oddsOneIn: probMap.get(hits) ?? null,
        drawn,
      });
      topMoments.sort((a, b) => b.hits - a.hits || b.multiplier - a.multiplier || a.step - b.step);
      if (topMoments.length > 8) topMoments.length = 8;
    }
  };

  for (let i = 0; i < totalDraws; i++) {
    const stepNum = i + 1;
    let drawn: number[];
    let multiplier: number;
    let dateLabel: string;

    if (useCsv) {
      const csvDraw = orderedCsv[i];
      drawn = csvDraw.numbers;
      multiplier = csvDraw.multiplier || 1;
      dateLabel = csvDraw.date;
    } else {
      // Partial Fisher-Yates draw
      for (let d = 0; d < KENO_DRAW_SIZE; d++) {
        const j = d + Math.floor(Math.random() * (KENO_MAX_NUMBER - d));
        const tmp = deck[d];
        deck[d] = deck[j];
        deck[j] = tmp;
      }
      drawn = Array.from(deck.slice(0, KENO_DRAW_SIZE)).sort((a, b) => a - b);
      multiplier = KENO_MULTIPLIERS[Math.floor(Math.random() * KENO_MULTIPLIERS.length)];
      dateLabel = `Tirage #${stepNum}`;
    }

    drawnMask.fill(0);
    let pHits = 0;
    let bHits = 0;
    for (let d = 0; d < drawn.length; d++) {
      const n = drawn[d];
      drawnMask[n] = 1;
      if (playerMask[n] === 1) pHits++;
      if (balancedMask[n] === 1) bHits++;
    }

    // Fresh independent random Flash grid for this draw
    let rHits = 0;
    for (let p = 0; p < k; p++) {
      const j = p + Math.floor(Math.random() * (KENO_MAX_NUMBER - p));
      const picked = pickDeck[j];
      pickDeck[j] = pickDeck[p];
      pickDeck[p] = picked;
      if (drawnMask[picked] === 1) rHits++;
    }

    const keys: [ArenaStrategyKey, number][] = [
      ['player', pHits],
      ['random', rHits],
      ['balanced', bHits],
    ];

    for (const [key, hits] of keys) {
      counts[key][hits]++;
      cumulHits[key] += hits;
      if (hits >= highThreshold) {
        cumulHighHits[key]++;
        currentDry[key] = 0;
      } else {
        currentDry[key]++;
        if (currentDry[key] > maxDry[key]) maxDry[key] = currentDry[key];
      }
      if (hits > bestMatch[key]) {
        bestMatch[key] = hits;
        bestStep[key] = stepNum;
        bestDateLabel[key] = dateLabel;
      }
      recordMoment(stepNum, dateLabel, key, hits, multiplier, drawn);
    }

    steps.push({
      step: stepNum,
      dateLabel,
      drawn,
      multiplier,
      playerHits: pHits,
      randomHits: rHits,
      balancedHits: bHits,
      playerCumulHits: cumulHits.player,
      randomCumulHits: cumulHits.random,
      balancedCumulHits: cumulHits.balanced,
      expectedCumulHits: expectedAvgHits * stepNum,
      playerCumulHighHits: cumulHighHits.player,
      randomCumulHighHits: cumulHighHits.random,
      balancedCumulHighHits: cumulHighHits.balanced,
    });
  }

  const summaries: Record<ArenaStrategyKey, ArenaStrategySummary> = {
    player: {
      key: 'player',
      label: 'Votre grille',
      totalHits: cumulHits.player,
      avgHits: totalDraws > 0 ? cumulHits.player / totalDraws : 0,
      bestMatch: Math.max(0, bestMatch.player),
      bestStep: bestStep.player,
      bestDateLabel: bestDateLabel.player,
      highHitsCount: cumulHighHits.player,
      maxDryStreak: maxDry.player,
      counts: counts.player,
    },
    random: {
      key: 'random',
      label: 'Flash aléatoire',
      totalHits: cumulHits.random,
      avgHits: totalDraws > 0 ? cumulHits.random / totalDraws : 0,
      bestMatch: Math.max(0, bestMatch.random),
      bestStep: bestStep.random,
      bestDateLabel: bestDateLabel.random,
      highHitsCount: cumulHighHits.random,
      maxDryStreak: maxDry.random,
      counts: counts.random,
    },
    balanced: {
      key: 'balanced',
      label: 'Grille équilibrée',
      totalHits: cumulHits.balanced,
      avgHits: totalDraws > 0 ? cumulHits.balanced / totalDraws : 0,
      bestMatch: Math.max(0, bestMatch.balanced),
      bestStep: bestStep.balanced,
      bestDateLabel: bestDateLabel.balanced,
      highHitsCount: cumulHighHits.balanced,
      maxDryStreak: maxDry.balanced,
      counts: counts.balanced,
    },
  };

  const scores = [
    { key: 'player' as ArenaStrategyKey, score: summaries.player.totalHits },
    { key: 'random' as ArenaStrategyKey, score: summaries.random.totalHits },
    { key: 'balanced' as ArenaStrategyKey, score: summaries.balanced.totalHits },
  ].sort((a, b) => b.score - a.score);

  const winner: ArenaStrategyKey | 'tie' =
    scores[0].score === scores[1].score ? 'tie' : scores[0].key;

  const totalBudget = totalDraws * options.stake * (options.useMultiplier ? 2 : 1);

  return {
    mode: useCsv ? 'csv' : 'simulated',
    totalDraws,
    gridSize: k,
    highThreshold,
    stake: options.stake,
    useMultiplier: options.useMultiplier,
    totalBudget,
    expectedTotalHits: expectedAvgHits * totalDraws,
    expectedAvgHits,
    playerGrid,
    balancedGrid,
    steps,
    summaries,
    topMoments,
    winner,
  };
}
