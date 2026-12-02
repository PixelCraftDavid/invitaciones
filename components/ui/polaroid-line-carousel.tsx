"use client";

import * as React from 'react';
import './polaroid-line-carousel.css';
import {clamp,nearestAt,pad2,springStep,stringY,swingStep} from '@/lib/polaroid-physics';
export {wrap,clamp,stringY,springStep,swingStep,nearestAt,pad2} from '@/lib/polaroid-physics';

/** Adapted from the component supplied by the user: hanging prints, inertia and wind. */
export type LandPalette='dawn'|'alpine'|'dusk'|'mist';
export type Slide={image?:string;title?:string;caption?:string;alt?:string;palette?:LandPalette;seed?:number};
export type PolaroidLineCarouselProps={slides?:Slide[];height?:number|string;cardWidth?:number;sag?:number;swing?:number;autoplay?:number;string?:string;background?:string;ink?:string;onChange?:(index:number)=>void;className?:string;style?:React.CSSProperties;ariaLabel?:string;motionEnabled?:boolean;interactive?:boolean;showControls?:boolean;initialIndex?:number};
const PALETTES={
 dawn:{top:'#e7b7a5',bottom:'#f8e8d6',sun:'#fff4df',far:'#d2b2bb',near:'#3a2a3b',mist:'255,240,232'},
 alpine:{top:'#7ea5c8',bottom:'#e3ecf2',sun:'#ffffff',far:'#a9bfd0',near:'#1c3044',mist:'236,244,250'},
 dusk:{top:'#2a2450',bottom:'#ef8d60',sun:'#ffd9a6',far:'#93607c',near:'#18121f',mist:'255,196,160'},
 mist:{top:'#c4d0cb',bottom:'#eef1ec',sun:'#ffffff',far:'#aebcb5',near:'#2c3a33',mist:'246,248,245'},
};
function mulberry32(seed:number){let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function hexRgb(h:string):[number,number,number]{const v=parseInt(h.replace('#',''),16);return[(v>>16)&255,(v>>8)&255,v&255];}
function mixRgb(a:string,b:string,t:number){const A=hexRgb(a),B=hexRgb(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;}
const landscapeCache=new Map<string,string>();
/** Painted once, lazily near the viewport, rather than rebuilding while dragging. */
function paintLandscape(seed:number,palette:LandPalette,w=960,h=600):string{
 if(typeof document==='undefined')return '';
 const key=`${palette}:${seed}`;const cached=landscapeCache.get(key);if(cached)return cached;
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return '';
 const P=PALETTES[palette]||PALETTES.dawn,r=mulberry32(seed*104729+7);
 const sky=g.createLinearGradient(0,0,0,h*.72);sky.addColorStop(0,P.top);sky.addColorStop(1,P.bottom);g.fillStyle=sky;g.fillRect(0,0,w,h);
 const sx=w*(.22+r()*.56),sy=h*(.26+r()*.16),halo=g.createRadialGradient(sx,sy,0,sx,sy,w*.45);
 halo.addColorStop(0,`rgba(${hexRgb(P.sun).join(',')},.85)`);halo.addColorStop(.08,`rgba(${hexRgb(P.sun).join(',')},.55)`);halo.addColorStop(1,`rgba(${hexRgb(P.sun).join(',')},0)`);g.fillStyle=halo;g.fillRect(0,0,w,h);g.fillStyle=P.sun;g.beginPath();g.arc(sx,sy,h*.045,0,Math.PI*2);g.fill();
 for(let L=0;L<5;L++){
  const k=L/4,base=h*(.42+k*.4),amp=h*(.07+k*.1),ph=[r(),r(),r(),r()].map(v=>v*Math.PI*2),fr=[1.3+r(),3.1+r()*2,7+r()*4,17+r()*8];
  const ridge=(x:number)=>{const u=x/w;return base-amp*(.55*Math.sin(u*fr[0]+ph[0])+.28*Math.sin(u*fr[1]+ph[1])+.12*Math.abs(Math.sin(u*fr[2]+ph[2]))+.05*Math.sin(u*fr[3]+ph[3]));};
  const mist=g.createLinearGradient(0,base-amp*1.4,0,base+amp*.4);mist.addColorStop(0,`rgba(${P.mist},0)`);mist.addColorStop(1,`rgba(${P.mist},${(.55-k*.35).toFixed(2)})`);g.fillStyle=mist;g.fillRect(0,base-amp*1.4,w,amp*1.8);
  const body=g.createLinearGradient(0,base-amp,0,h);body.addColorStop(0,mixRgb(P.far,P.near,k**1.3));body.addColorStop(1,mixRgb(P.far,P.near,Math.min(1,k**1.3+.18)));g.fillStyle=body;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=6)g.lineTo(x,ridge(x));g.lineTo(w,h);g.closePath();g.fill();
  if(L>=3){g.fillStyle=mixRgb(P.far,P.near,Math.min(1,k**1.3+.08));for(let x=0;x<w;x+=7+r()*9){if(r()<.35)continue;const y=ridge(x)+2,th=h*(.025+r()*.035)*(.6+k),tw=th*.32;g.beginPath();g.moveTo(x,y-th);g.lineTo(x+tw,y);g.lineTo(x-tw,y);g.closePath();g.fill();}}
 }
 const vig=g.createRadialGradient(w/2,h*.45,h*.3,w/2,h/2,w*.78);vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(0,0,0,.32)');g.fillStyle=vig;g.fillRect(0,0,w,h);
 const grain=g.getImageData(0,0,w,h);for(let i=0;i<grain.data.length;i+=4){const v=(r()-.5)*14;grain.data[i]+=v;grain.data[i+1]+=v;grain.data[i+2]+=v;}g.putImageData(grain,0,0);
 const value=c.toDataURL('image/jpeg',.86);if(landscapeCache.size>=32)landscapeCache.delete(landscapeCache.keys().next().value!);landscapeCache.set(key,value);return value;
}
const DEFAULT_SLIDES:Slide[]=[
 {title:'Primera luz',caption:'La bruma se levanta entre las montañas.',palette:'dawn',seed:3},
 {title:'Un camino compartido',caption:'Aire frío, un horizonte por descubrir.',palette:'alpine',seed:8},
 {title:'La última luz',caption:'El sol se despide del valle.',palette:'dusk',seed:14},
 {title:'Nuestro lugar',caption:'Mañanas que invitan a quedarse.',palette:'mist',seed:21},
];
function useSlideImages(slides:Slide[],root:React.RefObject<HTMLDivElement|null>){
 const key=slides.map(s=>s.image||`${s.palette||'dawn'}:${s.seed??1}`).join('|');
 const [painted,setPainted]=React.useState<{key:string;images:string[]}>({key:'',images:[]});
 React.useEffect(()=>{
  if(!root.current)return;let cancelled=false,timer:ReturnType<typeof setTimeout>|undefined;const result=slides.map(s=>s.image||'');let index=0;
  const next=()=>{if(cancelled)return;while(index<slides.length&&result[index])index++;if(index>=slides.length)return;const current=index++;result[current]=paintLandscape(slides[current].seed??current+1,slides[current].palette||'dawn');setPainted({key,images:[...result]});timer=setTimeout(next,24);};
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();timer=setTimeout(next,0);}},{rootMargin:'400px'});observer.observe(root.current);
  return()=>{cancelled=true;clearTimeout(timer);observer.disconnect();};
  // Image identity is deliberately independent from editable titles/captions.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[key,root]);
 return slides.map((s,i)=>s.image||(painted.key===key?painted.images[i]:'')||'');
}

