'use client';

import { useState } from 'react';
import type { ThemeId } from '../lib/data';

export function GardenBranch({ className = '' }: { className?: string }) {
  return <svg className={`garden-branch ${className}`} viewBox="0 0 240 420" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="1.4"><path d="M27 409C91 341 155 200 145 52M73 349C62 299 43 242 28 223M104 292C162 274 198 236 219 194M127 217C90 183 62 147 50 107M144 142C173 118 196 90 206 58"/><g className="garden-leaves"><path d="M77 341C24 342 34 304 46 293C69 295 81 318 77 341ZM61 297C16 288 19 257 29 247C48 255 62 276 61 297ZM105 289C166 292 177 266 175 250C140 249 118 269 105 289ZM156 263C204 268 226 242 216 223C185 225 164 245 156 263ZM126 213C80 217 64 188 72 171C108 174 117 194 126 213ZM91 170C47 166 34 138 46 124C76 132 89 151 91 170ZM145 140C197 147 216 121 206 104C174 108 158 125 145 140ZM175 113C212 103 225 77 212 62C187 78 177 95 175 113Z" fill="currentColor" fillOpacity=".1"/></g></g><g className="garden-blossom" transform="translate(139 47)"><path d="M0 0C-55-37-44-73-18-65C-10-100 29-100 27-61C64-66 64-31 25-20C65 12 33 37 10 12C-18 50-45 17 0 0Z" fill="#b27874" fillOpacity=".65" stroke="currentColor"/><circle r="9" fill="#c4a060"/><path d="M-8 0h16M0-8v16" stroke="#f4ead4"/></g></svg>;
}

export function ParticleField({ theme }: { theme: ThemeId }) {
  return <div className={`particle-field particles-${theme}`} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 8) % 100}%`, top: `${(i * 23 + 10) % 100}%`, animationDelay: `${-i * .7}s`, animationDuration: `${7 + i % 5}s` }}>{theme === 'orbit' ? '✦' : theme === 'table' ? '·' : i % 2 ? '✧' : '•'}</i>)}</div>;
}

export function ThemeInterlude({ theme, name }: { theme: ThemeId; name: string }) {
  const [burst, setBurst] = useState(0);
  const copy = {
    table: { label: 'UN BRINDIS POR TODO LO QUE VIENE', title: 'Que la vida nos encuentre celebrando.', action: 'Brindar', hint: 'Toca las copas y pide un deseo.' },
    party: { label: 'THIS IS YOUR NIGHT', title: 'La mejor playlist somos nosotros.', action: 'Celebrar', hint: 'Toca el disco. Que empiece la fiesta.' },
    orbit: { label: `MISIÓN ${name.toLocaleUpperCase()}`, title: 'Nuestro destino: pasarlo increíble.', action: 'Despegar', hint: 'Toca el cohete. ¡Vamos a las estrellas!' },
  }[theme==='wedding'?'table':theme];
  return <section className={`theme-interlude interlude-${theme}`}>
    <ParticleField theme={theme}/>
    <button className="celebration-object assembly-piece" onClick={() => setBurst(n => n + 1)} aria-label={copy.action}>
      {theme === 'table' ? <svg className="toast-object ambient-drift" viewBox="0 0 400 290" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><g className="toast-left"><path d="M85 45h87l-8 72c-4 43-65 43-71 0z"/><path d="M128 151v93m-32 0h64"/><path d="M97 102h63l-3 18c-7 28-49 28-55 0Z" fill="#d5b076" stroke="none"/></g><g className="toast-right"><path d="M229 45h87l-8 72c-4 43-65 43-71 0z"/><path d="M272 151v93m-32 0h64"/><path d="M241 102h63l-3 18c-7 28-49 28-55 0Z" fill="#d5b076" stroke="none"/></g><path d="M186 50l10 16m24-16-9 16m-8-31v23"/></g></svg> : theme === 'party' ? <div className="vinyl-object ambient-drift"><span className="vinyl-center"/><small>BUENAS VIBRAS<br/>LADO A · TU NOCHE</small><i/></div> : <svg className="rocket-object ambient-drift" viewBox="0 0 300 300" fill="none" aria-hidden="true"><circle cx="150" cy="150" r="116" stroke="currentColor" strokeDasharray="4 14"/><circle cx="150" cy="150" r="88" stroke="currentColor" opacity=".25"/><g transform="rotate(28 150 150)"><path d="M150 38C103 86 109 158 120 201h60c11-43 17-115-30-163Z" fill="#f4e4bf" stroke="#e6b773" strokeWidth="2"/><circle cx="150" cy="119" r="23" fill="#1d4052" stroke="#e6b773" strokeWidth="6"/><path d="M120 168l-34 42 40-10m54-32 34 42-40-10" fill="#c97251"/><path d="M134 210l16 47 16-47" fill="#e9b877"/><path d="M143 209l7 30 7-30" fill="#fff4d6"/></g><path d="M47 46l5 10 11 3-11 4-5 11-4-11-11-4 11-3Z" fill="#e9b877"/></svg>}
      {burst > 0 && <span className="celebration-burst" key={burst} aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--burst-x': `${Math.cos(i * Math.PI / 9) * 160}px`, '--burst-y': `${Math.sin(i * Math.PI / 9) * 130}px`, '--burst-r': `${i * 47}deg` } as React.CSSProperties}>✦</i>)}</span>}
    </button>
    <h3 className="assembly-piece">{copy.title}</h3><p className="interlude-hint">{burst ? '¡Por las mejores historias!' : copy.hint}</p><span className="sr-only" role="status">{burst ? '¡A celebrar!' : ''}</span>
    {theme === 'party' && <div className="party-marquee" aria-hidden="true"><div><span>GOOD PEOPLE · GREAT MEMORIES · LET’S CELEBRATE · </span><span>GOOD PEOPLE · GREAT MEMORIES · LET’S CELEBRATE · </span></div></div>}
  </section>;
}
