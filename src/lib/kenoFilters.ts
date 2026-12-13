import {
  DECADE_RANGES,
  KENO_MAX_NUMBER,
  PRIMES_UP_TO_56,
  analyzeGrid,
  binomial,
  getDecadeIndex,
} from '@/src/lib/kenoMath';
import type { FilterConfig, PeriodStats } from '@/src/types/keno';

export const DEFAULT_FILTER_CONFIG: FilterConfig = {
  enabled: false,
  minSum: null,
  maxSum: null,
  minEven: null,
  maxEven: null,
  minLow: null,
  maxLow: null,
  decadeLimits: {
    d0: [0, 9],
    d1: [0, 10],
    d2: [0, 10],
    d3: [0, 10],
    d4: [0, 10],
    d5: [0, 7],
  },
  maxSameUnit: null,
  minDistinctUnits: null,
  maxConsecutive: null,
  consecutivePresence: 'any',
  minGap: null,
  maxGap: null,
  minAvgGap: null,
  maxAvgGap: null,

  minPrimes: null,
  maxPrimes: null,
  minMult3: null,
  maxMult3: null,
  minMult5: null,
  maxMult5: null,
  forbiddenEndings: [],
  requiredEndings: [],
  minZones: null,
  minSpan: null,
  balanceMode: 'none',

  mandatoryNumbers: [],
  excludedNumbers: [],
  favoriteNumbers: [],
  avoidNumbers: [],
  minFavorites: null,
  maxAvoid: null,

  useHistoricalFilters: false,
  topHotWindow: 15,
  minHotCount: null,
  maxHotCount: null,
  topColdWindow: 15,
  minColdCount: null,
  maxColdCount: null,
  absentThresholdDraws: 5,
  minAbsentCount: null,
  maxAbsentCount: null,
};

export interface HistoricalFilterContext {
  hotSet: Set<number>;
  coldSet: Set<number>;
  absentSet: Set<number>;
}

export function buildHistoricalFilterContext(
  stats: PeriodStats | null,
  config: FilterConfig,
): HistoricalFilterContext | null {
  if (!stats || stats.totalDraws === 0 || !config.useHistoricalFilters) return null;

  const byFreqDesc = [...stats.numberStats].sort((a, b) => b.count - a.count || a.num - b.num);
  const byFreqAsc = [...stats.numberStats].sort((a, b) => a.count - b.count || a.num - b.num);

  const hotSet = new Set(byFreqDesc.slice(0, config.topHotWindow).map((s) => s.num));
  const coldSet = new Set(byFreqAsc.slice(0, config.topColdWindow).map((s) => s.num));
  const absentSet = new Set(
    stats.numberStats
      .filter((s) => s.lastSeenDrawsAgo === null || s.lastSeenDrawsAgo >= config.absentThresholdDraws)
      .map((s) => s.num),
  );

  return { hotSet, coldSet, absentSet };
}

