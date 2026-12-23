import type { ArenaSimulationResult } from '@/src/lib/arenaEngine';
import { formatNumberFr, getMatchProbabilities } from '@/src/lib/kenoMath';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function downloadArenaCardImage(result: ArenaSimulationResult): void {
  const width = 1080;
  const height = 660;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#080B12');
  bg.addColorStop(0.55, '#10192A');
  bg.addColorStop(1, '#080D17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const glowA = ctx.createRadialGradient(160, 110, 10, 160, 110, 420);
  glowA.addColorStop(0, 'rgba(54, 214, 208, 0.24)');
  glowA.addColorStop(1, 'rgba(54, 214, 208, 0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, width, height);

  const glowB = ctx.createRadialGradient(width - 140, height - 110, 10, width - 140, height - 110, 400);
  glowB.addColorStop(0, 'rgba(216, 189, 131, 0.2)');
  glowB.addColorStop(1, 'rgba(216, 189, 131, 0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.stroke();

  // Header
  ctx.fillStyle = '#36D6D0';
  ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('KENO OPTIMIZER · LABORATOIRE DE DUEL', 58, 78);

  ctx.fillStyle = '#F4F7FA';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  const modeLabel =
    result.mode === 'csv'
      ? `Backtest CSV · ${result.totalDraws.toLocaleString('fr-FR')} tirages`
      : `Duel sur ${result.totalDraws.toLocaleString('fr-FR')} tirages simulés`;
  ctx.fillText(modeLabel, 58, 122);

  // Player balls (classic 4..10) or compact wrapped list (expanded 11..40)
  const startX = 58;
  const ballY = 178;
  if (result.playerGrid.length <= 10) {
    result.playerGrid.forEach((num, idx) => {
      const cx = startX + 24 + idx * 58;
      const grad = ctx.createRadialGradient(cx - 6, ballY - 7, 2, cx, ballY, 22);
      grad.addColorStop(0, '#D4FFFD');
      grad.addColorStop(0.45, '#36D6D0');
      grad.addColorStop(1, '#115E63');
      ctx.beginPath();
      ctx.arc(cx, ballY, 22, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(212,255,253,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#080B12';
      ctx.font = '700 17px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num).padStart(2, '0'), cx, ballY + 1);
    });
  } else {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#36D6D0';
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Combinaison élargie (${result.gridSize} numéros)`, startX, 160);

    ctx.fillStyle = '#F4F7FA';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
    const maxLineW = 640;
    const tokens = result.playerGrid.map((n) => String(n).padStart(2, '0'));
    let line = '';
    let ly = 182;
    for (let i = 0; i < tokens.length; i++) {
      const sep = line ? ' · ' : '';
      const test = line + sep + tokens[i];
      if (ctx.measureText(test).width > maxLineW && line) {
        ctx.fillText(line, startX, ly);
        line = tokens[i];
        ly += 19;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, startX, ly);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#D8BD83';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, monospace';
  const bestProb = getMatchProbabilities(result.gridSize).find(
    (r) => r.matches === result.summaries.player.bestMatch,
  );
  const maxHitsPossible = Math.min(result.gridSize, 16);
  ctx.fillText(
    `Record : ${result.summaries.player.bestMatch}/${maxHitsPossible}${
      bestProb?.oddsOneIn ? ` (1/${formatNumberFr(bestProb.oddsOneIn, 0)})` : ''
    }`,
    width - 58,
    184,
  );
  ctx.textAlign = 'left';

  // Comparison cards (3 strategies)
  const cardTop = 236;
  const cardW = 308;
  const cardH = 166;
  const gap = 20;
  const entries = [
    { data: result.summaries.player, color: '#36D6D0' },
    { data: result.summaries.random, color: '#D8BD83' },
    { data: result.summaries.balanced, color: '#94A3B8' },
  ];

  entries.forEach((item, idx) => {
    const x = 58 + idx * (cardW + gap);
    drawRoundedRect(ctx, x, cardTop, cardW, cardH, 20);
    ctx.fillStyle = 'rgba(23, 38, 58, 0.56)';
    ctx.fill();
    ctx.lineWidth = item.data.key === result.winner ? 2 : 1;
    ctx.strokeStyle =
      item.data.key === result.winner ? item.color : 'rgba(255, 255, 255, 0.1)';
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(item.data.label, x + 22, cardTop + 34);

    ctx.fillStyle = '#F4F7FA';
    ctx.font = '700 32px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`${item.data.totalHits.toLocaleString('fr-FR')} bons`, x + 22, cardTop + 82);

    ctx.fillStyle = '#9AA8B8';
    ctx.font = '500 15px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`Moy. ${formatNumberFr(item.data.avgHits, 2)} / tirage`, x + 22, cardTop + 114);
    ctx.fillText(
      `Record ${item.data.bestMatch}/${maxHitsPossible} · ${item.data.highHitsCount} fois ${result.highThreshold}+`,
      x + 22,
      cardTop + 142,
    );
  });

  // Mini cumulative delta chart
  const chartX = 58;
  const chartY = 434;
  const chartW = width - 116;
  const chartH = 132;
  drawRoundedRect(ctx, chartX, chartY, chartW, chartH, 18);
  ctx.fillStyle = 'rgba(16, 24, 39, 0.65)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.stroke();

  const deltas = result.steps.map((s) => ({
    p: s.playerCumulHits - s.expectedCumulHits,
    r: s.randomCumulHits - s.expectedCumulHits,
    b: s.balancedCumulHits - s.expectedCumulHits,
  }));
  const maxAbs = Math.max(
    4,
    ...deltas.flatMap((d) => [Math.abs(d.p), Math.abs(d.r), Math.abs(d.b)]),
  );
  const midY = chartY + chartH / 2;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(chartX + 18, midY);
  ctx.lineTo(chartX + chartW - 18, midY);
  ctx.stroke();
  ctx.setLineDash([]);

  const drawLine = (picker: (d: { p: number; r: number; b: number }) => number, color: string) => {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    const step = Math.max(1, Math.floor(deltas.length / 240));
    deltas.forEach((d, i) => {
      if (i % step !== 0 && i !== deltas.length - 1) return;
      const px = chartX + 20 + (i / Math.max(1, deltas.length - 1)) * (chartW - 40);
      const py = midY - (picker(d) / maxAbs) * (chartH * 0.4);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };

  drawLine((d) => d.b, '#94A3B8');
  drawLine((d) => d.r, '#D8BD83');
  drawLine((d) => d.p, '#36D6D0');

  ctx.fillStyle = '#9AA8B8';
  ctx.font = '500 13px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    `Écart cumulé à l'espérance théorique (${formatNumberFr(result.expectedAvgHits, 2)} bons/tirage) · Budget théorique : ${result.totalBudget.toLocaleString('fr-FR')} €`,
    chartX + 20,
    chartY + chartH - 12,
  );

  // Footer
  ctx.fillStyle = '#9AA8B8';
  ctx.font = '500 14px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    'kenooptimizer.online · Outil indépendant (18+) · Tirages aléatoires, aucun gain garanti.',
    58,
    height - 46,
  );

  const link = document.createElement('a');
  link.download = `duel-keno-${result.totalDraws}-tirages.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
