'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronUp, Music2, Pause, Play, Volume2 } from 'lucide-react';
import { soundtracks, type MusicId, type CustomMusic } from '../lib/data';
import { SoundEngine } from '../lib/sound-engine';
import {FileMusicEngine} from '../lib/file-music-engine';
import {audioStore,audioDuration} from '../lib/audio-store';

function useSoundtrack(id: MusicId,customMusic?:CustomMusic) {
  const engine = useRef<SoundEngine | FileMusicEngine | null>(null),audioRef=useRef<HTMLAudioElement>(null),prepared=useRef<Promise<FileMusicEngine>|null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(.28);
  const [error, setError] = useState('');
  const [loading,setLoading]=useState(false);const volumeRef=useRef(volume);volumeRef.current=volume;
  const generation = useRef(0);
  const wanted = useRef(false);
  useEffect(() => {
    const version=++generation.current; wanted.current = false; setPlaying(false); setError('');setLoading(false);prepared.current=null;
    const audio=audioRef.current;const onPlay=()=>setPlaying(true),onPause=()=>setPlaying(false),onError=()=>{wanted.current=false;setPlaying(false);setError('No pudimos reproducir el MP3. Intenta dar play o vuelve a subirlo.');};
    audio?.addEventListener('playing',onPlay);audio?.addEventListener('pause',onPause);audio?.addEventListener('error',onError);
    if(id==='custom'&&customMusic){setLoading(true);const promise=(customMusic.url?fetch(customMusic.url).then(response=>{if(!response.ok)throw new Error('No pudimos descargar la música de esta invitación.');return response.blob();}):audioStore.get(customMusic.id)).then(blob=>{if(version!==generation.current||!audio)throw new Error('Carga cancelada.');const current=new FileMusicEngine(audio,blob);current.volume(volumeRef.current);engine.current=current;return current;});prepared.current=promise;promise.catch(failure=>{if(version===generation.current)setError(failure instanceof Error?failure.message:'No pudimos leer el MP3.');}).finally(()=>{if(version===generation.current)setLoading(false);});}
    return () => { generation.current++;audio?.removeEventListener('playing',onPlay);audio?.removeEventListener('pause',onPause);audio?.removeEventListener('error',onError); engine.current?.dispose(); engine.current = null; };
  }, [id,customMusic?.id]);
  useEffect(() => {
    const hide = () => { if (document.hidden) { wanted.current = false; engine.current?.pause(); setPlaying(false); } };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);
  function pause(){wanted.current=false;engine.current?.pause();setPlaying(false);}
  async function start() {
    if (id === 'none'||wanted.current) return;
    wanted.current = true;
    const version = generation.current;
    try {
      setError('');
      let current=engine.current;
      if(!current){if(id==='custom'){if(!prepared.current)throw new Error('Vuelve a subir tu MP3 desde el editor.');current=await prepared.current;}else current=engine.current=new SoundEngine(id);}
      if(version!==generation.current||!wanted.current)return;
      current.volume(volumeRef.current);
      await current.play();
      if (version !== generation.current || !wanted.current) current.pause();else setPlaying(true);
    } catch (failure) { if (version === generation.current) { wanted.current = false; setPlaying(false); setError(failure instanceof DOMException&&failure.name==='NotAllowedError'?'Tu navegador necesita otro toque. Pulsa el botón de música.':failure instanceof Error ? failure.message : 'No pudimos reproducir la música.'); } }
  }
  function toggle(){if(wanted.current)pause();else void start();}
  function changeVolume(value: number) { const next=Math.max(0,Math.min(1,value));setVolume(next);volumeRef.current=next;engine.current?.volume(next); }
  const track=id==='custom'?{id:'custom' as const,name:customMusic?.name||'Tu música',description:'Tu MP3 · Reproducción local',bpm:0}:soundtracks.find(item=>item.id===id);
  return { id, playing, volume, error, loading, toggle, start, pause,changeVolume, engine,audioRef,track };
}
type MusicControls = ReturnType<typeof useSoundtrack>;
const MusicContext = createContext<MusicControls | null>(null);
export function MusicProvider({ id,customMusic, children }: { id: MusicId;customMusic?:CustomMusic; children: ReactNode }) { const controls = useSoundtrack(id,customMusic); return <MusicContext.Provider value={controls}><audio key={`${id}:${customMusic?.id||""}`} ref={controls.audioRef} hidden loop preload="metadata" aria-hidden="true" data-local-mp3={id==='custom'?'true':undefined}/>{children}</MusicContext.Provider>; }
export function useMusic(){return useContext(MusicContext);}

function Waveform({ controls, motion = true }: { controls: MusicControls; motion?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current; if (!surface) return;
    const context = surface.getContext('2d'); if (!context) return;
    let frame = 0; const data = new Uint8Array(64); const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const color = getComputedStyle(surface).color;
    const draw = () => {
      context.clearRect(0, 0, 180, 48);
      const animate = controls.playing && motion && !preference.matches;
      if (animate) controls.engine.current?.analyser?.getByteFrequencyData(data);
      context.fillStyle = color;
      for (let i = 0; i < 23; i++) { const height = animate ? Math.max(3, data[i * 2] / 255 * 42) : 3; context.fillRect(i * 8, (48 - height) / 2, 3, height); }
      if (animate) frame = requestAnimationFrame(draw);
    };
    const sync = () => { cancelAnimationFrame(frame); draw(); };
    sync(); preference.addEventListener('change', sync); return () => { cancelAnimationFrame(frame); preference.removeEventListener('change', sync); };
  }, [controls.playing, controls.engine, motion]);
  return <canvas ref={canvas} width="180" height="48" aria-hidden="true" className="music-waveform"/>;
}

