import { DECADE_RANGES, KENO_DRAW_SIZE, KENO_MAX_NUMBER } from '@/src/lib/kenoMath';
import type {
  CsvImportError,
  CsvImportReport,
  KenoDraw,
  NumberStat,
  PairStat,
  PeriodStats,
  StatsPeriod,
} from '@/src/types/keno';

function parseDateIso(rawDate: string): string | null {
  const trimmed = rawDate.trim();
  if (!trimmed) return null;

  // YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (isValidCalendarDate(y, m, d)) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return null;
  }

  // YYYYMMDD (used in some FDJ archives)
  const compactMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(trimmed);
  if (compactMatch) {
    const y = Number(compactMatch[1]);
    const m = Number(compactMatch[2]);
    const d = Number(compactMatch[3]);
    if (isValidCalendarDate(y, m, d)) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return null;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const frMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (frMatch) {
    const d = Number(frMatch[1]);
    const m = Number(frMatch[2]);
    const y = Number(frMatch[3]);
    if (isValidCalendarDate(y, m, d)) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return null;
  }

  return null;
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1990 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function parseMultiplier(raw: string | undefined): number | null {
  if (!raw || !raw.trim()) return 1;
  const cleaned = raw.trim().toLowerCase().replace(/^x/, '');
  const val = Number(cleaned);
  if ([1, 2, 3, 5].includes(val)) return val;
  return null;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

interface ColumnMapping {
  dateIdx: number;
  ballIndices: number[];
  multiplierIdx: number | null;
  drawLabelIdx: number | null;
  extraBallIndices: number[];
}

function detectHeaderMapping(headerCells: string[]): ColumnMapping | null {
  const norm = headerCells.map((h) => h.trim().toLowerCase());
  const dateIdx = norm.findIndex((h) => h === 'date' || h === 'date_de_tirage' || h === 'date_tirage');
  if (dateIdx === -1) return null;

  const ballIndices: number[] = [];
  for (let k = 1; k <= KENO_DRAW_SIZE; k++) {
    const idx = norm.findIndex(
      (h) => h === `n${k}` || h === `boule${k}` || h === `boule_${k}`,
    );
    if (idx === -1) return null;
    ballIndices.push(idx);
  }

  // Detect if file belongs to older 20-ball Keno archives
  const extraBallIndices: number[] = [];
  for (let k = KENO_DRAW_SIZE + 1; k <= 20; k++) {
    const idx = norm.findIndex(
      (h) => h === `n${k}` || h === `boule${k}` || h === `boule_${k}`,
    );
    if (idx !== -1) extraBallIndices.push(idx);
  }

  const multIdx = norm.findIndex(
    (h) => h === 'multiplicateur' || h === 'numero_multiplicateur' || h === 'mult',
  );
  const labelIdx = norm.findIndex(
    (h) => h === 'tirage' || h === 'heure_de_tirage' || h === 'moment_tirage',
  );

  return {
    dateIdx,
    ballIndices,
    multiplierIdx: multIdx !== -1 ? multIdx : null,
    drawLabelIdx: labelIdx !== -1 ? labelIdx : null,
    extraBallIndices,
  };
}

export function parseKenoCsv(
  csvText: string,
  existingDraws: KenoDraw[],
): { newDraws: KenoDraw[]; report: CsvImportReport } {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const errors: CsvImportError[] = [];
  const newDraws: KenoDraw[] = [];
  let duplicateCount = 0;

  if (lines.length === 0) {
    return {
      newDraws: [],
      report: {
        totalLines: 0,
        acceptedCount: 0,
        rejectedCount: 0,
        duplicateCount: 0,
        errors: [{ line: 1, raw: '', reason: 'Le fichier CSV est vide.' }],
      },
    };
  }

  // Detect delimiter from first line
  const firstLine = lines[0];
  const semiCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = semiCount >= commaCount ? ';' : ',';

  const existingKeys = new Set(
    existingDraws.map((d) => `${d.date}|${d.drawLabel.toLowerCase()}|${d.numbers.join('-')}`),
  );
  const batchKeys = new Set<string>();

  let startIndex = 0;
  const firstCells = splitCsvLine(firstLine, delimiter);
  const headerMapping = detectHeaderMapping(firstCells);
  const looksLikeHeader =
    headerMapping !== null ||
    (firstCells.length > 0 &&
      (/date/i.test(firstCells[0]) || (firstCells[1] && /^(n1|boule_?1)$/i.test(firstCells[1]))));
  if (looksLikeHeader) {
    startIndex = 1;
  }

  const mapping: ColumnMapping = headerMapping ?? {
    dateIdx: 0,
    ballIndices: Array.from({ length: KENO_DRAW_SIZE }, (_, idx) => idx + 1),
    multiplierIdx: 17,
    drawLabelIdx: 18,
    extraBallIndices: [],
  };

  const totalDataLines = lines.length - startIndex;

  for (let i = startIndex; i < lines.length; i++) {
    const lineNum = i + 1;
    const raw = lines[i];
    const cells = splitCsvLine(raw, delimiter);

    const maxNeededIdx = Math.max(mapping.dateIdx, ...mapping.ballIndices);
    if (cells.length <= maxNeededIdx) {
      errors.push({
        line: lineNum,
        raw: raw.slice(0, 80),
        reason: `Nombre de colonnes insuffisant (${cells.length} trouvées, minimum 17 requis : Date + N1 à N16, idéalement 19 avec Multiplicateur et Tirage).`,
      });
      continue;
    }

    // Check if an older 20-number archive row was imported
    if (
      mapping.extraBallIndices.length > 0 &&
      mapping.extraBallIndices.some((idx) => (cells[idx] ?? '').trim() !== '')
    ) {
      errors.push({
        line: lineNum,
        raw: raw.slice(0, 80),
        reason: `Ce tirage contient plus de 16 boules (ancienne formule Keno à 70 numéros). Seule la formule à 56 numéros (16 boules tirées) est prise en charge.`,
      });
      continue;
    }

    const isoDate = parseDateIso(cells[mapping.dateIdx] ?? '');
    if (!isoDate) {
      errors.push({
        line: lineNum,
        raw: raw.slice(0, 80),
        reason: `Date invalide "${cells[mapping.dateIdx] ?? ''}" (formats acceptés : JJ/MM/AAAA, AAAA-MM-JJ ou AAAAMMJJ).`,
      });
      continue;
    }

    const parsedNumbers: number[] = [];
    let numError: string | null = null;
    for (let k = 0; k < mapping.ballIndices.length; k++) {
      const colIdx = mapping.ballIndices[k];
      const rawVal = cells[colIdx];
      const val = Number(rawVal);
      if (!Number.isInteger(val) || val < 1 || val > KENO_MAX_NUMBER) {
        numError = `Numéro invalide en colonne ${colIdx + 1} ("${rawVal}") : doit être un entier entre 1 et 56.`;
        break;
      }
      parsedNumbers.push(val);
    }

    if (numError) {
      errors.push({ line: lineNum, raw: raw.slice(0, 80), reason: numError });
      continue;
    }

    const uniqueSet = new Set(parsedNumbers);
    if (uniqueSet.size !== KENO_DRAW_SIZE) {
      errors.push({
        line: lineNum,
        raw: raw.slice(0, 80),
        reason: `Doublon détecté parmi les 16 numéros tirés.`,
      });
      continue;
    }

    const multRaw =
      mapping.multiplierIdx !== null ? cells[mapping.multiplierIdx] : undefined;
    const multiplier = parseMultiplier(multRaw);
    if (multiplier === null) {
      errors.push({
        line: lineNum,
        raw: raw.slice(0, 80),
        reason: `Multiplicateur invalide "${multRaw}" (attendu : 1, 2, 3, 5 ou x2, x3, x5).`,
      });
      continue;
    }

    const rawLabel =
      mapping.drawLabelIdx !== null ? (cells[mapping.drawLabelIdx] ?? '').trim() : '';
    const drawLabel = rawLabel || '20h';
    const sortedNumbers = [...parsedNumbers].sort((a, b) => a - b);
    const dedupKey = `${isoDate}|${drawLabel.toLowerCase()}|${sortedNumbers.join('-')}`;

    if (existingKeys.has(dedupKey) || batchKeys.has(dedupKey)) {
      duplicateCount++;
      errors.push({
        line: lineNum,
        raw: raw.slice(0, 80),
        reason: `Tirage en doublon (${isoDate}, ${drawLabel}) déjà présent.`,
      });
      continue;
    }

    batchKeys.add(dedupKey);
    newDraws.push({
      id: `${isoDate}-${drawLabel}-${Math.random().toString(36).slice(2, 7)}`,
      date: isoDate,
      numbers: sortedNumbers,
      multiplier,
      drawLabel,
    });
  }

  return {
    newDraws,
    report: {
      totalLines: totalDataLines,
      acceptedCount: newDraws.length,
      rejectedCount: errors.length,
      duplicateCount,
      errors,
    },
  };
}

export function sortDrawsDesc(draws: KenoDraw[]): KenoDraw[] {
  return [...draws].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.drawLabel.localeCompare(a.drawLabel);
  });
}