export function evaluateGridFilters(
  rawGrid: number[],
  config: FilterConfig,
  histCtx: HistoricalFilterContext | null = null,
): boolean {
  const numbers = [...rawGrid].sort((a, b) => a - b);
  const k = numbers.length;
  if (k === 0) return false;

  // Custom selection checks
  for (const req of config.mandatoryNumbers) {
    if (!numbers.includes(req)) return false;
  }
  for (const exc of config.excludedNumbers) {
    if (numbers.includes(exc)) return false;
  }

  if (config.minFavorites !== null && config.favoriteNumbers.length > 0) {
    const favHits = numbers.filter((n) => config.favoriteNumbers.includes(n)).length;
    if (favHits < config.minFavorites) return false;
  }
  if (config.maxAvoid !== null && config.avoidNumbers.length > 0) {
    const avoidHits = numbers.filter((n) => config.avoidNumbers.includes(n)).length;
    if (avoidHits > config.maxAvoid) return false;
  }

  // Ending constraints
  if (config.forbiddenEndings.length > 0) {
    for (const n of numbers) {
      if (config.forbiddenEndings.includes(n % 10)) return false;
    }
  }
  if (config.requiredEndings.length > 0) {
    const endingsPresent = new Set(numbers.map((n) => n % 10));
    for (const reqEnd of config.requiredEndings) {
      if (!endingsPresent.has(reqEnd)) return false;
    }
  }

  // Numerical & structural metrics
  const analysis = analyzeGrid(numbers);

  if (config.minSum !== null && analysis.sum < config.minSum) return false;
  if (config.maxSum !== null && analysis.sum > config.maxSum) return false;

  if (config.minEven !== null && analysis.evenCount < config.minEven) return false;
  if (config.maxEven !== null && analysis.evenCount > config.maxEven) return false;

  if (config.minLow !== null && analysis.lowCount < config.minLow) return false;
  if (config.maxLow !== null && analysis.lowCount > config.maxLow) return false;

  // Decades
  const decadeCounts = [0, 0, 0, 0, 0, 0];
  for (const n of numbers) decadeCounts[getDecadeIndex(n)]++;
  for (let idx = 0; idx < DECADE_RANGES.length; idx++) {
    const key = DECADE_RANGES[idx].key;
    const [dMin, dMax] = config.decadeLimits[key];
    if (decadeCounts[idx] < dMin || decadeCounts[idx] > dMax) return false;
  }

  if (config.maxSameUnit !== null && analysis.maxSameUnit > config.maxSameUnit) return false;
  if (config.minDistinctUnits !== null && analysis.distinctUnits < config.minDistinctUnits) return false;

  if (config.maxConsecutive !== null && analysis.maxConsecutiveRun > config.maxConsecutive) return false;
  if (config.consecutivePresence === 'require_sequence' && analysis.consecutivePairs === 0) return false;
  if (config.consecutivePresence === 'no_sequence' && analysis.consecutivePairs > 0) return false;

  if (config.minGap !== null && analysis.minGap < config.minGap) return false;
  if (config.maxGap !== null && analysis.maxGap > config.maxGap) return false;
  if (config.minAvgGap !== null && analysis.avgGap < config.minAvgGap) return false;
  if (config.maxAvgGap !== null && analysis.avgGap > config.maxAvgGap) return false;

  // Mathematical properties
  if (config.minPrimes !== null && analysis.primes.length < config.minPrimes) return false;
  if (config.maxPrimes !== null && analysis.primes.length > config.maxPrimes) return false;

  if (config.minMult3 !== null && analysis.multiplesOf3.length < config.minMult3) return false;
  if (config.maxMult3 !== null && analysis.multiplesOf3.length > config.maxMult3) return false;

  if (config.minMult5 !== null && analysis.multiplesOf5.length < config.minMult5) return false;
  if (config.maxMult5 !== null && analysis.multiplesOf5.length > config.maxMult5) return false;

  const coveredZones = analysis.zones.filter((z) => z.count > 0).length;
  if (config.minZones !== null && coveredZones < config.minZones) return false;

  if (config.minSpan !== null && analysis.span < config.minSpan) return false;

  if (config.balanceMode === 'balanced') {
    const minBalancedEven = Math.floor(k * 0.25);
    const maxBalancedEven = Math.ceil(k * 0.75);
    if (analysis.evenCount < minBalancedEven || analysis.evenCount > maxBalancedEven) return false;
    if (analysis.lowCount < minBalancedEven || analysis.lowCount > maxBalancedEven) return false;
    if (coveredZones < Math.min(3, k)) return false;
  }

  // Historical filters (descriptive past data only)
  if (histCtx && config.useHistoricalFilters) {
    if (config.minHotCount !== null || config.maxHotCount !== null) {
      const hotHits = numbers.filter((n) => histCtx.hotSet.has(n)).length;
      if (config.minHotCount !== null && hotHits < config.minHotCount) return false;
      if (config.maxHotCount !== null && hotHits > config.maxHotCount) return false;
    }
    if (config.minColdCount !== null || config.maxColdCount !== null) {
      const coldHits = numbers.filter((n) => histCtx.coldSet.has(n)).length;
      if (config.minColdCount !== null && coldHits < config.minColdCount) return false;
      if (config.maxColdCount !== null && coldHits > config.maxColdCount) return false;
    }
    if (config.minAbsentCount !== null || config.maxAbsentCount !== null) {
      const absentHits = numbers.filter((n) => histCtx.absentSet.has(n)).length;
      if (config.minAbsentCount !== null && absentHits < config.minAbsentCount) return false;
      if (config.maxAbsentCount !== null && absentHits > config.maxAbsentCount) return false;
    }
  }

  return true;
}