export function MusicDock({ motion = true }: { motion?: boolean }) {
  const controls = useContext(MusicContext);
  const [expanded, setExpanded] = useState(false);
  if (!controls || controls.id === 'none') return null;
  const track = controls.track!;
  return <div className={`music-dock ${controls.playing ? 'is-playing' : ''}`}>
    <button className="music-toggle" aria-label={controls.playing ? 'Pausar música' : 'Activar música'} aria-pressed={controls.playing} onClick={() => void controls.toggle()}>{controls.playing ? <Pause size={17}/> : <Music2 size={19}/>}</button>
    <button className="music-track" aria-label="Mostrar controles de música" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}><span>{controls.loading?'Preparando música…':controls.playing ? track.name : 'Ponle música'}</span><small>{controls.id==='custom'?'TU MP3 · UNA CANCIÓN, SU HISTORIA':`${track.bpm} BPM · instrumental original`}</small><ChevronUp className="dock-expand" size={16}/></button>
    <Waveform controls={controls} motion={motion}/>
    {expanded && <div className="music-volume"><label><Volume2 size={16}/> Volumen<input aria-label="Volumen de música" type="range" min="0" max="1" step="0.01" value={controls.volume} aria-valuetext={`${Math.round(controls.volume*100)} por ciento`} onChange={event => controls.changeVolume(Number(event.target.value))}/></label><small>{track.description}</small></div>}
    {controls.error && <p className="music-error" role="alert">{controls.error}</p>}
  </div>;
}

export function MusicMoment({ name, theme }: { name: string; theme: string }) {
  const controls = useContext(MusicContext);
  const [burst, setBurst] = useState(0);
  const track = controls?.track;
  const content = <><div className="record-disc"><i/><span>{name.slice(0, 1)}</span><small>BUENOS RECUERDOS<br/>LADO A</small></div><span className="record-arm"/></>;
  return <section className={`sound-scene ${theme}`}>
    <div className="sound-object assembly-piece" data-playing={controls?.playing || false}>{controls && controls.id !== 'none' ? <button className="record-button" onClick={() => { setBurst(value => value + 1); void controls.toggle(); }} aria-label={controls.playing ? 'Pausar ambiente musical' : 'Escuchar ambiente musical'}>{content}{burst > 0 && <span className="record-ripple" key={burst} aria-hidden="true"/>}</button> : <div className="record-button">{content}</div>}</div>
    <div className="sound-copy"><h3 className="assembly-piece">{theme === 'orbit' ? 'Esta misión tiene su propio ritmo.' : theme === 'table' ? 'Una más. Y otra canción.' : 'Las mejores noches no tienen botón de pausa.'}</h3><p>{controls?.id === 'none' ? 'La mejor parte será encontrarnos.' : 'La música pone el ambiente. Tú pones la mejor parte.'}</p>{controls && controls.id !== 'none' && <button className="sound-play" onClick={() => void controls.toggle()}>{controls.playing ? <Pause size={18}/> : <Play size={18}/>} {controls.playing ? 'Pausar música' : `Escuchar ${track?.name}`}</button>}<span className="sound-credit">{controls?.id==='custom'?'Tu MP3 · Reproducción local':track && track.id !== 'none' ? `${track.bpm} BPM · composición instrumental original` : 'Nos vemos en la celebración'}</span></div>
  </section>;
}

export function MusicPreview({ id,customMusic }: { id: MusicId;customMusic?:CustomMusic }) {
  const controls = useSoundtrack(id,customMusic);
  return <div className="music-preview"><audio key={`${id}:${customMusic?.id||""}`} ref={controls.audioRef} hidden preload="metadata" loop aria-hidden="true"/><button type="button" disabled={id === 'none'} onClick={() => void controls.toggle()}>{controls.playing ? <Pause size={17}/> : <Play size={17}/>} {controls.playing ? 'Pausar prueba' : id==='custom'?'Escuchar mi MP3':'Escuchar ambiente'}</button><Waveform controls={controls}/>{id==='custom'&&customMusic&&<small>{customMusic.name} · {audioDuration(customMusic.duration)}</small>}{controls.error && <p role="alert">{controls.error}</p>}</div>;
}