export default function PolaroidLineCarousel({slides=DEFAULT_SLIDES,height='100svh',cardWidth=300,sag=46,swing=1,autoplay=4500,string='#8a7f72',background='var(--color-background, #efece6)',ink='var(--color-foreground, #161513)',onChange,className,style,ariaLabel='Galería de fotografías',motionEnabled=true,interactive=true,showControls=true,initialIndex=0}:PolaroidLineCarouselProps){
 const n=slides.length,rootRef=React.useRef<HTMLDivElement>(null),cards=React.useRef<(HTMLButtonElement|null)[]>([]),id=React.useId();
 const srcs=useSlideImages(slides,rootRef);const [active,setActive]=React.useState(clamp(initialIndex,0,Math.max(0,n-1))),[dragging,setDragging]=React.useState(false),[systemReduced,setSystemReduced]=React.useState(false),[playing,setPlaying]=React.useState(true);
 const [size,setSize]=React.useState({w:1200,h:700,cw:cardWidth});const spacing=size.cw*1.08;
 const sim=React.useRef({off:0,vel:0,target:0,a:[] as number[],w:[] as number[]});
 const drag=React.useRef<null|{pointer:number;x:number;y:number;off:number;lx:number;lt:number;v:number;moved:boolean}>(null);
 const interaction=React.useRef({last:0,hover:false,focus:false,visible:false,user:false,ignoreClick:false});const activeRef=React.useRef(clamp(initialIndex,0,Math.max(0,n-1))),wake=React.useRef<()=>void>(()=>{}),options=React.useRef({sag,swing});options.current={sag,swing};
 const reduced=systemReduced||!motionEnabled;
 const goTo=React.useCallback((i:number,user=true)=>{if(!n)return;interaction.current.user=user;if(user)interaction.current.last=performance.now();sim.current.target=clamp(i,0,n-1)*spacing;wake.current();},[n,spacing]);
 React.useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setSystemReduced(query.matches);sync();query.addEventListener('change',sync);return()=>query.removeEventListener('change',sync);},[]);
 React.useEffect(()=>{const root=rootRef.current;if(!root)return;const ro=new ResizeObserver(([entry])=>{const {width:w,height:h}=entry.contentRect;const cw=Math.round(Math.max(130,Math.min(cardWidth,w*.62,h*.48)));setSize({w,h,cw});});ro.observe(root);return()=>ro.disconnect();},[cardWidth]);
 React.useEffect(()=>{const next=clamp(activeRef.current,0,Math.max(0,n-1));activeRef.current=next;setActive(next);sim.current.target=next*spacing;sim.current.off=next*spacing;sim.current.vel=0;wake.current();},[spacing,n]);
 React.useEffect(()=>{if(n)onChange?.(active);},[active,n,onChange]);
 React.useEffect(()=>{
  const root=rootRef.current;if(!root)return;let frameId=0,prev=performance.now(),alive=true;const S=sim.current;
  const frame=(now:number)=>{
   frameId=0;if(!alive||!interaction.current.visible||document.hidden)return;
   const dt=clamp((now-prev)/1000,.001,.033);prev=now;const {w,h,cw}=size,y0=Math.max(30,h*.12);let lineVel=0;
   if(reduced){S.off=S.target;S.vel=0;}else if(drag.current?.moved)lineVel=drag.current.v*1000;else{const before=S.off;[S.off,S.vel]=springStep(S.off,S.vel,S.target,dt);lineVel=-(S.off-before)/dt;}
   const near=nearestAt(S.off,spacing,n),gain=reduced?0:options.current.swing;
   for(let i=0;i<n;i++){
    const el=cards.current[i];if(!el)continue;const x=w/2+i*spacing-S.off;
    if(x< -cw*1.5||x>w+cw*1.5){el.style.visibility='hidden';el.style.willChange='auto';continue;}
    el.style.visibility='visible';el.style.willChange=reduced?'auto':'transform';let a=S.a[i]||0,av=S.w[i]||0;
    if(gain){[a,av]=swingStep(a,av,lineVel,dt,gain);a+=Math.sin(now/1300+i*1.7)*.0009*gain;}else{a=0;av=0;}
    S.a[i]=a;S.w[i]=av;const y=stringY(x,w,y0,options.current.sag)-6;el.style.transform=`translate3d(${(x-cw/2).toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(4)}rad)`;el.style.zIndex=String(i===near?n+1:n-Math.abs(i-near));
   }
   if(near!==activeRef.current){activeRef.current=near;setActive(near);}
   if(!reduced&&(gain!==0||drag.current||Math.abs(S.off-S.target)>.02||Math.abs(S.vel)>.02))frameId=requestAnimationFrame(frame);
  };
  const start=()=>{cancelAnimationFrame(frameId);prev=performance.now();if(interaction.current.visible&&!document.hidden)frameId=requestAnimationFrame(frame);};wake.current=start;
  const io=new IntersectionObserver(([entry])=>{interaction.current.visible=entry.isIntersecting;start();});io.observe(root);document.addEventListener('visibilitychange',start);
  return()=>{alive=false;cancelAnimationFrame(frameId);io.disconnect();document.removeEventListener('visibilitychange',start);wake.current=()=>{};};
 },[size,spacing,n,reduced]);
 React.useEffect(()=>{if(!autoplay||!playing||n<2||reduced||!interactive)return;const timer=setInterval(()=>{const current=interaction.current;if(document.hidden||!current.visible||current.hover||current.focus||drag.current||performance.now()-current.last<autoplay)return;goTo(activeRef.current>=n-1?0:activeRef.current+1,false);},autoplay);return()=>clearInterval(timer);},[autoplay,playing,n,reduced,interactive,goTo]);
 const release=(event:React.PointerEvent)=>{try{if(rootRef.current?.hasPointerCapture(event.pointerId))rootRef.current.releasePointerCapture(event.pointerId);}catch{}};
 const onDown=(event:React.PointerEvent)=>{if(!interactive||!event.isPrimary||event.button!==0||drag.current||(event.target as HTMLElement).closest('.pl-bar'))return;interaction.current.ignoreClick=false;interaction.current.last=performance.now();drag.current={pointer:event.pointerId,x:event.clientX,y:event.clientY,off:sim.current.off,lx:event.clientX,lt:event.timeStamp,v:0,moved:false};};
 const onMove=(event:React.PointerEvent)=>{const d=drag.current;if(!d||d.pointer!==event.pointerId)return;const dx=event.clientX-d.x,dy=event.clientY-d.y;if(!d.moved&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag.current=null;return;}if(!d.moved&&Math.abs(dx)>6){d.moved=true;setDragging(true);interaction.current.ignoreClick=true;rootRef.current?.setPointerCapture(event.pointerId);}if(!d.moved)return;const dt=Math.max(1,event.timeStamp-d.lt);d.v=.7*((event.clientX-d.lx)/dt)+.3*d.v;d.lx=event.clientX;d.lt=event.timeStamp;const max=Math.max(0,(n-1)*spacing);let off=d.off-dx;if(off<0)off*=.35;if(off>max)off=max+(off-max)*.35;sim.current.off=off;if(reduced)sim.current.target=off;wake.current();};
 const finish=(event:React.PointerEvent,cancelled=false)=>{const d=drag.current;if(!d||d.pointer!==event.pointerId)return;drag.current=null;setDragging(false);interaction.current.last=performance.now();release(event);if(d.moved){sim.current.vel=cancelled||reduced?0:-d.v*1000;goTo(nearestAt(sim.current.off-(cancelled||reduced?0:d.v*180),spacing,n));}};
 const step=(direction:number)=>goTo(activeRef.current+direction);
 const onKey=(event:React.KeyboardEvent)=>{if(!interactive||!n)return;if(event.key==='ArrowRight')step(1);else if(event.key==='ArrowLeft')step(-1);else if(event.key==='Home')goTo(0);else if(event.key==='End')goTo(n-1);else return;event.preventDefault();event.stopPropagation();};
 const slide=slides[active]||{},y0=Math.max(30,size.h*.12);
 return <div ref={rootRef} className={['pl-root',className].filter(Boolean).join(' ')} style={{height,'--pl-bg':background,'--pl-ink':ink,'--pl-cw':`${size.cw}px`,...style} as React.CSSProperties} data-drag={dragging?'1':'0'} data-static={reduced} role="region" aria-roledescription="carrusel" aria-label={ariaLabel} tabIndex={interactive?0:-1} onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={event=>finish(event)} onPointerCancel={event=>finish(event,true)} onPointerEnter={event=>{if(event.pointerType==='mouse')interaction.current.hover=true;}} onPointerLeave={()=>{interaction.current.hover=false;interaction.current.last=performance.now();}} onFocusCapture={()=>{interaction.current.focus=true;}} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node)){interaction.current.focus=false;interaction.current.last=performance.now();}}}>
  <svg className="pl-string" aria-hidden="true"><path fill="none" stroke={string} strokeWidth="1.5" strokeLinecap="round" d={`M0 ${y0} Q${size.w/2} ${y0+2*sag} ${size.w} ${y0}`}/></svg>
  {slides.map((sl,i)=><button type="button" key={i} className="pl-card" data-i={i} data-on={i===active?'1':'0'} ref={el=>{cards.current[i]=el;}} aria-label={`${sl.title||`Foto ${i+1}`} · ${i+1} de ${n}`} aria-hidden={i===active?undefined:true} tabIndex={interactive&&i===active?0:-1} onClick={()=>{if(interactive&&!interaction.current.ignoreClick)goTo(i);}}>
   <div className="pl-print"><div className="pl-shot">{srcs[i]&&<img src={srcs[i]} alt={sl.alt||sl.title||''} draggable={false} loading="lazy" decoding="async" onError={event=>{const target=event.currentTarget;if(!target.dataset.fallback){target.dataset.fallback='true';target.src=paintLandscape(sl.seed??i+1,sl.palette||'dawn');}}}/>}</div><div className="pl-note" title={sl.title}>{sl.title||''}</div></div><div className="pl-peg"/>
  </button>)}
  {!n&&<div className="pl-empty"><p>Hay recuerdos por colgar.</p><span>Añade fotografías desde el editor.</span></div>}
  {n>0&&showControls&&<div className="pl-bar"><div className="pl-cap" key={active} aria-hidden="true">{slide.title&&<span className="pl-title">{slide.title}</span>}{slide.caption&&<span className="pl-sub">{slide.caption}</span>}</div><span className="pl-count" aria-hidden="true"><b>{pad2(active+1)}</b> / {pad2(n)}</span>{autoplay>0&&n>1&&interactive&&!reduced&&<button type="button" className="pl-btn" aria-label={playing?'Pausar galería':'Reproducir galería'} aria-pressed={!playing} onClick={()=>{setPlaying(value=>!value);interaction.current.last=performance.now();}}>{playing?<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="1.6"/></svg>:<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 7 5-7 5Z" fill="currentColor"/></svg>}</button>}{n>1&&interactive&&<><button type="button" className="pl-btn" aria-label="Foto anterior" disabled={active===0} aria-controls={`${id}-status`} onClick={()=>step(-1)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m10 3-5 5 5 5" stroke="currentColor" strokeWidth="1.4"/></svg></button><button type="button" className="pl-btn" aria-label="Foto siguiente" disabled={active===n-1} aria-controls={`${id}-status`} onClick={()=>step(1)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="1.4"/></svg></button></>}</div>}
  <div id={`${id}-status`} className="sr-only" aria-live={interaction.current.user?'polite':'off'} aria-atomic="true">{n?`Foto ${active+1} de ${n}${slide.title?`: ${slide.title}`:''}${slide.caption?`. ${slide.caption}`:''}`:'Galería sin fotografías'}</div>
 </div>;
}