export function diagnoseFilterCompatibility(config: FilterConfig, gridSize: number): string[] {
  const warnings: string[] = [];

  const overlapMandExc = config.mandatoryNumbers.filter((n) => config.excludedNumbers.includes(n));
  if (overlapMandExc.length > 0) {
    warnings.push(
      `Conflit : les numéros ${overlapMandExc.join(', ')} sont à la fois obligatoires et exclus.`,
    );
  }

  if (config.mandatoryNumbers.length > gridSize) {
    warnings.push(
      `Vous avez défini ${config.mandatoryNumbers.length} numéros obligatoires pour des grilles de ${gridSize} numéros.`,
    );
  }

  const availablePoolCount = KENO_MAX_NUMBER - config.excludedNumbers.length;
  if (availablePoolCount < gridSize) {
    warnings.push(
      `Trop de numéros exclus : il ne reste que ${availablePoolCount} numéros disponibles pour former des grilles de ${gridSize}.`,
    );
  }

  if (config.minSum !== null && config.maxSum !== null && config.minSum > config.maxSum) {
    warnings.push(`La somme minimale (${config.minSum}) dépasse la somme maximale (${config.maxSum}).`);
  }

  const theoreticalMinSum = (gridSize * (gridSize + 1)) / 2;
  const theoreticalMaxSum = (gridSize * (2 * KENO_MAX_NUMBER - gridSize + 1)) / 2;
  if (config.maxSum !== null && config.maxSum < theoreticalMinSum) {
    warnings.push(
      `Somme maximale (${config.maxSum}) impossible : la plus petite somme de ${gridSize} numéros est ${theoreticalMinSum}.`,
    );
  }
  if (config.minSum !== null && config.minSum > theoreticalMaxSum) {
    warnings.push(
      `Somme minimale (${config.minSum}) impossible : la plus grande somme de ${gridSize} numéros est ${theoreticalMaxSum}.`,
    );
  }

  if (config.minEven !== null && config.maxEven !== null && config.minEven > config.maxEven) {
    warnings.push(`Le minimum de pairs (${config.minEven}) dépasse le maximum (${config.maxEven}).`);
  }
  if (config.minLow !== null && config.maxLow !== null && config.minLow > config.maxLow) {
    warnings.push(`Le minimum de petits numéros (${config.minLow}) dépasse le maximum (${config.maxLow}).`);
  }
  if (config.minGap !== null && config.maxGap !== null && config.minGap > config.maxGap) {
    warnings.push(`L'écart minimum (${config.minGap}) dépasse l'écart maximum (${config.maxGap}).`);
  }
  if (config.minAvgGap !== null && config.maxAvgGap !== null && config.minAvgGap > config.maxAvgGap) {
    warnings.push(`L'écart moyen minimum (${config.minAvgGap}) dépasse l'écart moyen maximum (${config.maxAvgGap}).`);
  }

  const endingConflict = config.requiredEndings.filter((e) => config.forbiddenEndings.includes(e));
  if (endingConflict.length > 0) {
    warnings.push(`Conflit de terminaison sur les chiffres : ${endingConflict.join(', ')}.`);
  }
  if (config.requiredEndings.length > gridSize) {
    warnings.push(`${config.requiredEndings.length} terminaisons obligatoires pour ${gridSize} numéros.`);
  }

  const minDecadeSum = Object.values(config.decadeLimits).reduce((acc, [mn]) => acc + mn, 0);
  const maxDecadeSum = Object.values(config.decadeLimits).reduce((acc, [, mx]) => acc + mx, 0);
  if (minDecadeSum > gridSize) {
    warnings.push(`La somme des minimums par dizaine (${minDecadeSum}) dépasse ${gridSize} numéros.`);
  }
  if (maxDecadeSum < gridSize) {
    warnings.push(`La somme des maximums par dizaine (${maxDecadeSum}) est inférieure à ${gridSize} numéros.`);
  }

  if (
    config.consecutivePresence === 'require_sequence' &&
    config.maxConsecutive !== null &&
    config.maxConsecutive < 2
  ) {
    warnings.push(`Impossible d'exiger une suite tout en limitant les consécutifs à ${config.maxConsecutive}.`);
  }

  return warnings;
}

