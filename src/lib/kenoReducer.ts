import { binomial, formatBigIntFr } from '@/src/lib/kenoMath';
import { buildHistoricalFilterContext, evaluateGridFilters } from '@/src/lib/kenoFilters';
import type { FilterConfig, PeriodStats, ReducerRunResult } from '@/src/types/keno';

export interface ReducerOptions {
  pool: number[]; // 4..56 sorted unique numbers
  gridSize: number; // 4..10
  targetCount: number; // e.g. 10, 20, 50, 100
  applyFilters: boolean;
  filterConfig: FilterConfig;
  periodStats: PeriodStats | null;
  maxSimilarityOverlap?: number; // max shared numbers between any two grids
}

function generateAllCombinations(pool: number[], k: number, limit: number): number[][] {
  const results: number[][] = [];
  const current: number[] = [];

  function backtrack(start: number) {
    if (results.length >= limit) return;
    if (current.length === k) {
      results.push([...current]);
      return;
    }
    const needed = k - current.length;
    for (let i = start; i <= pool.length - needed; i++) {
      current.push(pool[i]);
      backtrack(i + 1);
      current.pop();
      if (results.length >= limit) return;
    }
  }

  backtrack(0);
  return results;
}

function sampleCandidateGrids(
  pool: number[],
  k: number,
  sampleTarget: number,
  applyFilters: boolean,
  filterConfig: FilterConfig,
  histCtx: ReturnType<typeof buildHistoricalFilterContext>,
): number[][] {
  const seen = new Set<string>();
  const candidates: number[][] = [];
  const maxAttempts = sampleTarget * 25;
  let attempts = 0;

  while (candidates.length < sampleTarget && attempts < maxAttempts) {
    attempts++;
    const arr = [...pool];
    const picked: number[] = [];
    for (let i = 0; i < k; i++) {
      const idx = i + Math.floor(Math.random() * (arr.length - i));
      const tmp = arr[i];
      arr[i] = arr[idx];
      arr[idx] = tmp;
      picked.push(arr[i]);
    }
    picked.sort((a, b) => a - b);
    const key = picked.join('-');
    if (seen.has(key)) continue;
    if (applyFilters && !evaluateGridFilters(picked, filterConfig, histCtx)) continue;
    seen.add(key);
    candidates.push(picked);
  }

  return candidates;
}

