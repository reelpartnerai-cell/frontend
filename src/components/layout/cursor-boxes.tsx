'use client';

import { useEffect, useRef } from 'react';

const GAP = 34; // distance between boxes
const RADIUS = 190; // cursor influence radius
const PULL = 0.42; // how far boxes are drawn toward the cursor (fraction of distance, at the centre)
const SPRING = 0.11;
const DAMP = 0.78;

/**
 * Background of small boxes that drift toward the cursor, brighten and spring back.
 * Decorative only: hidden from assistive tech, ignores touch devices and reduced-motion, pauses when idle/hidden.
 */
export function CursorBoxes() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const fine = matchMedia('(pointer: fine)').matches;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine || reduce.matches) return; // static page background only

    let w = 0, h = 0, cols = 0, rows = 0, dpr = 1;
    let ox: Float32Array, oy: Float32Array, vx: Float32Array, vy: Float32Array, glow: Float32Array;
    let mx = -9999, my = -9999;
    let raf = 0;
    let lastMove = 0;

    const setup = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / GAP) + 1;
      rows = Math.ceil(h / GAP) + 1;
      const n = cols * rows;
      ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n); glow = new Float32Array(n);
      draw(true);
    };

    const draw = (staticOnly = false): boolean => {
      const dark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, w, h);
      let moving = false;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const hx = c * GAP, hy = r * GAP;
          let tx = 0, ty = 0, g = 0;
          if (!staticOnly) {
            const dx = mx - hx, dy = my - hy;
            const d = Math.hypot(dx, dy);
            if (d < RADIUS) {
              const f = 1 - d / RADIUS;
              const k = f * f * (3 - 2 * f); // smoothstep
              tx = dx * k * PULL;
              ty = dy * k * PULL;
              g = k;
            }
            vx[i] = (vx[i] + (tx - ox[i]) * SPRING) * DAMP;
            vy[i] = (vy[i] + (ty - oy[i]) * SPRING) * DAMP;
            ox[i] += vx[i];
            oy[i] += vy[i];
            glow[i] += (g - glow[i]) * 0.18;
            if (Math.abs(vx[i]) > 0.02 || Math.abs(vy[i]) > 0.02 || glow[i] > 0.01) moving = true;
          }
          const gl = glow[i];
          const size = 2.2 + gl * 5.5;
          // base: faint brand-violet; near cursor: cyan -> violet -> magenta
          const hue = 200 + gl * 120; // 200 (cyan) -> 320 (magenta)
          const alpha = (dark ? 0.16 : 0.2) + gl * (dark ? 0.7 : 0.6);
          ctx.fillStyle = gl > 0.02 ? `hsla(${hue}, 95%, ${dark ? 66 : 52}%, ${alpha})` : dark ? 'rgba(160,140,255,0.16)' : 'rgba(110,70,230,0.2)';
          ctx.fillRect(hx + ox[i] - size / 2, hy + oy[i] - size / 2, size, size);
        }
      }
      return moving;
    };

    const tick = () => {
      const moving = draw();
      if (moving || performance.now() - lastMove < 1200) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const wake = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now();
      wake();
    };
    const onLeave = () => {
      mx = -9999;
      my = -9999;
      wake();
    };

    setup();
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', setup);
    document.addEventListener('visibilitychange', wake);
    const mq = () => { if (reduce.matches) { cancelAnimationFrame(raf); ctx.clearRect(0, 0, w, h); } };
    reduce.addEventListener('change', mq);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', setup);
      document.removeEventListener('visibilitychange', wake);
      reduce.removeEventListener('change', mq);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 print:hidden" />;
}
