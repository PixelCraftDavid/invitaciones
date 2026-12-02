'use client';
import { useEffect,useRef,useState } from 'react';
import { AnimatePresence,LayoutGroup,motion } from 'motion/react';
import {useWeddingReducedMotion} from './MotionPreference';
import { ArrowUpRight,Church,GlassWater,Music2,X,MapPin } from 'lucide-react';
import type {WeddingMoment} from '@/lib/data';
import {useWeddingData} from './WeddingData';
import {ExpandableMap} from '@/components/ui/expandable-map';
const icons={ceremony:Church,cocktail:GlassWater,party:Music2};
const spring={type:'spring' as const,stiffness:280,damping:30,mass:.85};

function MomentDrawer({moment,onClose}:{moment:WeddingMoment;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);const reduce=useWeddingReducedMotion();const [closing,setClosing]=useState(false);const Icon=icons[moment.icon];
 useEffect(()=>{const current=dialog.current;const previous=document.activeElement as HTMLElement;const overflow=document.body.style.overflow;current?.showModal();document.body.style.overflow='hidden';return()=>{current?.close();document.body.style.overflow=overflow;previous?.focus({preventScroll:true});};},[]);
 const close=()=>setClosing(true);const maps=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(moment.address)}`;const waze=`https://waze.com/ul?q=${encodeURIComponent(moment.address)}&navigate=yes`;
 return <dialog ref={dialog} className="w-drawer-dialog" aria-labelledby="w-drawer-title" onCancel={event=>{event.preventDefault();close();}} onClick={event=>{if(event.target===event.currentTarget)close();}}><AnimatePresence onExitComplete={onClose}>{!closing&&<motion.div layoutRoot key="drawer" className="w-moment-drawer" initial={{opacity:0,transform:reduce?'none':'translateX(100%)'}} animate={{opacity:1,transform:'translateX(0%)'}} exit={{opacity:0,transform:reduce?'none':'translateX(100%)'}} transition={{duration:reduce?.15:.32,ease:[.32,.72,0,1]}}>
  <div className="w-drawer-top"><span>{moment.time} H · {moment.subtitle}</span><button onClick={close} aria-label="Cerrar detalle del cronograma"><X size={22}/></button></div><motion.div layoutId={`moment-icon-${moment.id}`} className="w-expanded-icon" transition={spring}><Icon size={34} strokeWidth={1}/></motion.div><h2 id="w-drawer-title">{moment.title}</h2><p>{moment.description}</p><div className="w-map-container"><ExpandableMap venue={moment.venue} address={moment.address} latitude={moment.latitude} longitude={moment.longitude} motionEnabled={!reduce}/></div><h3><MapPin size={18}/>{moment.venue}</h3><address>{moment.address}</address>
 </motion.div>}</AnimatePresence></dialog>;
}

export function WeddingTimeline(){
 const {config:wedding,preview}=useWeddingData();
 const [active,setActive]=useState<WeddingMoment|null>(null);const reduce=useWeddingReducedMotion();
 return <LayoutGroup id="wedding-timeline"><section className="w-timeline" id={preview?undefined:'momentos'}><div className="w-section-heading"><p className="w-eyebrow">UN DÍA. TODA UNA VIDA.</p><h2>Cada instante,<br/><em>contigo.</em></h2><p>Elige un momento.<br/>Encuentra el camino para vivirlo.</p></div><div className="w-moments">{wedding.moments.map((moment,index)=>{const Icon=icons[moment.icon];return <motion.button layout key={moment.id} className="w-moment" onClick={()=>{if(!preview)setActive(moment);}} tabIndex={preview?-1:undefined} aria-haspopup="dialog" whileTap={reduce?undefined:{scale:.985}} transition={spring}><div className="w-moment-number">0{index+1}</div><motion.div layoutId={`moment-icon-${moment.id}`} className="w-moment-icon" transition={spring}><Icon size={28} strokeWidth={1}/></motion.div><span className="w-moment-time">{moment.time}<small>{moment.subtitle}{moment.nextDay?' · Al día siguiente':''}</small></span><span className="w-moment-title">{moment.title}</span><ArrowUpRight size={23} strokeWidth={1}/></motion.button>;})}</div></section><AnimatePresence>{active&&<MomentDrawer key={active.id} moment={active} onClose={()=>setActive(null)}/>}</AnimatePresence></LayoutGroup>;
}