export function describeActiveFilters(config: FilterConfig): string[] {
  const items: string[] = [];

  if (config.minSum !== null || config.maxSum !== null) {
    items.push(`Somme entre ${config.minSum ?? 'min'} et ${config.maxSum ?? 'max'}`);
  }
  if (config.minEven !== null || config.maxEven !== null) {
    items.push(`Pairs : ${config.minEven ?? 0} à ${config.maxEven ?? 'max'}`);
  }
  if (config.minLow !== null || config.maxLow !== null) {
    items.push(`Petits numéros (1–28) : ${config.minLow ?? 0} à ${config.maxLow ?? 'max'}`);
  }
  DECADE_RANGES.forEach((d) => {
    const [mn, mx] = config.decadeLimits[d.key];
    const defaultMax = d.max - d.min + 1;
    if (mn > 0 || mx < defaultMax) {
      items.push(`Dizaine ${d.label} : ${mn} à ${mx}`);
    }
  });
  if (config.maxSameUnit !== null) items.push(`Max ${config.maxSameUnit} numéros de même unité`);
  if (config.minDistinctUnits !== null) items.push(`Au moins ${config.minDistinctUnits} terminaisons distinctes`);
  if (config.maxConsecutive !== null) items.push(`Max ${config.maxConsecutive} numéros consécutifs d'affilée`);
  if (config.consecutivePresence === 'require_sequence') items.push(`Présence d'au moins une suite obligatoire`);
  if (config.consecutivePresence === 'no_sequence') items.push(`Aucune suite de consécutifs autorisée`);
  if (config.minGap !== null || config.maxGap !== null) {
    items.push(`Écart entre numéros : ${config.minGap ?? 1} à ${config.maxGap ?? 55}`);
  }
  if (config.minAvgGap !== null || config.maxAvgGap !== null) {
    items.push(`Écart moyen : ${config.minAvgGap ?? 1} à ${config.maxAvgGap ?? 55}`);
  }
  if (config.minPrimes !== null || config.maxPrimes !== null) {
    items.push(`Nombres premiers (${PRIMES_UP_TO_56.size} dispo.) : ${config.minPrimes ?? 0} à ${config.maxPrimes ?? 'max'}`);
  }
  if (config.minMult3 !== null || config.maxMult3 !== null) {
    items.push(`Multiples de 3 : ${config.minMult3 ?? 0} à ${config.maxMult3 ?? 'max'}`);
  }
  if (config.minMult5 !== null || config.maxMult5 !== null) {
    items.push(`Multiples de 5 : ${config.minMult5 ?? 0} à ${config.maxMult5 ?? 'max'}`);
  }
  if (config.forbiddenEndings.length > 0) {
    items.push(`Terminaisons interdites : ${config.forbiddenEndings.join(', ')}`);
  }
  if (config.requiredEndings.length > 0) {
    items.push(`Terminaisons obligatoires : ${config.requiredEndings.join(', ')}`);
  }
  if (config.minZones !== null) items.push(`Au moins ${config.minZones} zones couvertes sur 4`);
  if (config.minSpan !== null) items.push(`Dispersion minimale (max - min) : ${config.minSpan}`);
  if (config.balanceMode === 'balanced') items.push(`Profil équilibré (parité, haut/bas, zones)`);

  if (config.mandatoryNumbers.length > 0) {
    items.push(`Numéros obligatoires : ${config.mandatoryNumbers.join(', ')}`);
  }
  if (config.excludedNumbers.length > 0) {
    items.push(`Numéros exclus (${config.excludedNumbers.length}) : ${config.excludedNumbers.slice(0, 12).join(', ')}${config.excludedNumbers.length > 12 ? '…' : ''}`);
  }
  if (config.favoriteNumbers.length > 0 && config.minFavorites !== null) {
    items.push(`Au moins ${config.minFavorites} numéro(s) favori(s)`);
  }
  if (config.avoidNumbers.length > 0 && config.maxAvoid !== null) {
    items.push(`Au plus ${config.maxAvoid} numéro(s) à éviter`);
  }
  if (config.useHistoricalFilters) {
    if (config.minHotCount !== null || config.maxHotCount !== null) {
      items.push(`Top ${config.topHotWindow} fréquents (historique) : ${config.minHotCount ?? 0} à ${config.maxHotCount ?? 'max'}`);
    }
    if (config.minColdCount !== null || config.maxColdCount !== null) {
      items.push(`Top ${config.topColdWindow} moins fréquents : ${config.minColdCount ?? 0} à ${config.maxColdCount ?? 'max'}`);
    }
    if (config.minAbsentCount !== null || config.maxAbsentCount !== null) {
      items.push(`Absents ≥ ${config.absentThresholdDraws} tirages : ${config.minAbsentCount ?? 0} à ${config.maxAbsentCount ?? 'max'}`);
    }
  }

  return items;
}

