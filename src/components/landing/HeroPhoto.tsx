'use client';

import { useEffect, useRef, useState } from 'react';

interface InteractiveParticle {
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

const IMAGE_SRC = '/images/hero-ai.jpg';
const OBJECT_POS_Y = 0.42;

// 6 pre-computed monochrome shade buckets -> only 6 fillStyle calls per frame instead of 15,000+
const SHADE_PALETTE = [
  'rgba(115,115,115,0.34)',
  'rgba(145,145,145,0.48)',
  'rgba(175,175,175,0.62)',
  'rgba(205,205,205,0.75)',
  'rgba(232,232,232,0.88)',
  'rgba(255,255,255,0.98)',
] as const;

export function HeroPhoto() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
    let isVisible = true;
    let width = 0;
    let height = 0;
    let heroHeight = 0;
    let destroyed = false;

    // Interactive Hero particles grouped into 6 shade buckets
    let buckets: InteractiveParticle[][] = SHADE_PALETTE.map(() => []);
    // Offscreen bitmap caching the static particles below the Hero (drawn ONCE, blitted in 1 call)
    let staticLayer: HTMLCanvasElement | null = null;

    const pointer = {
      active: false,
      x: -9999,
      y: -9999,
    };

    const img = new window.Image();
    img.decoding = 'async';
    img.src = IMAGE_SRC;

    const drawAll = () => {
      ctx.clearRect(0, 0, width, height);
      if (staticLayer) {
        ctx.drawImage(staticLayer, 0, 0, width, height);
      }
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

      const radius = width < 640 ? 95 : 135;
      const radiusSq = radius * radius;
      const px = pointer.x;
      const py = pointer.y;
      const active = pointer.active;

      let anyMoving = false;

      // Clear only the interactive Hero band (static lower section doesn't even need redrawing unless resized)
      ctx.clearRect(0, 0, width, heroHeight + 4);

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
              const force = (1 - dist / radius) * 9.5 * p.scatter;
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
        // Sleep completely at 0% CPU once all particles have reassembled
        stopLoop();
      }
    };

    const wakeLoop = () => {
      if (!isRunning && isVisible && !document.hidden && !destroyed) {
        isRunning = true;
        animationId = window.requestAnimationFrame(render);
      }
    };

    const buildParticles = () => {
      if (destroyed || !img.complete || !img.naturalWidth) return;

      stopLoop();

      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));

      const heroEl = document.getElementById('hero-section');
      heroHeight = heroEl
        ? Math.floor(heroEl.getBoundingClientRect().height)
        : height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = width * height;
      const step = area > 2_000_000 ? 6 : area > 1_100_000 ? 5 : 4;

      // Sample on a downscaled offscreen grid (step x smaller) -> ~25x faster getImageData
      const sampleW = Math.max(1, Math.ceil(width / step));
      const sampleH = Math.max(1, Math.ceil(height / step));
      const offscreen = document.createElement('canvas');
      offscreen.width = sampleW;
      offscreen.height = sampleH;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = width / height;
      let drawW: number;
      let drawH: number;
      let offsetX: number;
      let offsetY: number;

      if (boxRatio > imgRatio) {
        drawW = width;
        drawH = width / imgRatio;
        offsetX = 0;
        const idealOffsetY = heroHeight * 0.5 - drawH * OBJECT_POS_Y;
        offsetY = Math.min(0, Math.max(height - drawH, idealOffsetY));
      } else {
        drawH = height;
        drawW = height * imgRatio;
        offsetX = (width - drawW) * 0.5;
        offsetY = 0;
      }

      offCtx.fillStyle = '#000000';
      offCtx.fillRect(0, 0, sampleW, sampleH);
      offCtx.drawImage(
        img,
        offsetX / step,
        offsetY / step,
        drawW / step,
        drawH / step,
      );

      const { data } = offCtx.getImageData(0, 0, sampleW, sampleH);

      // Prepare static offscreen bitmap for the non-interactive Benefits band below Hero
      const nextStatic = document.createElement('canvas');
      nextStatic.width = Math.floor(width * dpr);
      nextStatic.height = Math.floor(height * dpr);
      const staticCtx = nextStatic.getContext('2d');
      if (staticCtx) {
        staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const nextBuckets: InteractiveParticle[][] = SHADE_PALETTE.map(() => []);
      const staticBuckets: { x: number; y: number; size: number }[][] =
        SHADE_PALETTE.map(() => []);

      for (let sy = 0; sy < sampleH; sy++) {
        const y = sy * step;
        for (let sx = 0; sx < sampleW; sx++) {
          const idx = (sy * sampleW + sx) * 4;
          const luma =
            0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];

          if (luma < 20) continue;

          const x = sx * step;
          const norm = Math.min(1, (luma - 20) / 220);
          const bucketIdx = Math.min(
            SHADE_PALETTE.length - 1,
            Math.floor(norm * SHADE_PALETTE.length),
          );
          const size = Math.max(1.25, step * (0.38 + norm * 0.34));

          if (y <= heroHeight) {
            nextBuckets[bucketIdx].push({
              homeX: x,
              homeY: y,
              x,
              y,
              vx: 0,
              vy: 0,
              size,
              scatter: 0.75 + Math.random() * 0.6,
              ease: 0.065 + Math.random() * 0.03,
            });
          } else {
            staticBuckets[bucketIdx].push({ x, y, size });
          }
        }
      }

      if (staticCtx) {
        for (let b = 0; b < staticBuckets.length; b++) {
          const list = staticBuckets[b];
          if (list.length === 0) continue;
          staticCtx.fillStyle = SHADE_PALETTE[b];
          for (let i = 0; i < list.length; i++) {
            const p = list[i];
            staticCtx.fillRect(p.x, p.y, p.size, p.size);
          }
        }
      }

      buckets = nextBuckets;
      staticLayer = nextStatic;
      drawAll();
      setCanvasReady(true);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (x < 0 || x > rect.width || y < 0 || y > heroHeight) {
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
        isVisible = entry?.isIntersecting ?? true;
        if (!isVisible) stopLoop();
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(buildParticles, 180);
    });
    resizeObserver.observe(container);

    if (img.complete && img.naturalWidth > 0) {
      buildParticles();
    } else {
      img.onload = buildParticles;
    }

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
  }, []);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`absolute inset-0 h-full w-full transition-opacity duration-200 ${
          canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="absolute inset-0 bg-black/25" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 to-transparent" />
    </div>
  );
}