export function runKenoReducer(options: ReducerOptions): {
  result: ReducerRunResult | null;
  error: string | null;
} {
  const pool = [...new Set(options.pool)].filter((n) => n >= 1 && n <= 56).sort((a, b) => a - b);
  const { gridSize, targetCount, applyFilters, filterConfig, periodStats } = options;

  if (pool.length < 4) {
    return { result: null, error: 'Sélectionnez au moins 4 numéros dans votre ensemble de départ.' };
  }
  if (gridSize < 4 || gridSize > 10) {
    return { result: null, error: 'La taille de grille doit être comprise entre 4 et 10 numéros.' };
  }
  if (pool.length < gridSize) {
    return {
      result: null,
      error: `Votre ensemble (${pool.length} numéros) est inférieur à la taille d'une grille (${gridSize} numéros).`,
    };
  }
  if (targetCount < 1 || targetCount > 250) {
    return { result: null, error: 'Le nombre de grilles finales doit être compris entre 1 et 250.' };
  }

  const initialBigInt = binomial(pool.length, gridSize);
  const histCtx = applyFilters ? buildHistoricalFilterContext(periodStats, filterConfig) : null;

  let candidatePool: number[][] = [];
  let filteredPoolCount: number | null = null;
  const ENUM_THRESHOLD = 12000n;

  if (initialBigInt <= ENUM_THRESHOLD) {
    const allCombos = generateAllCombinations(pool, gridSize, 15000);
    if (applyFilters) {
      candidatePool = allCombos.filter((g) => evaluateGridFilters(g, filterConfig, histCtx));
      filteredPoolCount = candidatePool.length;
    } else {
      candidatePool = allCombos;
      filteredPoolCount = allCombos.length;
    }
  } else {
    candidatePool = sampleCandidateGrids(
      pool,
      gridSize,
      Math.max(1200, targetCount * 35),
      applyFilters,
      filterConfig,
      histCtx,
    );
  }

  if (candidatePool.length === 0) {
    return {
      result: null,
      error: applyFilters
        ? 'Aucune combinaison de votre ensemble ne satisfait les filtres avancés actifs.'
        : 'Impossible de générer des combinaisons valides.',
    };
  }

  // Greedy Set-Cover Heuristic:
  // Maximize uncovered pairs, balance number frequencies, and discourage high overlap
  const actualTarget = Math.min(targetCount, candidatePool.length);
  const selected: number[][] = [];
  const usedIndices = new Set<number>();

  const numberFreq = new Map<number, number>();
  for (const n of pool) numberFreq.set(n, 0);

  const coveredPairKeys = new Set<string>();
  const coveredTripletKeys = new Set<string>();
  const trackTriplets = pool.length <= 28;

  const maxOverlapAllowed =
    options.maxSimilarityOverlap ?? Math.max(1, gridSize - 2);

  for (let step = 0; step < actualTarget; step++) {
    let bestIdx = -1;
    let bestScore = -Infinity;

    // Evaluate candidate subset (up to 600 candidates per step for smooth speed)
    const evalStep = candidatePool.length > 700 ? Math.ceil(candidatePool.length / 600) : 1;
    const offset = step % evalStep;

    for (let idx = offset; idx < candidatePool.length; idx += evalStep) {
      if (usedIndices.has(idx)) continue;
      const cand = candidatePool[idx];

      // Check similarity penalty against already selected grids
      let maxOverlapWithSelected = 0;
      for (const sGrid of selected) {
        let overlap = 0;
        for (const n of cand) {
          if (sGrid.includes(n)) overlap++;
        }
        if (overlap > maxOverlapWithSelected) maxOverlapWithSelected = overlap;
      }

      // Count newly covered pairs
      let newPairs = 0;
      for (let i = 0; i < cand.length; i++) {
        for (let j = i + 1; j < cand.length; j++) {
          if (!coveredPairKeys.has(`${cand[i]}-${cand[j]}`)) {
            newPairs++;
          }
        }
      }

      // Count newly covered triplets when tractable
      let newTriplets = 0;
      if (trackTriplets) {
        for (let i = 0; i < cand.length; i++) {
          for (let j = i + 1; j < cand.length; j++) {
            for (let l = j + 1; l < cand.length; l++) {
              if (!coveredTripletKeys.has(`${cand[i]}-${cand[j]}-${cand[l]}`)) {
                newTriplets++;
              }
            }
          }
        }
      }

      // Frequency balancing bonus: prefer numbers used least so far
      let freqPenalty = 0;
      let unseenNumberBonus = 0;
      for (const n of cand) {
        const f = numberFreq.get(n) ?? 0;
        freqPenalty += f * f;
        if (f === 0) unseenNumberBonus += 12;
      }

      const overlapPenalty =
        maxOverlapWithSelected > maxOverlapAllowed
          ? (maxOverlapWithSelected - maxOverlapAllowed) * 35
          : maxOverlapWithSelected * 2.5;

      const score =
        newPairs * 10 +
        newTriplets * 2.2 +
        unseenNumberBonus -
        freqPenalty * 0.9 -
        overlapPenalty +
        Math.random() * 0.15;

      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }

    if (bestIdx === -1) break;
    usedIndices.add(bestIdx);
    const chosen = candidatePool[bestIdx];
    selected.push(chosen);

    for (const n of chosen) {
      numberFreq.set(n, (numberFreq.get(n) ?? 0) + 1);
    }
    for (let i = 0; i < chosen.length; i++) {
      for (let j = i + 1; j < chosen.length; j++) {
        coveredPairKeys.add(`${chosen[i]}-${chosen[j]}`);
        if (trackTriplets) {
          for (let l = j + 1; l < chosen.length; l++) {
            coveredTripletKeys.add(`${chosen[i]}-${chosen[j]}-${chosen[l]}`);
          }
        }
      }
    }
  }

  // Compute exact diversity & coverage metrics
  const totalPossiblePairs = (pool.length * (pool.length - 1)) / 2;
  const pairCoveragePct =
    totalPossiblePairs > 0 ? (coveredPairKeys.size / totalPossiblePairs) * 100 : 0;

  let totalPossibleTriplets: number | null = null;
  let coveredTriplets: number | null = null;
  let tripletCoveragePct: number | null = null;
  if (trackTriplets && pool.length >= 3) {
    totalPossibleTriplets = Number(binomial(pool.length, 3));
    coveredTriplets = coveredTripletKeys.size;
    tripletCoveragePct =
      totalPossibleTriplets > 0 ? (coveredTriplets / totalPossibleTriplets) * 100 : 0;
  }

  let coveredNumbers = 0;
  const numberFrequencies = pool.map((num) => {
    const c = numberFreq.get(num) ?? 0;
    if (c > 0) coveredNumbers++;
    return {
      num,
      count: c,
      pct: selected.length > 0 ? (c / selected.length) * 100 : 0,
    };
  });

  // Pairwise Hamming distance & max overlap
  let sumDist = 0;
  let pairCountGrids = 0;
  let minDist = selected.length > 1 ? Infinity : 0;
  let maxOverlap = 0;

  for (let i = 0; i < selected.length; i++) {
    for (let j = i + 1; j < selected.length; j++) {
      let overlap = 0;
      for (const n of selected[i]) {
        if (selected[j].includes(n)) overlap++;
      }
      if (overlap > maxOverlap) maxOverlap = overlap;
      const symmetricDiff = gridSize * 2 - overlap * 2;
      sumDist += symmetricDiff;
      if (symmetricDiff < minDist) minDist = symmetricDiff;
      pairCountGrids++;
    }
  }

  const avgHammingDistance = pairCountGrids > 0 ? sumDist / pairCountGrids : 0;
  const minHammingDistance = pairCountGrids > 0 ? minDist : 0;

  const initialNum = Number(initialBigInt);
  const reductionRatePct =
    initialBigInt > 0n
      ? Math.max(
          0,
          Number(((initialBigInt - BigInt(selected.length)) * 10000n) / initialBigInt) / 100,
        )
      : 0;

  // Rigorous mathematical coverage classification
  const isFullWheel =
    !applyFilters && BigInt(selected.length) >= initialBigInt;
  const allPairsCovered = coveredPairKeys.size === totalPossiblePairs;

  let hasMathematicalGuarantee = false;
  let guaranteedCoverageLabel =
    'Aucune garantie mathématique de gain ni de rang fixe : sélection réduite par heuristique gloutonne.';

  if (isFullWheel) {
    hasMathematicalGuarantee = true;
    guaranteedCoverageLabel = `Système intégral vérifié (${selected.length} / ${formatBigIntFr(initialBigInt)} grilles) : toute combinaison de ${gridSize} numéros issue de votre ensemble est présente.`;
  } else if (allPairsCovered) {
    hasMathematicalGuarantee = true;
    guaranteedCoverageLabel = `Couverture intégrale des ${totalPossiblePairs} paires démontrée dans l'ensemble sélectionné (si au moins 2 numéros de votre sélection sortent ensemble, cette paire figure dans au moins une grille ; cela ne garantit aucun gain financier).`;
  }

  const theoreticalCoverageLabel = `Espace initial : ${formatBigIntFr(initialBigInt)} combinaisons possibles C(${pool.length}, ${gridSize}).${
    initialNum > selected.length
      ? ` En jouant ${selected.length} grilles, vous couvrez au plus ${formatNumberRatio(selected.length, initialBigInt)} de cet espace.`
      : ''
  }`;

  const measuredCoverageLabel = `${coveredNumbers}/${pool.length} numéros couverts · ${coveredPairKeys.size}/${totalPossiblePairs} paires (${pairCoveragePct.toFixed(1)} %)${
    tripletCoveragePct !== null
      ? ` · ${coveredTriplets}/${totalPossibleTriplets} triplets (${tripletCoveragePct.toFixed(1)} %)`
      : ''
  }`;

  const limitations: string[] = [
    `Une réduction de ${formatBigIntFr(initialBigInt)} vers ${selected.length} grilles élimine ${reductionRatePct.toFixed(2)} % des combinaisons possibles de votre sélection.`,
    `Les 16 numéros tirés peuvent tomber en dehors de votre ensemble de ${pool.length} numéros, ou dans des combinaisons non retenues.`,
    `Aucun système réducteur ne modifie l'espérance mathématique ni l'indépendance des tirages.`,
  ];

  return {
    result: {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      pool,
      gridSize,
      targetCount: selected.length,
      filtersApplied: applyFilters,
      initialCombinationsStr: formatBigIntFr(initialBigInt),
      initialCombinationsCount: initialBigInt,
      filteredPoolCount,
      grids: selected,
      reductionRatePct,
      numberFrequencies,
      coveredNumbers,
      totalPoolNumbers: pool.length,
      coveredPairs: coveredPairKeys.size,
      totalPossiblePairs,
      pairCoveragePct,
      coveredTriplets,
      totalPossibleTriplets,
      tripletCoveragePct,
      avgHammingDistance,
      minHammingDistance,
      maxOverlap,
      theoreticalCoverageLabel,
      measuredCoverageLabel,
      guaranteedCoverageLabel,
      hasMathematicalGuarantee,
      limitations,
    },
    error: null,
  };
}

function formatNumberRatio(selected: number, total: bigint): string {
  if (total === 0n) return '0 %';
  const scaled = (BigInt(selected) * 1000000n) / total;
  const pct = Number(scaled) / 10000;
  return pct < 0.01 ? '< 0,01 %' : `${pct.toFixed(2)} %`;
}
