import type { GridAnalysis } from '@/src/types/keno';

export const KENO_MAX_NUMBER = 56;
export const KENO_DRAW_SIZE = 16;
export const KENO_MIN_GRID = 4;
export const KENO_MAX_GRID = 10;
export const KENO_STAKES = [1, 2, 3, 5, 10] as const;
export const KENO_MULTIPLIERS = [2, 3, 5] as const;

export const PRIMES_UP_TO_56 = new Set<number>([
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53,
]);

export const DECADE_RANGES: { key: 'd0' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5'; label: string; min: number; max: number }[] = [
  { key: 'd0', label: '1 – 9', min: 1, max: 9 },
  { key: 'd1', label: '10 – 19', min: 10, max: 19 },
  { key: 'd2', label: '20 – 29', min: 20, max: 29 },
  { key: 'd3', label: '30 – 39', min: 30, max: 39 },
  { key: 'd4', label: '40 – 49', min: 40, max: 49 },
  { key: 'd5', label: '50 – 56', min: 50, max: 56 },
];

export const ZONE_RANGES = [
  { label: 'Zone 1 (1–14)', min: 1, max: 14 },
  { label: 'Zone 2 (15–28)', min: 15, max: 28 },
  { label: 'Zone 3 (29–42)', min: 29, max: 42 },
  { label: 'Zone 4 (43–56)', min: 43, max: 56 },
];

/**
 * Exact binomial coefficient C(n, k) using BigInt.
 */
export function binomial(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  if (k === 0 || k === n) return 1n;
  const effectiveK = Math.min(k, n - k);
  let res = 1n;
  for (let i = 1; i <= effectiveK; i++) {
    res = (res * BigInt(n - effectiveK + i)) / BigInt(i);
  }
  return res;
}

export const TOTAL_KENO_DRAWS = binomial(KENO_MAX_NUMBER, KENO_DRAW_SIZE); // 32,746,274,938,440

