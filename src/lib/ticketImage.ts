import { analyzeGrid } from '@/src/lib/kenoMath';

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

export function downloadTicketImage(
  grids: number[][],
  subtitle = 'Préparation combinatoire · Nouveau Keno 56 numéros',
  filename = 'ticket-keno-optimizer.png',
): void {
  if (grids.length === 0) return;

  const displayGrids = grids.slice(0, 12);
  const width = 1080;
  const headerH = 148;
  const rowH = 88;
  const footerH = 88;
  const paddingX = 52;
  const height = headerH + displayGrids.length * rowH + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#080B12');
  bg.addColorStop(0.55, '#0F1829');
  bg.addColorStop(1, '#0A121F');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glows
  const tealGlow = ctx.createRadialGradient(140, 90, 10, 140, 90, 380);
  tealGlow.addColorStop(0, 'rgba(54, 214, 208, 0.22)');
  tealGlow.addColorStop(1, 'rgba(54, 214, 208, 0)');
  ctx.fillStyle = tealGlow;
  ctx.fillRect(0, 0, width, height);

  const goldGlow = ctx.createRadialGradient(width - 120, height - 90, 10, width - 120, height - 90, 360);
  goldGlow.addColorStop(0, 'rgba(216, 189, 131, 0.16)');
  goldGlow.addColorStop(1, 'rgba(216, 189, 131, 0)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, width, height);

  // Outer Glass Frame
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.stroke();

  // Header
  ctx.fillStyle = '#36D6D0';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText('KENO OPTIMIZER · CARNET DE GRILLES', paddingX, 76);

  ctx.fillStyle = '#F4F7FA';
  ctx.font = '700 32px Inter, system-ui, sans-serif';
  ctx.fillText(
    `${displayGrids.length} grille${displayGrids.length > 1 ? 's' : ''} préparée${displayGrids.length > 1 ? 's' : ''}`,
    paddingX,
    114,
  );

  ctx.fillStyle = '#9AA8B8';
  ctx.font = '500 16px Inter, system-ui, sans-serif';
  const dateText = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.textAlign = 'right';
  ctx.fillText(`${subtitle} · ${dateText}`, width - paddingX, 112);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.beginPath();
  ctx.moveTo(paddingX, headerH - 12);
  ctx.lineTo(width - paddingX, headerH - 12);
  ctx.stroke();

  // Rows
  displayGrids.forEach((rawGrid, idx) => {
    const grid = [...rawGrid].sort((a, b) => a - b);
    const info = analyzeGrid(grid);
    const rowY = headerH + idx * rowH;

    drawRoundedRect(ctx, paddingX, rowY + 6, width - paddingX * 2, rowH - 14, 18);
    ctx.fillStyle = 'rgba(23, 38, 58, 0.55)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    // Grid index label
    ctx.fillStyle = '#9AA8B8';
    ctx.font = '700 18px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`#${String(idx + 1).padStart(2, '0')}`, paddingX + 20, rowY + 49);

    // Balls
    const startBallX = paddingX + 94;
    const ballCenterY = rowY + 43;
    const radius = 22;
    const stepX = 56;

    grid.forEach((num, bIdx) => {
      const cx = startBallX + bIdx * stepX;
      const isHighlight = idx === 0;
      const ballGrad = ctx.createRadialGradient(cx - 7, ballCenterY - 8, 3, cx, ballCenterY, radius);
      if (isHighlight) {
        ballGrad.addColorStop(0, '#FFF6DA');
        ballGrad.addColorStop(0.45, '#D8BD83');
        ballGrad.addColorStop(1, '#8B6D2E');
      } else {
        ballGrad.addColorStop(0, '#D4FFFD');
        ballGrad.addColorStop(0.45, '#36D6D0');
        ballGrad.addColorStop(1, '#115E63');
      }

      ctx.beginPath();
      ctx.arc(cx, ballCenterY, radius, 0, Math.PI * 2);
      ctx.fillStyle = ballGrad;
      ctx.fill();

      ctx.lineWidth = 1.2;
      ctx.strokeStyle = isHighlight ? 'rgba(250, 240, 215, 0.55)' : 'rgba(212, 255, 253, 0.45)';
      ctx.stroke();

      ctx.fillStyle = '#080B12';
      ctx.font = '700 18px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num).padStart(2, '0'), cx, ballCenterY + 1);
    });

    // Right metrics
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#D8BD83';
    ctx.font = '600 16px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`Somme ${info.sum}`, width - paddingX - 22, rowY + 39);

    ctx.fillStyle = '#9AA8B8';
    ctx.font = '500 14px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`P/I ${info.evenCount}/${info.oddCount}`, width - paddingX - 22, rowY + 60);
    ctx.textAlign = 'left';
  });

  // Footer
  ctx.fillStyle = '#9AA8B8';
  ctx.font = '500 14px Inter, system-ui, sans-serif';
  ctx.fillText(
    'kenooptimizer.online · Outil indépendant (18+) · Tirages aléatoires, aucun gain garanti.',
    paddingX,
    height - 46,
  );

  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
