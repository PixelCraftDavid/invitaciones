'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Heart, Send } from 'lucide-react';
import { cutoff, getMusic, localRepository as repo, type Invitation, type Response, type ThemeId } from '../lib/data';
import { PublicInvitation } from './EnvelopeIntro';
import { RSVPCelebration } from './RSVPCelebration';
import { MusicDock, MusicProvider } from './Music';
import {firebaseConfigured,readGuestResponseCloud,saveResponseCloud,requireGuestIdentity} from '@/lib/firebase-cloud';

function friendlyDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }) : 'la fecha indicada';
}

export function PublicExperience({ data, onPersonalize, onExit }: { data: Invitation; onPersonalize: (theme: ThemeId) => void; onExit: () => void }) {
  const [motion, setMotion] = useState(true);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [name, setName] = useState('');
  const [companions, setCompanions] = useState(0);
  const [message, setMessage] = useState('');
  const [responseId, setResponseId] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [celebration, setCelebration] = useState(0);
  const [deadlineTick, setDeadlineTick] = useState(0);
  const [atRSVP, setAtRSVP] = useState(false);
  const [atCover, setAtCover] = useState(true);
  const rsvp = useRef<HTMLElement>(null);
  const world = useRef<HTMLElement>(null);
  const result = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!world.current) return;
    const color = getComputedStyle(world.current).getPropertyValue('--invite-bg').trim();
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previousMeta = meta?.content;
    const previousBackground = document.body.style.backgroundColor;
    if (meta) meta.content = color;
    document.body.style.backgroundColor = color;
    return () => { if (meta && previousMeta !== undefined) meta.content = previousMeta; document.body.style.backgroundColor = previousBackground; };
  }, [data.theme]);

  useEffect(() => {
    if (!data.id) return;
    const load=async()=>{try {
      const token = localStorage.getItem(`candela-guest-${data.id}`)||crypto.randomUUID();
      if(firebaseConfigured()){
        const user=await requireGuestIdentity();const previous=await readGuestResponseCloud(data.id,token);
        localStorage.setItem(`candela-guest-${data.id}`,token);setResponseId(token);
        if(previous&&previous.guestUid===user.uid){setDone(true);setAnswer(previous.attending);setName(previous.name);setCompanions(previous.companions);setMessage(previous.message);}
        return;
      }
      const previous = repo.responses(data.id).find(item => item.id === token);
      setResponseId(token || crypto.randomUUID());
      setDone(!!previous); setAnswer(previous?.attending ?? null);
      setName(previous?.name || ''); setCompanions(previous?.companions || 0); setMessage(previous?.message || '');
    } catch (failure) { setError(failure instanceof Error?failure.message:'No pudimos cargar tu respuesta. Comprueba tu conexión.'); }};void load();
  }, [data.id]);

  useEffect(() => {
    const remaining = cutoff(data) - Date.now();
    const refresh = () => setDeadlineTick(value => value + 1);
    const onVisibility = () => { if (!document.hidden) refresh(); };
    const timer = Number.isFinite(remaining) && remaining >= 0 ? setTimeout(refresh, Math.min(remaining + 1, 86400000)) : undefined;
    document.addEventListener('visibilitychange', onVisibility);
    return () => { if (timer !== undefined) clearTimeout(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [data.deadline, data.timezone, deadlineTick]);

  useEffect(() => {
    if (!rsvp.current) return;
    const cover = document.querySelector('.invitation-cover');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.target === rsvp.current) setAtRSVP(entry.isIntersecting);
      else setAtCover(entry.isIntersecting);
    }), { threshold: .05 });
    observer.observe(rsvp.current);
    if (cover) observer.observe(cover);
    return () => observer.disconnect();
  }, []);

  async function respond(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (answer === null || busy) return;
    setBusy(true); setError('');
    try {
      const record: Response = { id: responseId, invitationId: data.id, name: name.trim(), attending: answer, companions: answer && data.companions ? companions : 0, message: message.trim(), updatedAt: new Date().toISOString() };
      if(firebaseConfigured())await saveResponseCloud(data,record);else repo.respond(data, record);
      localStorage.setItem(`candela-guest-${data.id}`, responseId);
      setDone(true);
      if (answer && motion && !matchMedia('(prefers-reduced-motion: reduce)').matches) setCelebration(value => value + 1);
      requestAnimationFrame(() => {
        result.current?.focus({ preventScroll: true });
        rsvp.current?.scrollIntoView({ block: 'start', behavior: motion && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
      });
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No pudimos guardar. Inténtalo de nuevo.'); }
    finally { setBusy(false); }
  }

  const closed = Date.now() > cutoff(data);
  const heading = !data.id ? 'ESTA FIESTA PUEDE SER TUYA.' : closed ? 'CONFIRMACIONES CERRADAS.' : done ? answer ? 'YA ESTÁS DENTRO.' : 'GRACIAS POR AVISAR.' : 'TÚ HACES LA FIESTA.';

  return <MusicProvider id={getMusic(data)} customMusic={data.customMusic}><main ref={world} className="public-page invitation-world" data-theme={data.theme} data-motion-enabled={motion}>
    <PublicInvitation data={data} motion={motion}/>
    <section ref={rsvp} className={`rsvp rsvp-station ${done ? 'has-response' : ''}`} id="rsvp">
      <div className="rsvp-introduction"><Heart className="rsvp-heart" size={36} strokeWidth={1.2}/><h2 ref={result} tabIndex={-1}>{heading}</h2><p>{!data.id ? 'Elige este diseño y añade tu nombre, tu foto y todos esos detalles que hacen única a tu fiesta.' : closed ? `La fecha límite fue el ${friendlyDate(data.deadline)}. Gracias por tu interés.` : done ? answer ? 'Un recuerdo más que vamos a compartir.' : 'Nos quedamos con las ganas de verte.' : `Confirma hasta el ${friendlyDate(data.deadline)}. Te estamos guardando un lugar.`}</p>{!closed && data.id && <span className="rsvp-deadline">Hora local de {data.timezone}</span>}</div>
      <div className="rsvp-content">
        {!data.id ? <div className="demo-rsvp"><p>Estás viendo una invitación de demostración.</p><button className="button big" onClick={() => onPersonalize(data.theme)}>Hacerla mía <ArrowUpRight size={18}/></button><small>Podrás probar la confirmación al guardarla en este navegador.</small></div>
          : closed ? <div className="rsvp-closed"><span>Gracias por ser parte de esta historia.</span></div>
          : done ? <div className="rsvp-result" role="status"><div className={`response-emblem ${answer ? 'response-yes' : ''}`}><Check size={35} strokeWidth={1.5}/></div><div className="confirmation"><strong>{answer ? 'Sí, asistiré' : 'No podré asistir'}</strong><p>{name}{answer && companions > 0 ? ` · ${companions} acompañante${companions > 1 ? 's' : ''}` : ''}</p></div><p>{firebaseConfigured()?'Respuesta registrada en Firebase.':'Respuesta guardada en este navegador.'} Puedes cambiarla hasta el {friendlyDate(data.deadline)}.</p><button className="response-edit" onClick={() => { setDone(false); setError(''); }}>Modificar mi respuesta <ArrowRight size={16}/></button></div>
          : <form onSubmit={respond}>
            <div className="answer-options" role="group" aria-label="¿Asistirás a la celebración?">
              <button type="button" aria-pressed={answer === true} className={answer === true ? 'chosen' : ''} onClick={() => setAnswer(true)}><span className="answer-indicator">{answer === true && <Check size={14}/>}</span><span><strong>Sí, asistiré</strong><small>¡Nos vemos para celebrar!</small></span><Heart size={21} strokeWidth={1.3}/></button>
              <button type="button" aria-pressed={answer === false} className={answer === false ? 'chosen' : ''} onClick={() => { setAnswer(false); setCompanions(0); }}><span className="answer-indicator">{answer === false && <Check size={14}/>}</span><span><strong>No podré asistir</strong><small>Esta vez me lo pierdo.</small></span></button>
            </div>
            {answer !== null && <div className="rsvp-fields"><label>Tu nombre<input required maxLength={120} autoComplete="name" value={name} onChange={event => setName(event.target.value)}/></label>
              {answer && data.companions && <label>Acompañantes<select value={companions} onChange={event => setCompanions(Number(event.target.value))}>{Array.from({ length: data.limit + 1 }, (_, count) => <option key={count} value={count}>{count === 0 ? 'Voy sin acompañantes' : `${count} acompañante${count > 1 ? 's' : ''}`}</option>)}</select></label>}
              <label>Un mensaje para el anfitrión <span className="optional">opcional</span><textarea maxLength={600} value={message} onChange={event => setMessage(event.target.value)} placeholder="¡Qué ganas de celebrar contigo!"/></label>
              <button className="button big rsvp-submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar mi respuesta'}<Send size={17}/></button>
            </div>}
          </form>}
        {error && <p className="rsvp-error" role="alert">{error}</p>}
      </div>
    </section>
    {!firebaseConfigured()&&<footer className="invitation-colophon"><p>Demostración local · Las respuestas se guardan en este navegador.</p><p>Los nombres, respuestas y mensajes son privados.</p></footer>}
    <a className="sticky-rsvp" data-hidden={atRSVP || atCover} aria-hidden={atRSVP || atCover} tabIndex={atRSVP || atCover ? -1 : undefined} href="#rsvp">{!data.id ? 'Hacerla mía' : closed ? 'Confirmaciones cerradas' : done ? 'Mi respuesta' : 'Confirmar asistencia'} <ArrowRight size={18}/></a>
    <RSVPCelebration sequence={celebration} theme={data.theme} enabled={motion && done && answer === true && !closed}/>
    <MusicDock motion={motion}/>
  </main></MusicProvider>;
}