export function formatBigIntFr(val: bigint): string {
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatNumberFr(val: number, decimals = 2): string {
  return val.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export interface MatchProbabilityRow {
  matches: number;
  favorableCombinations: bigint;
  probability: number;
  oddsOneIn: number | null;
}

/**
 * Exact hypergeometric probability for Keno:
 * P(X = j) = C(k, j) * C(56 - k, 16 - j) / C(56, 16)
 */
export function getMatchProbabilities(k: number): MatchProbabilityRow[] {
  const minJ = Math.max(0, k + KENO_DRAW_SIZE - KENO_MAX_NUMBER);
  const maxJ = Math.min(k, KENO_DRAW_SIZE);
  const rows: MatchProbabilityRow[] = [];

  for (let j = minJ; j <= maxJ; j++) {
    const favorable = binomial(k, j) * binomial(KENO_MAX_NUMBER - k, KENO_DRAW_SIZE - j);
    // Compute precise ratio via BigInt scaling to avoid overflow
    const scaled = (favorable * 10_000_000_000n) / TOTAL_KENO_DRAWS;
    const probability = Number(scaled) / 10_000_000_000;
    const oddsOneIn = probability > 0 ? 1 / probability : null;
    rows.push({
      matches: j,
      favorableCombinations: favorable,
      probability,
      oddsOneIn,
    });
  }

  return rows;
}

export function getDecadeIndex(num: number): number {
  if (num <= 9) return 0;
  if (num <= 19) return 1;
  if (num <= 29) return 2;
  if (num <= 39) return 3;
  if (num <= 49) return 4;
  return 5;
}

export function analyzeGrid(rawNumbers: number[]): GridAnalysis {
  const numbers = [...new Set(rawNumbers)].filter((n) => n >= 1 && n <= 56).sort((a, b) => a - b);
  const count = numbers.length;
  const sum = numbers.reduce((acc, n) => acc + n, 0);
  const evenCount = numbers.filter((n) => n % 2 === 0).length;
  const oddCount = count - evenCount;
  const lowCount = numbers.filter((n) => n <= 28).length;
  const highCount = count - lowCount;

  const decadeCounts = [0, 0, 0, 0, 0, 0];
  const zoneCounts = [0, 0, 0, 0];
  const endingsDistribution: Record<number, number> = {};
  for (let d = 0; d <= 9; d++) endingsDistribution[d] = 0;

  for (const n of numbers) {
    decadeCounts[getDecadeIndex(n)]++;
    if (n <= 14) zoneCounts[0]++;
    else if (n <= 28) zoneCounts[1]++;
    else if (n <= 42) zoneCounts[2]++;
    else zoneCounts[3]++;
    endingsDistribution[n % 10]++;
  }

  const gaps: number[] = [];
  let consecutivePairs = 0;
  let maxConsecutiveRun = count > 0 ? 1 : 0;
  let currentRun = count > 0 ? 1 : 0;

  for (let i = 1; i < numbers.length; i++) {
    const gap = numbers[i] - numbers[i - 1];
    gaps.push(gap);
    if (gap === 1) {
      consecutivePairs++;
      currentRun++;
      if (currentRun > maxConsecutiveRun) maxConsecutiveRun = currentRun;
    } else {
      currentRun = 1;
    }
  }

  const minGap = gaps.length > 0 ? Math.min(...gaps) : 0;
  const maxGap = gaps.length > 0 ? Math.max(...gaps) : 0;
  const avgGap = gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
  const span = count >= 2 ? numbers[count - 1] - numbers[0] : 0;

  const primes = numbers.filter((n) => PRIMES_UP_TO_56.has(n));
  const multiplesOf3 = numbers.filter((n) => n % 3 === 0);
  const multiplesOf5 = numbers.filter((n) => n % 5 === 0);
  const unitValues = Object.values(endingsDistribution);
  const distinctUnits = unitValues.filter((c) => c > 0).length;
  const maxSameUnit = unitValues.length > 0 ? Math.max(...unitValues) : 0;

  return {
    numbers,
    count,
    sum,
    evenCount,
    oddCount,
    lowCount,
    highCount,
    decades: DECADE_RANGES.map((d, idx) => ({ label: d.label, count: decadeCounts[idx] })),
    zones: ZONE_RANGES.map((z, idx) => ({ label: z.label, count: zoneCounts[idx] })),
    consecutivePairs,
    maxConsecutiveRun,
    gaps,
    minGap,
    maxGap,
    avgGap,
    span,
    primes,
    multiplesOf3,
    multiplesOf5,
    endingsDistribution,
    distinctUnits,
    maxSameUnit,
  };
}

export interface GridBalanceScore {
  score: number;
  label: 'Très équilibrée' | 'Équilibrée' | 'Contrastée' | 'Concentrée';
}

export function computeGridBalanceScore(numbers: number[]): GridBalanceScore {
  const analysis = analyzeGrid(numbers);
  const k = analysis.count;
  if (k === 0) return { score: 0, label: 'Concentrée' };

  const half = k / 2;
  const parityScore = Math.max(0, 25 - Math.abs(analysis.evenCount - half) * (25 / Math.max(1, half)));
  const lowHighScore = Math.max(0, 25 - Math.abs(analysis.lowCount - half) * (25 / Math.max(1, half)));

  const activeDecades = analysis.decades.filter((d) => d.count > 0).length;
  const idealDecades = Math.min(6, Math.max(3, Math.ceil(k * 0.7)));
  const decadeScore = Math.min(25, (activeDecades / idealDecades) * 25);

  const consecPenalty = analysis.consecutivePairs * 5;
  const spanRatio = Math.min(1, analysis.span / 40);
  const structureScore = Math.max(0, 15 - consecPenalty) + spanRatio * 10;

  const score = Math.round(Math.min(100, Math.max(0, parityScore + lowHighScore + decadeScore + structureScore)));

  let label: GridBalanceScore['label'] = 'Concentrée';
  if (score >= 85) label = 'Très équilibrée';
  else if (score >= 65) label = 'Équilibrée';
  else if (score >= 45) label = 'Contrastée';

  return { score, label };
}

/**
 * Generates an improved-balance grid of the same size by sampling candidates
 * and picking the highest structural balance score.
 */
export function optimizeGridBalance(currentNumbers: number[]): number[] {
  const k = Math.max(KENO_MIN_GRID, Math.min(KENO_MAX_GRID, currentNumbers.length));
  let best = [...new Set(currentNumbers)].filter((n) => n >= 1 && n <= KENO_MAX_NUMBER).sort((a, b) => a - b);
  let bestScore = computeGridBalanceScore(best).score;

  for (let attempt = 0; attempt < 80; attempt++) {
    const pool = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => i + 1);
    for (let i = 0; i < k; i++) {
      const j = i + Math.floor(Math.random() * (pool.length - i));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const candidate = pool.slice(0, k).sort((a, b) => a - b);
    const candidateScore = computeGridBalanceScore(candidate).score;
    if (candidateScore > bestScore) {
      bestScore = candidateScore;
      best = candidate;
      if (bestScore >= 96) break;
    }
  }

  return best;
}

export function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(';'), ...rows.map((r) => r.map(escapeCell).join(';'))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportGridsToCsv(grids: number[][], filename = 'grilles-keno-optimizer.csv'): void {
  if (grids.length === 0) return;
  const maxLen = Math.max(...grids.map((g) => g.length));
  const headers = ['Grille', ...Array.from({ length: maxLen }, (_, i) => `N${i + 1}`), 'Somme', 'Pairs', 'Impairs'];
  const rows = grids.map((g, idx) => {
    const sorted = [...g].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const even = sorted.filter((n) => n % 2 === 0).length;
    const padded = Array.from({ length: maxLen }, (_, i) => sorted[i] ?? '');
    return [idx + 1, ...padded, sum, even, sorted.length - even];
  });
  downloadCsvFile(filename, headers, rows);
}

export async function exportReducerResultToPdf(
  title: string,
  metaLines: string[],
  grids: number[][],
  filename = 'reduction-keno-optimizer.pdf',
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(70, 75, 90);
  let y = 26;
  for (const line of metaLines) {
    doc.text(line, 14, y);
    y += 5;
  }

  y += 4;
  doc.setDrawColor(210, 215, 225);
  doc.line(14, y, 196, y);
  y += 7;

  doc.setFont('courier', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(20, 25, 35);

  grids.forEach((grid, idx) => {
    if (y > 278) {
      doc.addPage();
      y = 18;
    }
    const numsStr = grid.map((n) => String(n).padStart(2, '0')).join('  ');
    const sum = grid.reduce((a, b) => a + b, 0);
    doc.text(`#${String(idx + 1).padStart(3, '0')}  |  ${numsStr}   (Somme: ${sum})`, 14, y);
    y += 5.5;
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(110, 115, 130);
  const footerY = Math.min(288, y + 6);
  doc.text(
    'Keno Optimizer - Outil indépendant de préparation mathématique. Les tirages restent aléatoires et indépendants.',
    14,
    footerY,
  );

  doc.save(filename);
}
