'use client';
import {useEffect,useRef,useState} from 'react';
import {useInView} from 'motion/react';
export function WeddingAtmosphere({enabled}:{enabled:boolean}){
 const ref=useRef<HTMLDivElement>(null),visible=useInView(ref),[awake,setAwake]=useState(true);
 useEffect(()=>{const sync=()=>setAwake(!document.hidden);sync();document.addEventListener('visibilitychange',sync);return()=>document.removeEventListener('visibilitychange',sync);},[]);
 return <div ref={ref} className="w-aurora" aria-hidden="true" data-running={enabled&&visible&&awake}><div className="w-aurora-current"/><div className="w-aurora-glow"/><div className="w-aurora-grain"/></div>;
}
