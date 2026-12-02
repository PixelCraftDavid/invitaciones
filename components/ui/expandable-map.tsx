'use client';
import {useId,useRef,useState} from 'react';
import {motion,useInView,useReducedMotion} from 'motion/react';
import {ArrowUpRight,Map,MapPin,Minus,Plus} from 'lucide-react';
import {cn} from '@/lib/utils';
import './expandable-map.css';

export interface ExpandableMapProps {venue:string;address:string;latitude?:number;longitude?:number;motionEnabled?:boolean;className?:string;initialExpanded?:boolean}
/** A stylized expandable preview, with explicit links to actual mapping services. */
export function ExpandableMap({venue,address,latitude,longitude,motionEnabled=true,className,initialExpanded=false}:ExpandableMapProps){
 const [pinned,setPinned]=useState(initialExpanded),[hovered,setHovered]=useState(false);const ref=useRef<HTMLDivElement>(null),id=useId(),inView=useInView(ref);const systemReduce=useReducedMotion(),reduce=systemReduce||!motionEnabled,expanded=pinned||hovered;
 const coordinates=latitude!==undefined&&longitude!==undefined&&Number.isFinite(latitude)&&Number.isFinite(longitude);
 const query=coordinates?`${latitude},${longitude}`:address||venue;
 const google=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
 const waze=coordinates?`https://waze.com/ul?ll=${encodeURIComponent(`${latitude},${longitude}`)}&navigate=yes`:`https://waze.com/ul?q=${encodeURIComponent(query)}`;
 return <div ref={ref} className={cn('expand-map-stage',className)}>
  <motion.div layout className="expand-map-card" data-expanded={expanded} data-motion={!!(motionEnabled&&!systemReduce&&inView&&expanded)} style={{width:'100%',maxWidth:expanded?360:260,height:expanded?330:155}} transition={reduce?{duration:0}:{type:'spring',stiffness:200,damping:27,mass:.8}} onPointerEnter={event=>{if(event.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches)setHovered(true);}} onPointerLeave={()=>setHovered(false)} onKeyDown={event=>{if(event.key==='Escape'&&expanded){event.preventDefault();event.stopPropagation();setPinned(false);setHovered(false);}}}>
   <button type="button" className="expand-map-trigger" aria-expanded={expanded} aria-controls={id} aria-label={`${expanded?'Contraer':'Ampliar'} mapa de ${venue}`} onClick={()=>{setPinned(value=>!value);setHovered(false);}}>
    <motion.div className="expand-map-drawing" aria-hidden="true" initial={false} animate={{opacity:expanded?1:.18}} transition={{duration:reduce?0:.22}}><svg viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice"><defs><pattern id={`${id}-grid`} width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#909387" strokeWidth=".55" opacity=".3"/></pattern><linearGradient id={`${id}-fade`} x2="0" y2="1"><stop stopColor="#191c18" stopOpacity="0"/><stop offset="1" stopColor="#141611"/></linearGradient></defs><rect width="360" height="330" fill="#232621"/><rect width="360" height="330" fill={`url(#${id}-grid)`}/><g stroke="#999b8e" opacity=".45"><path d="M0 102H360M0 234H360M107 0V330M253 0V330" strokeWidth="3"/><path d="M0 178H360M54 0V330M306 0V330" strokeWidth="1"/></g><g fill="#b4b7aa25" stroke="#cbd0bc60" strokeWidth=".75"><rect x="31" y="132" width="52" height="54" rx="5"/><rect x="121" y="46" width="43" height="42" rx="5"/><rect x="270" y="61" width="35" height="69" rx="6"/><rect x="270" y="250" width="60" height="48" rx="6"/><rect x="16" y="184" width="28" height="31" rx="4"/></g><rect width="360" height="330" fill={`url(#${id}-fade)`}/></svg></motion.div>
    <span className="expand-map-icon"><Map size={18} strokeWidth={1.5}/></span><span className="expand-map-badge"><i/> UBICACIÓN</span><motion.span className="expand-map-pin" aria-hidden="true" initial={false} animate={{opacity:expanded?1:0,transform:expanded?'translate(-50%,-50%) scale(1)':'translate(-50%,-40%) scale(.9)'}} transition={{duration:reduce?0:.25}}><i/><MapPin size={29} strokeWidth={1.5} fill="#87c7a9"/></motion.span><span className="expand-map-name"><strong>{venue||'Lugar por definir'}</strong><small>{expanded?(coordinates?`${Math.abs(latitude!).toFixed(4)}° ${latitude!<0?'S':'N'}, ${Math.abs(longitude!).toFixed(4)}° ${longitude!<0?'W':'E'}`:address):'Toca para explorar el mapa'}</small></span><span className="expand-map-action" aria-hidden="true">{expanded?<Minus size={15}/>:<Plus size={15}/>}</span>
   </button>
   <div id={id} className="expand-map-links" hidden={!expanded}><a href={google} target="_blank" rel="noreferrer">Google Maps <ArrowUpRight size={14}/></a><a href={waze} target="_blank" rel="noreferrer">Waze <ArrowUpRight size={14}/></a></div>
  </motion.div><p className="expand-map-disclaimer">Vista ilustrativa · Abre la dirección en tu aplicación de mapas.</p>
 </div>;
}