export interface FilterSimulationResult {
  sampleSize: number;
  passedSample: number;
  totalPossibleCombinations: bigint;
  estimatedRetainedCombinations: bigint;
  passRatePct: number;
  eliminatedPct: number;
  warnings: string[];
}

export function estimateFilterPassRate(
  config: FilterConfig,
  gridSize: number,
  histCtx: HistoricalFilterContext | null,
  sampleSize = 2500,
): FilterSimulationResult {
  const totalPossible = binomial(KENO_MAX_NUMBER, gridSize);
  const warnings = diagnoseFilterCompatibility(config, gridSize);

  if (warnings.length > 0) {
    return {
      sampleSize,
      passedSample: 0,
      totalPossibleCombinations: totalPossible,
      estimatedRetainedCombinations: 0n,
      passRatePct: 0,
      eliminatedPct: 100,
      warnings,
    };
  }

  const excludedSet = new Set(config.excludedNumbers);
  const mandatory = config.mandatoryNumbers;
  const available: number[] = [];
  for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
    if (!excludedSet.has(n) && !mandatory.includes(n)) {
      available.push(n);
    }
  }

  const remainingNeeded = gridSize - mandatory.length;
  // Probability of hitting a grid with mandatory/excluded from total C(56, k)
  const poolAfterExclusions = KENO_MAX_NUMBER - excludedSet.size;
  const validSubspaceSize =
    remainingNeeded >= 0 && available.length >= remainingNeeded
      ? binomial(available.length, remainingNeeded)
      : 0n;

  if (validSubspaceSize === 0n || poolAfterExclusions < gridSize) {
    return {
      sampleSize,
      passedSample: 0,
      totalPossibleCombinations: totalPossible,
      estimatedRetainedCombinations: 0n,
      passRatePct: 0,
      eliminatedPct: 100,
      warnings: ['Aucune combinaison valide possible avec ces exclusions/obligations.'],
    };
  }

  let passed = 0;
  for (let s = 0; s < sampleSize; s++) {
    // Fisher-Yates partial shuffle on available
    const pool = [...available];
    const picked = [...mandatory];
    for (let i = 0; i < remainingNeeded; i++) {
      const j = i + Math.floor(Math.random() * (pool.length - i));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
      picked.push(pool[i]);
    }
    if (evaluateGridFilters(picked, config, histCtx)) {
      passed++;
    }
  }

  const subspaceRatio = passed / sampleSize;
  // Scale against total C(56, k)
  const estimatedRetained =
    (validSubspaceSize * BigInt(Math.round(subspaceRatio * 10000))) / 10000n;
  const totalRatio =
    Number((estimatedRetained * 1000000n) / totalPossible) / 10000;

  if (passed === 0) {
    warnings.push(
      `Aucune grille sur ${sampleSize} tirages aléatoires de l'espace valide n'a satisfait tous les critères. Assouplissez vos bornes.`,
    );
  } else if (totalRatio < 0.5) {
    warnings.push(
      `Filtres très restrictifs (${totalRatio.toFixed(2)} % conservés) : la génération peut nécessiter plus d'itérations.`,
    );
  }

  return {
    sampleSize,
    passedSample: passed,
    totalPossibleCombinations: totalPossible,
    estimatedRetainedCombinations: estimatedRetained,
    passRatePct: totalRatio,
    eliminatedPct: Math.max(0, 100 - totalRatio),
    warnings,
  };
}
