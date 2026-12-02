'use client';
import { useEffect, useRef } from 'react';
import type { ThemeId } from '../lib/data';

/** Decorative orbital light. Its work stops outside the viewport. */
export function Atmosphere({ theme, enabled }: { theme: ThemeId; enabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; const context = canvas?.getContext('2d'); if (!canvas || !context) return;
    let width = 1, height = 1, frame = 0, visible = true, phase = 0, previous = 0;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const colors = theme === 'party' ? ['#d9f784', '#cf87ff', '#fc76b5'] : theme === 'table' ? ['#f5bfd2', '#f7d08b', '#e88b9d'] : ['#f3f6a5', '#faf0dd', '#a9c3ff'];
    const draw = (time = 0) => {
      const animate = enabled && !media.matches && visible && !document.hidden;
      if (animate && time - previous < (width < 600 ? 32 : 16)) { frame = requestAnimationFrame(draw); return; }
      phase += animate ? .0028 : 0; previous = time;
      context.clearRect(0, 0, width, height);
      const count = width < 600 ? 52 : 96;
      for (let i = 0; i < count; i++) {
        const angle = i * 2.39996 + phase * (i % 2 ? 1 : -1);
        const radius = .26 + (i % 7) * .027;
        const x = width * (.56 + Math.cos(angle) * radius);
        const y = height * (.49 + Math.sin(angle) * radius * .88 + Math.sin(phase * 2 + i) * .016);
        const size = i % 13 === 0 ? 2.4 : .6 + i % 3 * .35;
        context.globalAlpha = .22 + (Math.sin(angle + phase) + 1) * .22;
        context.fillStyle = colors[i % colors.length]; context.beginPath(); context.arc(x, y, size, 0, Math.PI * 2); context.fill();
      }
      context.globalAlpha = 1;
      if (animate) frame = requestAnimationFrame(draw);
    };
    const sync = () => { cancelAnimationFrame(frame); draw(); };
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width; height = entry.contentRect.height;
      const ratio = Math.min(devicePixelRatio, 1.5); canvas.width = width * ratio; canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0); sync();
    });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    resize.observe(canvas); observer.observe(canvas); media.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); media.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync); };
  }, [theme, enabled]);
  return <canvas className="atmosphere" ref={ref} aria-hidden="true"/>;
}