export function filterDrawsByPeriod(draws: KenoDraw[], period: StatsPeriod): KenoDraw[] {
  const sorted = sortDrawsDesc(draws);
  if (sorted.length === 0) return [];

  if (period === '30') return sorted.slice(0, 30);
  if (period === '50') return sorted.slice(0, 50);
  if (period === '100') return sorted.slice(0, 100);

  const latestDate = new Date(sorted[0].date + 'T00:00:00Z');
  if (period === '12m') {
    const cutoff = new Date(latestDate);
    cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return sorted.filter((d) => d.date >= cutoffStr);
  }
  if (period === 'year') {
    const targetYear = sorted[0].date.slice(0, 4);
    return sorted.filter((d) => d.date.startsWith(targetYear));
  }

  return sorted;
}

export function computePeriodStats(draws: KenoDraw[]): PeriodStats {
  const sortedDesc = sortDrawsDesc(draws);
  const totalDraws = sortedDesc.length;

  const counts = new Array<number>(KENO_MAX_NUMBER + 1).fill(0);
  const lastSeenIndex = new Array<number | null>(KENO_MAX_NUMBER + 1).fill(null);
  const lastSeenDate = new Array<string | null>(KENO_MAX_NUMBER + 1).fill(null);

  const decadeCounts = [0, 0, 0, 0, 0, 0];
  let evenTotal = 0;
  let oddTotal = 0;
  let sumTotal = 0;
  let minSum = totalDraws > 0 ? Infinity : 0;
  let maxSum = 0;
  let totalConsecutivePairs = 0;

  const pairCounts = new Map<string, number>();

  sortedDesc.forEach((draw, drawIdx) => {
    let drawSum = 0;
    let drawConsecutive = 0;

    for (let i = 0; i < draw.numbers.length; i++) {
      const n = draw.numbers[i];
      counts[n]++;
      if (lastSeenIndex[n] === null) {
        lastSeenIndex[n] = drawIdx;
        lastSeenDate[n] = draw.date;
      }
      drawSum += n;
      if (n % 2 === 0) evenTotal++;
      else oddTotal++;

      if (n <= 9) decadeCounts[0]++;
      else if (n <= 19) decadeCounts[1]++;
      else if (n <= 29) decadeCounts[2]++;
      else if (n <= 39) decadeCounts[3]++;
      else if (n <= 49) decadeCounts[4]++;
      else decadeCounts[5]++;

      if (i > 0 && draw.numbers[i] - draw.numbers[i - 1] === 1) {
        drawConsecutive++;
      }

      for (let j = i + 1; j < draw.numbers.length; j++) {
        const key = `${n}-${draw.numbers[j]}`;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }
    }

    sumTotal += drawSum;
    if (drawSum < minSum) minSum = drawSum;
    if (drawSum > maxSum) maxSum = drawSum;
    totalConsecutivePairs += drawConsecutive;
  });

  const rawStats: Omit<NumberStat, 'rank'>[] = [];
  for (let n = 1; n <= KENO_MAX_NUMBER; n++) {
    rawStats.push({
      num: n,
      count: counts[n],
      percentage: totalDraws > 0 ? (counts[n] / totalDraws) * 100 : 0,
      lastSeenDrawsAgo: lastSeenIndex[n],
      lastSeenDate: lastSeenDate[n],
    });
  }

  const rankedOrder = [...rawStats].sort((a, b) => b.count - a.count || a.num - b.num);
  const rankMap = new Map<number, number>();
  rankedOrder.forEach((item, idx) => rankMap.set(item.num, idx + 1));

  const numberStats: NumberStat[] = rawStats.map((item) => ({
    ...item,
    rank: rankMap.get(item.num) ?? 56,
  }));

  const totalBallsDrawn = totalDraws * KENO_DRAW_SIZE;
  const decades = DECADE_RANGES.map((d, idx) => ({
    label: d.label,
    count: decadeCounts[idx],
    percentage: totalBallsDrawn > 0 ? (decadeCounts[idx] / totalBallsDrawn) * 100 : 0,
  }));

  const topPairs: PairStat[] = [...pairCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([key, count]) => {
      const [aStr, bStr] = key.split('-');
      return {
        a: Number(aStr),
        b: Number(bStr),
        count,
        percentage: totalDraws > 0 ? (count / totalDraws) * 100 : 0,
      };
    });

  // Chronological timeline (oldest -> newest)
  const chronological = [...sortedDesc].reverse();
  const timeline = chronological.map((draw) => {
    const sum = draw.numbers.reduce((acc, n) => acc + n, 0);
    const evenCount = draw.numbers.filter((n) => n % 2 === 0).length;
    let consecutivePairs = 0;
    for (let i = 1; i < draw.numbers.length; i++) {
      if (draw.numbers[i] - draw.numbers[i - 1] === 1) consecutivePairs++;
    }
    return {
      date: draw.date,
      sum,
      evenCount,
      consecutivePairs,
    };
  });

  return {
    totalDraws,
    numberStats,
    decades,
    evenTotal,
    oddTotal,
    avgSum: totalDraws > 0 ? sumTotal / totalDraws : 0,
    minSum: totalDraws > 0 ? minSum : 0,
    maxSum: totalDraws > 0 ? maxSum : 0,
    avgConsecutivePairs: totalDraws > 0 ? totalConsecutivePairs / totalDraws : 0,
    topPairs,
    timeline,
  };
}

export const CSV_TEMPLATE_HEADERS = [
  'Date',
  'N1',
  'N2',
  'N3',
  'N4',
  'N5',
  'N6',
  'N7',
  'N8',
  'N9',
  'N10',
  'N11',
  'N12',
  'N13',
  'N14',
  'N15',
  'N16',
  'Multiplicateur',
  'Tirage',
];
