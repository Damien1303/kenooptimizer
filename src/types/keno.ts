export type PageSlug =
  | '/'
  | '/generateur'
  | '/filtres'
  | '/reducteur'
  | '/statistiques'
  | '/analyseur'
  | '/arene'
  | '/probabilites'
  | '/guide-keno'
  | '/a-propos'
  | '/contact'
  | '/mentions-legales'
  | '/jeu-responsable'
  | '/confidentialite';

export interface KenoDraw {
  id: string;
  date: string; // ISO YYYY-MM-DD
  numbers: number[]; // 16 sorted unique integers in 1..56
  multiplier: number; // 1, 2, 3, or 5
  drawLabel: string; // e.g. "Soir 20h"
}

export interface CsvImportError {
  line: number;
  raw: string;
  reason: string;
}

export interface CsvImportReport {
  totalLines: number;
  acceptedCount: number;
  rejectedCount: number;
  duplicateCount: number;
  errors: CsvImportError[];
}

export type StatsPeriod = '30' | '50' | '100' | '12m' | 'year' | 'all';

export interface NumberStat {
  num: number;
  count: number;
  percentage: number;
  rank: number;
  lastSeenDrawsAgo: number | null;
  lastSeenDate: string | null;
}

export interface PairStat {
  a: number;
  b: number;
  count: number;
  percentage: number;
}

export interface PeriodStats {
  totalDraws: number;
  numberStats: NumberStat[];
  decades: { label: string; count: number; percentage: number }[];
  evenTotal: number;
  oddTotal: number;
  avgSum: number;
  minSum: number;
  maxSum: number;
  avgConsecutivePairs: number;
  topPairs: PairStat[];
  timeline: {
    date: string;
    sum: number;
    evenCount: number;
    consecutivePairs: number;
  }[];
}

export interface DecadeBounds {
  d0: [number, number]; // 1-9
  d1: [number, number]; // 10-19
  d2: [number, number]; // 20-29
  d3: [number, number]; // 30-39
  d4: [number, number]; // 40-49
  d5: [number, number]; // 50-56
}

export interface FilterConfig {
  enabled: boolean;
  // Répartition numérique
  minSum: number | null;
  maxSum: number | null;
  minEven: number | null;
  maxEven: number | null;
  minLow: number | null; // 1..28
  maxLow: number | null;
  decadeLimits: DecadeBounds;
  maxSameUnit: number | null; // max numbers sharing same last digit 0..9
  minDistinctUnits: number | null;
  maxConsecutive: number | null; // max adjacent run length (e.g. 2 means at most 2 consecutive numbers like 14,15)
  consecutivePresence: 'any' | 'require_sequence' | 'no_sequence';
  minGap: number | null; // min step between sorted adjacent numbers
  maxGap: number | null; // max step between sorted adjacent numbers
  minAvgGap: number | null;
  maxAvgGap: number | null;

  // Analyse mathématique
  minPrimes: number | null;
  maxPrimes: number | null;
  minMult3: number | null;
  maxMult3: number | null;
  minMult5: number | null;
  maxMult5: number | null;
  forbiddenEndings: number[]; // digits 0..9 excluded
  requiredEndings: number[]; // digits 0..9 that must appear at least once
  minZones: number | null; // distinct quartiles (1-14, 15-28, 29-42, 43-56) covered, 1..4
  minSpan: number | null; // max - min
  balanceMode: 'none' | 'balanced' | 'custom';

  // Sélection personnalisée
  mandatoryNumbers: number[];
  excludedNumbers: number[];
  favoriteNumbers: number[];
  avoidNumbers: number[];
  minFavorites: number | null;
  maxAvoid: number | null;

  // Statistiques historiques (appliquées uniquement si historique importé)
  useHistoricalFilters: boolean;
  topHotWindow: number; // e.g. top 15 most frequent
  minHotCount: number | null;
  maxHotCount: number | null;
  topColdWindow: number; // e.g. top 15 least frequent
  minColdCount: number | null;
  maxColdCount: number | null;
  absentThresholdDraws: number; // absent >= X draws
  minAbsentCount: number | null;
  maxAbsentCount: number | null;
}

export interface GridAnalysis {
  numbers: number[];
  count: number;
  sum: number;
  evenCount: number;
  oddCount: number;
  lowCount: number; // 1-28
  highCount: number; // 29-56
  decades: { label: string; count: number }[];
  zones: { label: string; count: number }[];
  consecutivePairs: number;
  maxConsecutiveRun: number;
  gaps: number[];
  minGap: number;
  maxGap: number;
  avgGap: number;
  span: number;
  primes: number[];
  multiplesOf3: number[];
  multiplesOf5: number[];
  endingsDistribution: Record<number, number>;
  distinctUnits: number;
  maxSameUnit: number;
}

export interface ReducerRunResult {
  id: string;
  timestamp: string;
  pool: number[];
  gridSize: number;
  targetCount: number;
  filtersApplied: boolean;
  initialCombinationsStr: string;
  initialCombinationsCount: bigint;
  filteredPoolCount: number | null;
  grids: number[][];
  reductionRatePct: number;
  numberFrequencies: { num: number; count: number; pct: number }[];
  coveredNumbers: number;
  totalPoolNumbers: number;
  coveredPairs: number;
  totalPossiblePairs: number;
  pairCoveragePct: number;
  coveredTriplets: number | null;
  totalPossibleTriplets: number | null;
  tripletCoveragePct: number | null;
  avgHammingDistance: number;
  minHammingDistance: number;
  maxOverlap: number;
  theoreticalCoverageLabel: string;
  measuredCoverageLabel: string;
  guaranteedCoverageLabel: string;
  hasMathematicalGuarantee: boolean;
  limitations: string[];
}

export interface SavedGrid {
  id: string;
  numbers: number[];
  label: string;
  source: 'hero' | 'generateur' | 'analyseur' | 'reducteur' | 'arene';
  createdAt: string;
}

