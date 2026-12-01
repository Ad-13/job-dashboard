import createGlobe from 'cobe';
import { useEffect, useRef } from 'react';
import type { Vacancy } from '@/entities/vacancy';
import { HOME, placeOf } from './geo';
import styles from './JobGlobe.module.css';

type Rgb = [number, number, number];

/** Reads a hex colour token (#rrggbb) from CSS as cobe's 0..1 RGB. */
function tokenRgb(name: string, fallback: Rgb): Rgb {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) return fallback;
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// Faces the globe towards western Germany (cobe rotates by phi around the axis).
const PHI = Math.PI - ((6.5 * Math.PI) / 180 - Math.PI / 2);

/**
 * A WebGL globe (cobe, ~5 kB) with a marker per vacancy and arcs from home (Kleve).
 * It sways gently instead of spinning, so Europe stays in view; no motion with reduced-motion.
 */
export function JobGlobe({ vacancies }: { vacancies: Vacancy[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const places = [
      ...new Map(
        vacancies.flatMap((v) => {
          const p = placeOf(v);
          return p ? [[p.join(','), p] as const] : [];
        }),
      ).values(),
    ];
    const accent = tokenRgb('--globe-accent', [0.18, 0.84, 0.76]);
    const isDark = document.documentElement.dataset.theme !== 'light';
    const size = canvas.offsetWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const globe = createGlobe(canvas, {
      width: size * dpr,
      height: size * dpr,
      devicePixelRatio: dpr,
      phi: PHI,
      theta: 0.32,
      scale: 1,
      dark: isDark ? 1 : 0,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: isDark ? 5 : 1.6,
      baseColor: tokenRgb('--globe-base', isDark ? [0.06, 0.16, 0.17] : [0.92, 0.97, 0.97]),
      markerColor: accent,
      glowColor: tokenRgb('--globe-glow', isDark ? [0.05, 0.3, 0.3] : [0.8, 0.95, 0.94]),
      markers: [
        { location: HOME, size: 0.07, color: [1, 1, 1] },
        ...places.map((location) => ({ location, size: 0.045 })),
      ],
      arcs: places.map((to) => ({ from: HOME, to })),
      arcColor: accent,
      arcWidth: 0.6,
      arcHeight: 0.25,
    });

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      globe.update({ phi: PHI + Math.sin((now - start) / 6000) * 0.25 });
      frame = requestAnimationFrame(tick);
    };
    if (!still) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      globe.destroy();
    };
  }, [vacancies]);

  return (
    <div className={styles.wrap} aria-hidden>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
