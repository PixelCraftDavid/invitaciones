'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ThemeId } from '../lib/data';

const palettes: Record<ThemeId, string[]> = {
  wedding: ['#d7c5a0', '#ece4d2', '#a29572'],
  table: ['#f5bfd2', '#e8446b', '#fff0d9', '#b65577', '#edbb7d'],
  party: ['#fc65ad', '#d9f784', '#9d80ff', '#f6bb63', '#fbecf7'],
  orbit: ['#f1f49d', '#ffb9c4', '#a6c4ff', '#faf3da', '#ffca75'],
};

/** A bounded, event-driven celebration. CSS owns every frame. */
export function RSVPCelebration({ sequence, theme, enabled }: { sequence: number; theme: ThemeId; enabled: boolean }) {
  const [active, setActive] = useState(false);
  const playedSequence = useRef(0);
  useEffect(() => {
    if (sequence === playedSequence.current) { setActive(false); return; }
    playedSequence.current = sequence;
    if (!sequence || !enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) { setActive(false); return; }
    setActive(true);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => setActive(false);
    const onVisibility = () => { if (document.hidden) stop(); };
    media.addEventListener('change', stop);
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setTimeout(stop, 6800);
    return () => { clearTimeout(timer); media.removeEventListener('change', stop); document.removeEventListener('visibilitychange', onVisibility); };
  }, [sequence, enabled]);
  if (!active) return null;
  const colors = palettes[theme];
  return <div key={sequence} className="rsvp-fireworks" aria-hidden="true">
    {(['left', 'right'] as const).map(side => <div className={`confetti-cannon cannon-${side}`} key={side}>{Array.from({ length: 26 }, (_, i) => {
      const direction = side === 'left' ? 1 : -1;
      return <i className={`confetti-piece confetti-${i % 3}`} key={i} style={{ backgroundColor: colors[i % colors.length], '--peak-x': `${direction * (14 + i * 13 % 43)}vw`, '--end-x': `${direction * (6 + i * 17 % 65)}vw`, '--peak-y': `${-(20 + i * 7 % 38)}vh`, '--fall-y': `${30 + i * 9 % 60}vh`, '--turn': `${direction * (400 + i * 61)}deg`, animationDuration: `${2.7 + i % 7 * .16}s`, animationDelay: `${i % 8 * .035}s` } as CSSProperties}/>;
    })}</div>)}
    <div className="balloon-release">{Array.from({ length: 7 }, (_, i) => <div className="rsvp-balloon" key={i} style={{ left: `${6 + i * 14}%`, '--balloon-color': colors[i % colors.length], '--sway': `${i % 2 ? -65 : 65}px`, animationDuration: `${4.4 + i % 3 * .45}s`, animationDelay: `${.45 + i * .12}s` } as CSSProperties}><div className="balloon-body"><span/></div><svg viewBox="0 0 40 130" fill="none"><path d="M20 0C-7 34 49 66 19 98c-7 10-9 19-6 31"/></svg></div>)}</div>
  </div>;
}
