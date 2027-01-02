'use client';

import { useEffect, useRef, useState } from 'react';

interface TextParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  scatter: number;
  ease: number;
}

const SHADE_PALETTE = [
  'rgba(155,155,155,0.45)',
  'rgba(185,185,185,0.60)',
  'rgba(215,215,215,0.74)',
  'rgba(240,240,240,0.86)',
] as const;

function getMonthYearLabel() {
  const now = new Date();
  const month = new Intl.DateTimeFormat('en-US', { month: 'short' })
    .format(now)
    .toUpperCase();
  return `${month} ${now.getFullYear()}`;
}

export function FooterParticleDate() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [label] = useState(getMonthYearLabel);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationId = 0;
    let isRunning = false;
    let resizeTimer = 0;
    let isVisible = false;
    let hasBuilt = false;
    let width = 0;
    let height = 0;
    let destroyed = false;
    let buckets: TextParticle[][] = SHADE_PALETTE.map(() => []);

    const pointer = {
      active: false,
      x: -9999,
      y: -9999,
    };

    const drawAll = () => {
      ctx.clearRect(0, 0, width, height);
      for (let b = 0; b < buckets.length; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = SHADE_PALETTE[b];
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
    };

    const stopLoop = () => {
      if (animationId) {
        window.cancelAnimationFrame(animationId);
        animationId = 0;
      }
      isRunning = false;
    };

    const render = () => {
      if (destroyed || !isVisible || document.hidden) {
        stopLoop();
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const radius = width < 640 ? 75 : 115;
      const radiusSq = radius * radius;
      const px = pointer.x;
      const py = pointer.y;
      const active = pointer.active;

      let anyMoving = false;

      for (let b = 0; b < buckets.length; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = SHADE_PALETTE[b];

        for (let i = 0; i < list.length; i++) {
          const p = list[i];

          if (active) {
            const dx = p.x - px;
            const dy = p.y - py;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / radius) * 8.5 * p.scatter;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          const diffX = p.homeX - p.x;
          const diffY = p.homeY - p.y;

          if (
            Math.abs(diffX) > 0.12 ||
            Math.abs(diffY) > 0.12 ||
            Math.abs(p.vx) > 0.08 ||
            Math.abs(p.vy) > 0.08
          ) {
            p.vx = (p.vx + diffX * p.ease) * 0.8;
            p.vy = (p.vy + diffY * p.ease) * 0.8;
            p.x += p.vx;
            p.y += p.vy;
            anyMoving = true;
          } else {
            p.x = p.homeX;
            p.y = p.homeY;
            p.vx = 0;
            p.vy = 0;
          }

          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }

      if (anyMoving || active) {
        animationId = window.requestAnimationFrame(render);
      } else {
        stopLoop();
      }
    };

    const wakeLoop = () => {
      if (!reducedMotion && !isRunning && isVisible && !document.hidden && !destroyed) {
        isRunning = true;
        animationId = window.requestAnimationFrame(render);
      }
    };

    const buildParticles = () => {
      if (destroyed) return;
      stopLoop();

      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const step = width > 900 ? 4 : 3;
      const sampleW = Math.max(1, Math.ceil(width / step));
      const sampleH = Math.max(1, Math.ceil(height / step));

      const offscreen = document.createElement('canvas');
      offscreen.width = sampleW;
      offscreen.height = sampleH;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      let fontSize = Math.min(sampleH * 0.78, sampleW * 0.22);
      const fontFamily =
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
      offCtx.font = `800 ${fontSize}px ${fontFamily}`;

      const measured = offCtx.measureText(label).width;
      const maxTextWidth = sampleW * 0.92;
      if (measured > maxTextWidth && measured > 0) {
        fontSize = fontSize * (maxTextWidth / measured);
        offCtx.font = `800 ${fontSize}px ${fontFamily}`;
      }

      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.fillStyle = '#ffffff';
      offCtx.fillText(label, sampleW / 2, sampleH * 0.56);

      const { data } = offCtx.getImageData(0, 0, sampleW, sampleH);
      const nextBuckets: TextParticle[][] = SHADE_PALETTE.map(() => []);

      for (let sy = 0; sy < sampleH; sy++) {
        const y = sy * step;
        const vFactor = 1 - (sy / sampleH) * 0.35;
        for (let sx = 0; sx < sampleW; sx++) {
          const alphaByte = data[(sy * sampleW + sx) * 4 + 3];
          if (alphaByte < 90) continue;

          const x = sx * step;
          const norm = (alphaByte / 255) * vFactor;
          const bucketIdx = Math.min(
            SHADE_PALETTE.length - 1,
            Math.floor(norm * SHADE_PALETTE.length),
          );

          nextBuckets[bucketIdx].push({
            homeX: x,
            homeY: y,
            x,
            y,
            vx: 0,
            vy: 0,
            size: Math.max(1.3, step * (0.4 + norm * 0.2)),
            scatter: 0.75 + Math.random() * 0.65,
            ease: 0.065 + Math.random() * 0.03,
          });
        }
      }

      buckets = nextBuckets;
      hasBuilt = true;
      drawAll();
      setCanvasReady(true);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        pointer.active = false;
        return;
      }

      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      wakeLoop();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? false;
        if (isVisible && !hasBuilt) {
          buildParticles();
        } else if (!isVisible) {
          stopLoop();
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 },
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      if (!hasBuilt) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(buildParticles, 180);
    });
    resizeObserver.observe(container);

    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      destroyed = true;
      stopLoop();
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [label]);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 top-[42%] select-none overflow-hidden sm:top-[38%]"
    >
      <span
        suppressHydrationWarning
        className={`flex h-full w-full items-center justify-center text-7xl font-extrabold tracking-widest text-zinc-700/20 transition-opacity duration-500 sm:text-9xl ${
          canvasReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {label}
      </span>

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black via-black/45 to-transparent" />
    </div>
  );
}
