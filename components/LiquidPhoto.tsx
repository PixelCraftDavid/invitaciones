'use client';
import { useId } from 'react';

export function LiquidPhoto({ src, name, decorative = false }: { src: string; name: string; decorative?: boolean }) {
  const id = useId().replace(/:/g, '');
  return <svg className="organic-photo liquid-photo" viewBox="0 0 500 600" role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : `Fotografía de ${name}`} aria-hidden={decorative ? true : undefined}>
    <defs>
      <filter id={`${id}-edge`} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence className="edge-noise" type="fractalNoise" baseFrequency=".018 .028" numOctaves="2" seed="8" result="grain"/><feDisplacementMap className="photo-displacement" in="SourceGraphic" in2="grain" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
      <clipPath id={`${id}-shape`}><path className="liquid-contour" d="M81 23C148 4 192 38 256 19S402 4 444 56S454 192 473 256S473 439 429 518S291 584 218 575S96 595 51 531S14 413 30 336S7 198 35 125S50 39 81 23Z"/></clipPath>
      <radialGradient id={`${id}-clear`}><stop offset="0" stopColor="white"/><stop offset="65%" stopColor="white"/><stop offset="90%" stopColor="black"/></radialGradient>
      <mask id={`${id}-center`}><rect width="500" height="600" fill={`url(#${id}-clear)`}/></mask>
    </defs>
    <g filter={`url(#${id}-edge)`}><image href={src} width="500" height="600" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-shape)`}/></g>
    <image href={src} width="500" height="600" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-shape)`} mask={`url(#${id}-center)`}/>
  </svg>;
}
