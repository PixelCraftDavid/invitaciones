'use client';
import {useId,useRef,useState} from 'react';
import {AnimatePresence,motion,useMotionValue,useSpring,useTransform} from 'motion/react';
import {ArrowUpRight,Check,Copy,Gift,RotateCw} from 'lucide-react';
import {isGiftUrl,type WeddingGifts as Gifts} from '@/lib/data';
import {useWeddingData} from './WeddingData';
import {useWeddingReducedMotion} from './MotionPreference';

function TransferCard({gifts}:{gifts:Gifts}){
 const {config}=useWeddingData(),reduce=useWeddingReducedMotion(),[flipped,setFlipped]=useState(false),[copied,setCopied]=useState(''),[error,setError]=useState('');
 const x=useMotionValue(0),y=useMotionValue(0),sx=useSpring(x,{stiffness:180,damping:22,mass:.6}),sy=useSpring(y,{stiffness:180,damping:22,mass:.6});const tilt=useTransform([sx,sy],([a,b])=>`perspective(1000px) rotateX(${b}deg) rotateY(${a}deg)`);
 async function copy(value:string,kind:string){try{await navigator.clipboard.writeText(value);setCopied(kind);setError('');}catch{setError('No pudimos copiarlo. Puedes seleccionar los datos de la tarjeta.');}}
 return <div className="w-transfer"><p className="w-eyebrow">UN GESTO PARA NUESTRA NUEVA VIDA</p><motion.div className="w-transfer-tilt" style={{transform:reduce?'none':tilt}} onPointerMove={event=>{if(reduce||event.pointerType!=='mouse'||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;const rect=event.currentTarget.getBoundingClientRect();x.set(((event.clientX-rect.left)/rect.width-.5)*12);y.set(-((event.clientY-rect.top)/rect.height-.5)*10);}} onPointerLeave={()=>{x.set(0);y.set(0);}}>
 <button type="button" className="w-bank-card" aria-label={flipped?'Volver al frente de la tarjeta':'Ver datos de transferencia'} aria-pressed={flipped} onClick={()=>setFlipped(value=>!value)}>
  <motion.span className="w-bank-inner" animate={{transform:reduce?'none':flipped?'rotateY(180deg)':'rotateY(0deg)'}} transition={reduce?{duration:0}:{type:'spring',duration:.5,bounce:.2}}>
   <span className="w-bank-front" aria-hidden={flipped} style={reduce&&flipped?{visibility:'hidden'}:undefined}><span className="w-bank-corner">CON CARIÑO<br/>PARA SIEMPRE</span><span className="w-bank-chip"/><span className="w-bank-monogram">{config.couple[0][0]}<i>&</i>{config.couple[1][0]}</span><span className="w-bank-couple">{config.couple.join(' & ')}</span><span className="w-bank-hint">UN DETALLE. TODA UNA VIDA. <RotateCw size={15}/></span></span>
   <span className="w-bank-back" aria-hidden={!flipped} style={reduce?{transform:'none',visibility:flipped?'visible':'hidden'}:undefined}><span className="w-bank-back-top">REGALO DE BODA <RotateCw size={15}/></span><span className="w-bank-bank">{gifts.bank}</span><span className="w-bank-account">{gifts.account}</span><span className="w-bank-owner">{gifts.holder}</span><span className="w-bank-concept">CONCEPTO <strong>{gifts.concept}</strong></span></span>
  </motion.span>
 </button></motion.div><p className="w-transfer-instruction">{flipped?'Puedes copiar los datos y usar tu aplicación bancaria.':'Toca la tarjeta para descubrir los datos de transferencia.'}</p>
 {flipped&&<div className="w-transfer-actions"><button className="w-glass" type="button" onClick={()=>void copy(gifts.account.replaceAll(' ',''),'account')}>{copied==='account'?<Check size={15}/>:<Copy size={15}/>} Copiar cuenta</button><button className="w-glass" type="button" onClick={()=>void copy(gifts.concept,'concept')}>{copied==='concept'?<Check size={15}/>:<Copy size={15}/>} Copiar concepto</button></div>}
 <span className="sr-only" role="status">{copied==='account'?'Cuenta copiada.':copied==='concept'?'Concepto copiado.':''}</span>{error&&<p className="w-error" role="alert">{error}</p>}<small>Esta tarjeta muestra los datos de la pareja. No realiza transferencias.</small></div>;
}
export function WeddingGifts(){
 const {config,preview}=useWeddingData(),gifts=config.gifts,reduce=useWeddingReducedMotion(),[open,setOpen]=useState(false),id=useId(),trigger=useRef<HTMLButtonElement>(null);
 if(!gifts.enabled)return null;
 const ideas=gifts.ideas.split('\n').map(value=>value.trim()).filter(Boolean),hasList=!!gifts.listUrl&&isGiftUrl(gifts.listUrl);
 return <section className="w-gifts" id={preview?undefined:'regalos'}><div className="w-gifts-heading"><p className="w-eyebrow">EL REGALO ES ENCONTRARNOS</p><h2>Lo más bonito<br/><em>ya está en la lista.</em></h2><p>Tú, celebrando con nosotros.<br/>Si además quieres tener un detalle, aquí guardamos algunas ideas.</p></div>
 <div className="w-gift-stage"><div className="w-gift-aura" aria-hidden="true"/><motion.button ref={trigger} initial={false} animate={{transform:'scale(1)'}} type="button" className="w-gift-trigger" aria-expanded={open} aria-controls={id} aria-label={open?'Cerrar caja de regalos':'Abrir caja de regalos'} tabIndex={preview?-1:0} onClick={()=>{if(!preview)setOpen(value=>!value);}} whileTap={reduce?undefined:{transform:'scale(.97)'}}>
  <span className="w-gift-object" aria-hidden="true"><span className="w-gift-base"><i/><b>con amor</b></span><motion.span className="w-gift-lid" animate={{transform:open?(reduce?'translateY(-28px)':'translate3d(-12px,-98px,30px) rotateX(-28deg) rotateZ(-8deg)'):'translate3d(0,0,0) rotateX(0deg) rotateZ(0deg)'}} transition={reduce?{duration:0}:{type:'spring',duration:.5,bounce:.2}}><i/><span className="w-gift-bow"><i/><i/></span></motion.span><motion.span className="w-gift-sparkles" animate={{opacity:open?1:0,transform:open?'translateY(-80px)':'translateY(-30px)'}} transition={{duration:reduce?0:.25}}><i>✧</i><i>✦</i><i>✧</i></motion.span></span>
  <span className="w-gift-label"><Gift size={17}/>{open?'Un detalle para nuestra historia':'Toca para descubrir'}<span>{open?'Cerrar la caja':'Abrir la caja'}</span></span>
 </motion.button></div>
 <AnimatePresence initial={false}>{open&&<motion.div className="w-gift-options" id={id} key="gift-options" initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} transition={{duration:reduce?0:.25,ease:[.23,1,.32,1]}} onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);trigger.current?.focus({preventScroll:true});}}}>
  <div className="w-gift-options-inner"><div className="w-gift-ideas"><span className="w-gift-index">I.</span><h3>Pequeños detalles.<br/><em>Grandes recuerdos.</em></h3>{ideas.length>0?<ul>{ideas.map((idea,index)=><li key={index}><span>0{index+1}</span>{idea}</li>)}</ul>:<p>El mejor detalle es compartir este día contigo.</p>}{hasList&&<a className="w-button w-glass" href={gifts.listUrl} target="_blank" rel="noreferrer">{gifts.listTitle||'Ver nuestra lista de regalos'}<ArrowUpRight size={17}/></a>}</div>
  {gifts.transferEnabled&&<TransferCard gifts={gifts}/>}</div>
 </motion.div>}</AnimatePresence>
 </section>;
}
