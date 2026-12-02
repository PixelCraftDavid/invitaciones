'use client';
import { useRef } from 'react';
import { ArrowDown, ArrowUpRight, CalendarDays, Heart, MoveUpRight } from 'lucide-react';
import { getTheme, type Invitation } from '../lib/data';
import { LiquidPhoto } from './LiquidPhoto';
import { EventCountdown } from './EventCountdown';
import { VenueCard } from './VenueCard';
import { MusicMoment } from './Music';
import { Atmosphere } from './Atmosphere';
import { useSceneMotion } from './useSceneMotion';

const messages = {
  party: { before: 'Una noche para decir: yo estuve ahí.', after: 'La fiesta empieza contigo.', signature: 'Nos vemos donde empieza la música.' },
  table: { before: 'Hay años que saben mejor en buena compañía.', after: 'Tú eres la cereza.', signature: 'Una noche para brindar por todo lo que viene.' },
  orbit: { before: 'Una vuelta al sol. Un universo de aventuras.', after: 'Tu lugar está en esta órbita.', signature: 'Tripulación de los mejores recuerdos.' },
};
const graphemes = (word: string) => typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(word), part => part.segment) : Array.from(word);

export function Invite({ data, compact = false, animated = false, motion = true }: { data: Invitation; compact?: boolean; animated?: boolean; motion?: boolean }) {
  const root = useRef<HTMLElement>(null); const theme = getTheme(data.theme); const story = messages[data.theme==='wedding'?'table':data.theme];
  const date = new Date(`${data.date}T12:00:00`); const valid = Number.isFinite(date.getTime());
  const name = data.name.trim() || 'Tu nombre'; const day = valid ? date.getDate() : '—';
  const month = valid ? date.toLocaleDateString('es-MX', { month: 'long' }) : 'Fecha pendiente';
  const weekday = valid ? date.toLocaleDateString('es-MX', { weekday: 'long' }) : 'Por definir';
  const dateLabel = valid ? date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Fecha pendiente';
  const live = animated && motion && !compact;
  useSceneMotion(root, live);
  return <article ref={root} className={`invite ${data.theme} ${compact ? 'poster' : 'full'}`} data-live={live}>
    <section className="invitation-cover">
      <img className="cover-backdrop" src={theme.art} alt="" width="900" height="1350" loading={compact ? 'lazy' : 'eager'} aria-hidden="true"/>
      {!compact && <Atmosphere theme={data.theme} enabled={live}/>}
      <div className="cover-rail"><span>{compact ? theme.name : 'Celebremos'}</span><span>{day} / {valid ? String(date.getMonth() + 1).padStart(2, '0') : '—'} / {valid ? date.getFullYear() : '—'}</span></div>
      <div className={`cover-title ${name.length > 22 ? 'long-name' : ''}`}><h2 id={animated ? 'invitation-heading' : undefined} tabIndex={animated ? -1 : undefined} aria-label={name}>{name.split(' ').map((word, index) => <span className="cover-word" key={index} aria-hidden="true">{graphemes(word).map((letter, i) => <span className="cover-letter" key={i}>{letter}</span>)} </span>)}</h2><p className="birthday-line">{data.theme === 'table' ? 'un año para saborearlo.' : data.theme === 'orbit' ? 'tiene una nueva misión.' : 'cumple. Y se baila.'}</p></div>
      {!compact && <div className="hero-photo-wrap"><div className="hero-photo-float"><LiquidPhoto src={data.photo || theme.art} name={name} decorative={!data.photo}/></div><span className="photo-outline" aria-hidden="true"/></div>}
      {data.age && <div className="cover-age-badge"><span>CELEBRAMOS</span><strong>{data.age}</strong><small>vueltas al sol</small></div>}
      <div className="cover-footer"><div><span>{weekday}</span><strong>{day} <em>{month}</em></strong></div><div><span>{data.time || 'Hora por definir'}{data.time && ' h'}</span><strong>{data.place || 'Lugar por definir'}</strong></div></div>
      {!compact && <nav className="cover-navigation" aria-label="Detalles de la invitación"><a href={animated ? '#event-details' : undefined}>Todo lo que necesitas saber <ArrowDown size={16}/></a>{animated && <a href="#rsvp">Reservo mi lugar <ArrowUpRight size={17}/></a>}</nav>}
      <div className="cover-sticker" aria-hidden="true"><MoveUpRight size={compact ? 30 : 50}/></div>
    </section>
    {!compact && <>
      <div className="invitation-ticker" aria-hidden="true"><div>{Array.from({ length: 4 }, (_, index) => <span key={index}>{name} · {data.age ? `${data.age} VUELTAS AL SOL` : 'HAY ALGO QUE CELEBRAR'} · NOS VEMOS AHÍ · </span>)}</div></div>
      <EventCountdown data={data} ticking={animated}/>
      <section className="story-scene"><h3 className="story-title assembly-piece">{story.before}</h3><div className="story-composition"><figure className="portrait-assembly"><div className="portrait-dissolve"><LiquidPhoto src={data.photo || theme.art} name={name} decorative={!data.photo}/><div className="photo-stamp" aria-hidden="true"><Heart size={24}/><span>PARA<br/>RECORDAR</span></div></div><figcaption>{story.signature}</figcaption></figure><div className="story-message assembly-piece"><p>{data.message || 'Aquí irá tu mensaje para las personas que hacen especial tu celebración.'}</p><span>Con cariño, <em>{name}</em></span><Heart size={27} strokeWidth={1}/></div></div></section>
      <MusicMoment name={name} theme={data.theme}/>
      <section className="date-scene" id={animated ? 'event-details' : undefined}><h3 className="event-heading assembly-piece">El plan tiene<br/><em>fecha y lugar.</em></h3><div className="date-composition"><div className="date-poster assembly-piece" data-tilt="-4"><span>{month}</span><strong>{day}</strong><div>{weekday}<CalendarDays size={20}/>{valid ? date.getFullYear() : '—'}</div></div><div className="details-composition"><div className="event-when assembly-piece"><CalendarDays size={20}/><div><p>{dateLabel}</p><strong>{data.time || 'Hora por definir'}{data.time && ' h'}</strong><small>{data.timezone}</small></div></div><VenueCard data={data}/></div></div></section>
      <section className="finale-scene"><Heart className="finale-heart assembly-piece" size={58} strokeWidth={1}/><h3 className="assembly-piece">{story.after}</h3><p>La lista de buenos recuerdos empieza aquí abajo.</p></section>
    </>}
  </article>;
}
