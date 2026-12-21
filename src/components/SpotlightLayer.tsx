import React, { useEffect, useRef } from 'react';

/**
 * Single throttled pointer tracker updating CSS custom properties (--mx, --my)
 * and a whisper-subtle 3D tilt (<= 3deg) on interactive glass cards without
 * triggering React re-renders.
 */
export const SpotlightLayer: React.FC = () => {
  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    let rafId = 0;
    let lastEvent: PointerEvent | null = null;
    let activeCard: HTMLElement | null = null;

    const resetCard = (card: HTMLElement) => {
      card.style.setProperty('--spot-opacity', '0');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    };

    const update = () => {
      rafId = 0;
      const e = lastEvent;
      if (!e) return;

      const target =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('.glass-surface-interactive, .glass-panel')
          : null;

      if (activeCard && activeCard !== target) {
        resetCard(activeCard);
        activeCard = null;
      }

      if (target) {
        const rect = target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        target.style.setProperty('--mx', `${x.toFixed(1)}px`);
        target.style.setProperty('--my', `${y.toFixed(1)}px`);
        target.style.setProperty('--spot-opacity', '1');

        if (target.classList.contains('glass-surface-interactive') && rect.width > 0 && rect.height > 0) {
          const nx = (x / rect.width - 0.5) * 2; // -1..1
          const ny = (y / rect.height - 0.5) * 2;
          target.style.setProperty('--tilt-y', `${(nx * 2.8).toFixed(2)}deg`);
          target.style.setProperty('--tilt-x', `${(-ny * 2.4).toFixed(2)}deg`);
        }

        activeCard = target;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onPointerLeave = () => {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (activeCard) resetCard(activeCard);
    };
  }, []);

  return null;
};

/**
 * Razor-thin scroll progress hairline fixed at the top of the viewport.
 * Pure compositor scaleX transform updated via rAF (zero React re-renders).
 */
export const ScrollProgressRail: React.FC = () => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-teal-500 via-[#36D6D0] to-amber-500 dark:from-[#36D6D0] dark:via-[#89F3EE] dark:to-[#E4C98F] shadow-[0_0_10px_rgba(54,214,208,0.55)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
