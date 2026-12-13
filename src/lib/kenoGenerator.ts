import { KENO_MAX_NUMBER } from '@/src/lib/kenoMath';
import {
  buildHistoricalFilterContext,
  diagnoseFilterCompatibility,
  evaluateGridFilters,
} from '@/src/lib/kenoFilters';
import type { FilterConfig, PeriodStats } from '@/src/types/keno';

export interface GeneratorOptions {
  gridSize: number; // 4..10
  count: number; // 1..100
  uniqueGrids: boolean;
  manualNumbers: number[]; // optional user-selected numbers
  applyFilters: boolean;
  filterConfig: FilterConfig;
  periodStats: PeriodStats | null;
}

export interface GeneratorOutput {
  grids: number[][];
  attempts: number;
  error: string | null;
  warning: string | null;
}

function weightedPickOne(candidates: number[], weights: Map<number, number>): number {
  let totalWeight = 0;
  for (const n of candidates) {
    totalWeight += weights.get(n) ?? 1;
  }
  let r = Math.random() * totalWeight;
  for (const n of candidates) {
    r -= weights.get(n) ?? 1;
    if (r <= 0) return n;
  }
  return candidates[candidates.length - 1];
}

export function generateKenoGrids(options: GeneratorOptions): GeneratorOutput {
  const {
    gridSize,
    count,
    uniqueGrids,
    manualNumbers,
    applyFilters,
    filterConfig,
    periodStats,
  } = options;

  if (gridSize < 4 || gridSize > 10) {
    return { grids: [], attempts: 0, error: 'Une grille doit contenir entre 4 et 10 numéros.', warning: null };
  }

  // If user selected exact gridSize manual numbers and requested 1 grid
  if (manualNumbers.length === gridSize && count === 1) {
    const sorted = [...manualNumbers].sort((a, b) => a - b);
    if (applyFilters) {
      const histCtx = buildHistoricalFilterContext(periodStats, filterConfig);
      if (!evaluateGridFilters(sorted, filterConfig, histCtx)) {
        return {
          grids: [sorted],
          attempts: 1,
          error: null,
          warning: 'Votre sélection manuelle ne respecte pas certains filtres avancés actuellement actifs.',
        };
      }
    }
    return { grids: [sorted], attempts: 1, error: null, warning: null };
  }

  if (manualNumbers.length > gridSize) {
    return {
      grids: [],
      attempts: 0,
      error: `Vous avez sélectionné ${manualNumbers.length} numéros manuellement alors que la taille de grille est fixée à ${gridSize}. Utilisez le Réducteur pour réduire un grand ensemble de numéros.`,
      warning: null,
    };
  }

  if (applyFilters) {
    const warnings = diagnoseFilterCompatibility(filterConfig, gridSize);
    if (warnings.length > 0) {
      return {
        grids: [],
        attempts: 0,
        error: warnings[0],
        warning: null,
      };
    }
  }

  const excludedSet = applyFilters ? new Set(filterConfig.excludedNumbers) : new Set<number>();
  const forbiddenEndings = applyFilters ? new Set(filterConfig.forbiddenEndings) : new Set<number>();

  // Fixed seed numbers: union of manualNumbers and mandatoryNumbers (when filters active)
  const fixedSet = new Set<number>(manualNumbers);
  if (applyFilters) {
    for (const m of filterConfig.mandatoryNumbers) fixedSet.add(m);
  }
  const fixed = [...fixedSet].sort((a, b) => a - b);

  if (fixed.length > gridSize) {
    return {
      grids: [],
      attempts: 0,
      error: `Le cumul des numéros manuels et obligatoires (${fixed.length}) dépasse la taille de grille (${gridSize}).`,
      warning: null,
    };
  }

  for (const f of fixed) {
    if (excludedSet.has(f) || forbiddenEndings.has(f % 10)) {
      return {
        grids: [],
        attempts: 0,
        error: `Le numéro sélectionné ${f} est incompatible avec les exclusions ou terminaisons interdites.`,
        warning: null,
      };
    }
  }

  const availablePool: number[] = [];
  for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
    if (!fixedSet.has(n) && !excludedSet.has(n) && !forbiddenEndings.has(n % 10)) {
      availablePool.push(n);
    }
  }

  const needed = gridSize - fixed.length;
  if (availablePool.length < needed) {
    return {
      grids: [],
      attempts: 0,
      error: `Pas assez de numéros disponibles (${availablePool.length}) pour compléter des grilles de ${gridSize} numéros.`,
      warning: null,
    };
  }

  const weights = new Map<number, number>();
  if (applyFilters) {
    for (const n of availablePool) {
      let w = 1;
      if (filterConfig.favoriteNumbers.includes(n)) w = 2.4;
      else if (filterConfig.avoidNumbers.includes(n)) w = 0.35;
      weights.set(n, w);
    }
  }

  const histCtx = applyFilters ? buildHistoricalFilterContext(periodStats, filterConfig) : null;
  const seenKeys = new Set<string>();
  const grids: number[][] = [];
  const maxAttempts = Math.min(80000, Math.max(8000, count * 900));
  let attempts = 0;

  while (grids.length < count && attempts < maxAttempts) {
    attempts++;
    const picked = [...fixed];
    const remainingPool = [...availablePool];

    for (let i = 0; i < needed; i++) {
      let chosen: number;
      if (applyFilters && (filterConfig.favoriteNumbers.length > 0 || filterConfig.avoidNumbers.length > 0)) {
        chosen = weightedPickOne(remainingPool, weights);
        const idx = remainingPool.indexOf(chosen);
        remainingPool.splice(idx, 1);
      } else {
        const randIdx = Math.floor(Math.random() * remainingPool.length);
        chosen = remainingPool[randIdx];
        remainingPool[randIdx] = remainingPool[remainingPool.length - 1];
        remainingPool.pop();
      }
      picked.push(chosen);
    }

    picked.sort((a, b) => a - b);
    const key = picked.join('-');
    if (uniqueGrids && seenKeys.has(key)) continue;

    if (applyFilters && !evaluateGridFilters(picked, filterConfig, histCtx)) {
      continue;
    }

    seenKeys.add(key);
    grids.push(picked);
  }

  if (grids.length === 0) {
    return {
      grids: [],
      attempts,
      error: `Aucune grille valide n'a pu être générée après ${attempts} essais. Vos filtres actuels sont probablement trop restrictifs.`,
      warning: null,
    };
  }

  const warning =
    grids.length < count
      ? `Seulement ${grids.length} grille(s) unique(s) sur ${count} demandée(s) ont satisfait tous les critères après ${attempts} tentatives.`
      : null;

  return { grids, attempts, error: null, warning };
}
