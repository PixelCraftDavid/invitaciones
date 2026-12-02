'use client';

import { useEffect, useRef, useState } from 'react';
import { getTheme, type Invitation } from '../lib/data';
import { Invite } from './Invitation';
import {useMusic} from './Music';

export function PublicInvitation({ data, motion }: { data: Invitation; motion: boolean }) {
  const [opened, setOpened] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(()=>{ try { setOpened(!!data.id && sessionStorage.getItem(`candela-envelope-${data.id}`)==='opened'); } catch { setOpened(false); } setReady(true); },[data.id]);
  return <div className="public-experience">
    {ready && !opened && <EnvelopeIntro data={data} motion={motion} onReveal={() => { if(data.id) { try { sessionStorage.setItem(`candela-envelope-${data.id}`,'opened'); } catch {} } setOpened(true); window.scrollTo({top:0,behavior:'instant'}); }}/>}
    <Invite data={data} animated motion={motion && opened}/>
  </div>;
}

function EnvelopeIntro({ data, motion, onReveal }: { data: Invitation; motion: boolean; onReveal: () => void }) {
  const music=useMusic();
  const dialog = useRef<HTMLDialogElement>(null);
  const finished = useRef(false);
  const cleanup = useRef<(() => void) | undefined>(undefined);
  const [opening, setOpening] = useState(false);
  const name = data.name.trim() || 'Tu nombre';
  const theme = getTheme(data.theme);
  const monogram = name.split(' ').slice(0, 2).map(word => word[0]).join('');
  const date = new Date(`${data.date}T12:00:00`);
  const dateLabel = Number.isFinite(date.getTime()) ? date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }) : 'Fecha pendiente';
  const label = 'Abrir invitación';

  useEffect(() => {
    finished.current = false;
    setOpening(false);
    const current = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const syncVisibility = () => { if(current) current.dataset.visibility = document.hidden ? 'hidden' : 'visible'; };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    if (current && !current.open) current.showModal();
    current?.querySelector<HTMLButtonElement>('.envelope-trigger')?.focus({ preventScroll: true });
    return () => { finished.current = true; cleanup.current?.(); current?.close(); document.body.style.overflow = previousOverflow; document.removeEventListener('visibilitychange', syncVisibility); };
  }, []);

  function reveal() {
    if (finished.current) return;
    finished.current = true;
    dialog.current?.close();
    onReveal();
    requestAnimationFrame(() => document.getElementById('invitation-heading')?.focus({ preventScroll: true }));
  }

  async function open() {
    if (opening) return;
    if(data.customMusic&&music?.id==='custom')void music.start();
    if (!motion || matchMedia('(prefers-reduced-motion: reduce)').matches) { reveal(); return; }
    setOpening(true);
    try {
      const { gsap } = await import('gsap');
      if (finished.current || !dialog.current) return;
      const context = gsap.context(() => {
        gsap.timeline({ onComplete: reveal })
          .to('.envelope-seal', { scale: .6, rotation: 24, opacity: 0, duration: .2 })
          .to('.envelope-flap', { rotationX: -175, duration: .6, ease: 'power2.inOut' }, .14)
          .to('.envelope-letter', { yPercent: -75, rotation: -3, duration: .8, ease: 'power3.inOut' }, .43)
          .to('.envelope-packet', { y: 65, scale: .94, rotation: 0, duration: .8, ease: 'power2.inOut' }, .43)
          .to('.intro-heading, .intro-details, .envelope-trigger', { opacity: 0, y: -12, duration: .25 }, .95)
          .to(dialog.current, { opacity: 0, duration: .35 }, 1.3);
      }, dialog.current);
      cleanup.current = () => context.revert();
    } catch { reveal(); }
  }

  return <dialog ref={dialog} className={`envelope-intro ${data.theme} ${opening ? 'is-opening' : ''}`} aria-labelledby="envelope-heading" onCancel={event => { event.preventDefault(); reveal(); }} data-live={motion}>
    <img className="intro-image" src={theme.art} alt="" width="900" height="1350" aria-hidden="true"/>
    <div className="intro-heading"><h2 id="envelope-heading">{name}</h2><span>{data.age ? `${data.age} vueltas al sol` : 'Una nueva vuelta al sol'}</span></div>
    <div className="envelope-stage">
      <div className="envelope-shadow"/>
      <div className="envelope-packet">
        <div className="envelope-back"/>
        <div className="envelope-letter" aria-hidden="true"><span>{theme.name}</span><strong>{name}</strong><em>{dateLabel} · {data.time} h</em></div>
        <div className="envelope-fold fold-left"/><div className="envelope-fold fold-right"/><div className="envelope-front"/>
        <div className="envelope-flap"/>
        <span className="envelope-seal" aria-hidden="true"><span>{monogram}</span></span>
        <span className="envelope-postmark" aria-hidden="true">{data.theme === 'party' ? <>PASE A<br/>LA FIESTA</> : <>PARA TI<br/>CON CARIÑO</>}</span>
      </div>
      <button className="envelope-trigger" onClick={() => void open()} disabled={opening} autoFocus aria-label={`${label} de ${name}`} aria-busy={opening}><span>{label}</span></button>
    </div>
    <div className="intro-details"><span>{dateLabel}</span><span>{data.time} h</span><span>{data.place}</span><small>Demostración local</small></div>
  </dialog>;
}
