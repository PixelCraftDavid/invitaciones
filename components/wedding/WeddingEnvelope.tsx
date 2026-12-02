'use client';
import { useEffect,useRef,useState } from 'react';
import { motion,AnimatePresence,useMotionValue,useSpring,useTransform } from 'motion/react';
import {useWeddingReducedMotion} from './MotionPreference';
import {useWeddingData} from './WeddingData';
import {weddingDate} from '@/lib/wedding';
import {useMusic} from '../Music';

export function WeddingEnvelope({onOpen}:{onOpen:()=>void}){
 const {config}=useWeddingData();const [first,second]=config.couple;const initials=[first[0]||'',second[0]||''];
 const dialog=useRef<HTMLDialogElement>(null);const [opening,setOpening]=useState(false);const reduce=useWeddingReducedMotion();const drag=useMotionValue(0);const rotation=useSpring(useTransform(drag,[-150,0],[-16,0]),{stiffness:180,damping:24,mass:.8});
 useEffect(()=>{const current=dialog.current;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';current?.showModal();current?.querySelector<HTMLButtonElement>('button')?.focus();return()=>{current?.close();document.body.style.overflow=overflow;requestAnimationFrame(()=>document.getElementById('w-couple')?.focus({preventScroll:true}));};},[]);
 const music=useMusic();
 const open=()=>{if(!opening){void music?.start();setOpening(true);}};
 return <motion.dialog ref={dialog} className="w-envelope-dialog" aria-labelledby="w-envelope-title" onCancel={event=>{event.preventDefault();void music?.start();onOpen();}} exit={{opacity:0,transition:{duration:.25}}}>
  <div className="w-envelope-light" aria-hidden="true"/>
  <p className="w-eyebrow">UNA CARTA PARA TI</p><h2 id="w-envelope-title">{first} <em>&</em> {second}</h2>
  <div className="w-envelope-stage"><motion.div className="w-folded-envelope" animate={opening?{y:70,rotate:0,opacity:0}:{y:0,rotate:-5,opacity:1}} transition={{duration:reduce?0:.75,delay:reduce?0:.5,ease:[.23,1,.32,1]}} onAnimationComplete={()=>{if(opening)onOpen();}}>
   <div className="w-envelope-back"/><motion.div className="w-letter" animate={opening?{y:-180,rotate:4}:{y:0,rotate:0}} transition={{duration:reduce?0:.65,delay:reduce?0:.15,ease:[.23,1,.32,1]}}><span>EL PRINCIPIO DE TODO</span><strong>{initials[0]} <i>&</i> {initials[1]}</strong><span>{weddingDate(config)}</span></motion.div><div className="w-envelope-folds"/><motion.div className="w-envelope-flap" animate={{rotateX:opening?-180:0}} transition={{duration:reduce?0:.5,ease:[.23,1,.32,1]}}/>
   <AnimatePresence>{!opening&&<motion.button key="seal" className="w-wax-seal" aria-label={`Abrir la carta de ${first} y ${second}`} drag={reduce?false:'y'} dragConstraints={{top:-150,bottom:0}} dragElastic={.12} dragSnapToOrigin style={{y:drag,rotate:rotation}} onDragEnd={(_event,info)=>{if(info.offset.y< -65||info.velocity.y< -420)open();}} onClick={open} whileTap={reduce?undefined:{scale:.96}} exit={{opacity:0,scale:.92,y:-80,transition:{duration:.22}}}><span>{initials[0]}<i>&</i>{initials[1]}</span></motion.button>}</AnimatePresence>
  </motion.div></div><motion.p className="w-envelope-instruction" animate={{opacity:opening?0:1}}>Desliza el sello hacia arriba o tócalo para abrir.</motion.p><div className="w-envelope-date"><span>{weddingDate(config)}</span><i/><span>{config.location||'Ciudad por definir'}</span></div><small>{config.saved?'Invitación local':'Invitación de demostración'}</small>
 </motion.dialog>;
}
