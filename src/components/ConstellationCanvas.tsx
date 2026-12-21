import React, { useEffect, useRef } from 'react';
import { useKeno } from '@/src/context/KenoContext';
import { KENO_MAX_NUMBER } from '@/src/lib/kenoMath';

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  gold: boolean;
  phase: number;
}

interface RippleWave {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

/**
 * Ambient 60fps HTML5 canvas featuring exactly 56 luminous drifting nodes
 * (representing the 56 Keno numbers). Reacts softly to cursor proximity
 * and empty-space clicks with a harmonic ripple wave.
 */
export const ConstellationCanvas: React.FC = () => {
  const { theme } = useKeno();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const nodes: NodeParticle[] = Array.from({ length: KENO_MAX_NUMBER }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: i % 7 === 0 ? 2.6 : i % 4 === 0 ? 1.9 : 1.35,
      gold: i % 5 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const ripples: RippleWave[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const drawFrame = (time: number, animate: boolean) => {
      const isDark = themeRef.current === 'dark';
      ctx.clearRect(0, 0, width, height);

      const linkDist = width < 768 ? 110 : 148;
      const pointerDist = 175;

      // Update nodes
      if (animate) {
        for (const p of nodes) {
          p.phase += 0.014;
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          else if (p.y > height + 12) p.y = -12;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 18 && dist < pointerDist) {
              const pull = ((pointerDist - dist) / pointerDist) * 0.016;
              p.x += dx * pull;
              p.y += dy * pull;
            }
          }
        }
      }

      // Draw delicate filament connections between nearby nodes
      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * (isDark ? 0.16 : 0.13);
            const useGold = a.gold && b.gold;
            ctx.strokeStyle = isDark
              ? useGold
                ? `rgba(228, 201, 143, ${alpha})`
                : `rgba(54, 214, 208, ${alpha})`
              : useGold
                ? `rgba(180, 83, 9, ${alpha})`
                : `rgba(13, 148, 136, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Cursor light harp threads
        if (pointer.active) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d < pointerDist) {
            const alpha = (1 - d / pointerDist) * (isDark ? 0.36 : 0.24);
            ctx.strokeStyle = isDark
              ? a.gold
                ? `rgba(228, 201, 143, ${alpha})`
                : `rgba(74, 227, 221, ${alpha})`
              : a.gold
                ? `rgba(180, 83, 9, ${alpha})`
                : `rgba(13, 148, 136, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw expanding harmonic click ripples
      if (animate) {
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rw = ripples[i];
          rw.r += 3.2;
          rw.alpha *= 0.962;
          if (rw.alpha < 0.015) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(rw.x, rw.y, rw.r, 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(74, 227, 221, ${rw.alpha})`
            : `rgba(13, 148, 136, ${rw.alpha * 0.78})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          for (const p of nodes) {
            const d = Math.hypot(p.x - rw.x, p.y - rw.y);
            if (Math.abs(d - rw.r) < 16) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r + 2.2, 0, Math.PI * 2);
              ctx.fillStyle = isDark
                ? `rgba(228, 201, 143, ${rw.alpha * 0.75})`
                : `rgba(217, 119, 6, ${rw.alpha * 0.5})`;
              ctx.fill();
            }
          }
        }
      }

      // Draw the 56 crystalline nodes
      for (const p of nodes) {
        const twinkle = 0.72 + Math.sin(p.phase + time * 0.0005) * 0.28;
        const glowRadius = p.r * 3.1;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);

        if (isDark) {
          if (p.gold) {
            grad.addColorStop(0, `rgba(255, 240, 200, ${0.88 * twinkle})`);
            grad.addColorStop(0.35, `rgba(216, 189, 131, ${0.38 * twinkle})`);
            grad.addColorStop(1, 'rgba(216, 189, 131, 0)');
          } else {
            grad.addColorStop(0, `rgba(210, 255, 253, ${0.88 * twinkle})`);
            grad.addColorStop(0.35, `rgba(54, 214, 208, ${0.36 * twinkle})`);
            grad.addColorStop(1, 'rgba(54, 214, 208, 0)');
          }
        } else {
          if (p.gold) {
            grad.addColorStop(0, `rgba(180, 83, 9, ${0.58 * twinkle})`);
            grad.addColorStop(0.45, `rgba(217, 119, 6, ${0.2 * twinkle})`);
            grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
          } else {
            grad.addColorStop(0, `rgba(13, 148, 136, ${0.56 * twinkle})`);
            grad.addColorStop(0.45, `rgba(20, 184, 166, ${0.2 * twinkle})`);
            grad.addColorStop(1, 'rgba(20, 184, 166, 0)');
          }
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawFrame(0, false);
      const onResize = () => {
        resize();
        drawFrame(0, false);
      };
      window.addEventListener('resize', onResize, { passive: true });
      return () => window.removeEventListener('resize', onResize);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target && target.closest('button, a, input, select, textarea, [role="dialog"]')) {
        return;
      }
      if (ripples.length >= 4) ripples.shift();
      ripples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.5 });
    };

    let rafId = 0;
    let paused = false;

    const loop = (t: number) => {
      if (paused) return;
      drawFrame(t, true);
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) {
        paused = true;
        if (rafId) window.cancelAnimationFrame(rafId);
      } else {
        paused = false;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    rafId = window.requestAnimationFrame(loop);

    return () => {
      paused = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90 dark:opacity-100"
    />
  );
};
