'use client';
import { useEffect,useMemo,useRef,useState,type ReactNode } from 'react';
import { AnimatePresence,MotionConfig,motion,useMotionValue,useSpring,useScroll,useTransform,useReducedMotion } from 'motion/react';
import { ArrowDown,ArrowUpRight,Check,RotateCw } from 'lucide-react';
import { WeddingEnvelope } from './WeddingEnvelope';
import { WeddingTimeline } from './WeddingTimeline';
import { WeddingRSVP } from './WeddingRSVP';
import { LiquidMetal } from './LiquidMetal';
import { MusicDock,MusicProvider } from '../Music';
import {WeddingData} from './WeddingData';
import {demoInvitation,type Invitation} from '@/lib/data';
import {toWeddingConfig,weddingDate} from '@/lib/wedding';
import PolaroidLineCarousel from '@/components/ui/polaroid-line-carousel';
import {WeddingAtmosphere} from './WeddingAtmosphere';
import {WeddingGarden} from './WeddingGarden';
import {WeddingGifts} from './WeddingGifts';
import {WeddingMotionPreference,useWeddingReducedMotion} from './MotionPreference';

function MagneticLink({href,children}:{href:string;children:ReactNode}){
 const reduce=useWeddingReducedMotion();const x=useMotionValue(0),y=useMotionValue(0);const sx=useSpring(x,{stiffness:180,damping:22,mass:.6}),sy=useSpring(y,{stiffness:180,damping:22,mass:.6});const transform=useTransform([sx,sy],([a,b])=>`translate3d(${a}px,${b}px,0)`);
 return <motion.a className="w-button w-shimmer" href={href} style={{transform:reduce?'none':transform}} whileHover={reduce?undefined:{backgroundColor:'#f0e7d4'}} whileTap={reduce?undefined:{scale:.98}} onPointerMove={event=>{if(reduce||event.pointerType!=='mouse')return;const box=event.currentTarget.getBoundingClientRect();x.set((event.clientX-box.left-box.width/2)*.12);y.set((event.clientY-box.top-box.height/2)*.14);}} onPointerLeave={()=>{x.set(0);y.set(0);}}>{children}<ArrowUpRight size={18}/></motion.a>;
}
function TextReveal({children}:{children:string}){
 const reduce=useWeddingReducedMotion();return <span aria-label={children}>{children.split(' ').map((word,index)=><span className="w-word-mask" key={index} aria-hidden="true"><motion.span initial={false} whileInView={reduce?undefined:{transform:['translateY(12%)','translateY(0%)'],opacity:[.5,1]}} viewport={{once:true,amount:.7}} transition={{duration:.65,delay:index*.045,ease:[.23,1,.32,1]}}>{word}&nbsp;</motion.span></span>)}</span>;
}
function DressCard({kind,title,subtitle}:{kind:'dress'|'suit';title:string;subtitle:string}){
 const [flipped,setFlipped]=useState(false);const [hovered,setHovered]=useState(false);const reduce=useWeddingReducedMotion();const open=flipped||hovered;
 return <button className={`w-dress-card w-dress-${kind}`} onClick={()=>{setFlipped(value=>!value);setHovered(false);}} onMouseEnter={()=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches)setHovered(true);}} onMouseLeave={()=>setHovered(false)} onBlur={()=>setHovered(false)} aria-pressed={flipped} aria-label={`${title}: ${flipped?'volver a inspiración':'ver paleta y detalles'}`}>
  <motion.div className="w-flip-inner" animate={{rotateY:reduce?0:open?180:0}} transition={{type:'spring',stiffness:90,damping:20,mass:.8}}>
  <div className="w-flip-front" aria-hidden={open} style={reduce&&open?{visibility:'hidden'}:undefined}><span className="w-dress-index">{kind==='dress'?'I':'II'}</span><svg viewBox="0 0 260 360" aria-hidden="true">{kind==='dress'?<><defs><linearGradient id="dress-satin" x1="0" x2="1"><stop stopColor="#2b2c29"/><stop offset=".5" stopColor="#73746b"/><stop offset=".7" stopColor="#292b28"/><stop offset="1" stopColor="#45473f"/></linearGradient></defs><path d="M96 40L102 78L111 102L93 144L50 310Q130 345 210 310L167 144L149 102L158 78L164 40L151 38L142 77Q130 86 118 77L109 38Z" fill="url(#dress-satin)"/><path d="M112 110Q130 118 148 110M102 145Q130 155 158 145M117 154L100 316M137 154L162 316" stroke="#b2ad9780" fill="none" strokeWidth="1"/></>:<><path d="M89 45L118 35L130 77L143 35L172 45L199 135L181 148L166 103L168 198L92 198L94 103L79 148L61 135Z" fill="#30322f"/><path d="M118 35L130 77L143 35L151 75L135 102L151 132L138 198L130 184L120 198L110 132L123 102L108 75Z" fill="#56594f"/><path d="M120 37L130 77L143 37" fill="#e8e1d2"/><path d="M130 48L120 42V55ZM130 48L140 42V55Z" fill="#161715"/><path d="M94 201H129L126 324H90ZM132 201H166L170 324H135Z" fill="#292b28"/><path d="M130 105V180" stroke="#aaa68f" strokeWidth=".7"/></>}</svg><div><h3>{title}</h3><p>{subtitle}</p><span>Explorar la paleta <RotateCw size={14}/></span></div></div>
  <div className="w-flip-back" aria-hidden={!open} style={reduce?{transform:'none',visibility:open?'visible':'hidden'}:undefined}><p className="w-eyebrow">VESTIR EL MOMENTO</p><h3>{kind==='dress'?'Una silueta. Toda la elegancia.':'El clásico, a tu manera.'}</h3><div className="w-swatches">{(kind==='dress'?['#3a3c31','#463331','#252822']:['#151614','#272d34','#454638']).map(color=><i key={color} style={{background:color}}/>)}</div><p>{kind==='dress'?'Vestido largo, líneas limpias y tonos profundos. Oliva, borgoña o negro.':'Esmoquin o traje oscuro, camisa clara y calzado formal. Negro, azul noche u oliva oscuro.'}</p><small>Reservamos el blanco y el marfil para la novia.</small><span>Volver a la inspiración <RotateCw size={14}/></span></div>
  </motion.div>
 </button>;
}

const demoWedding=demoInvitation('wedding');
export default function WeddingExperience({data=demoWedding,preview=false,onPersonalize,onExit}:{data?:Invitation;preview?:boolean;onPersonalize?:()=>void;onExit?:()=>void}){
 const config=useMemo(()=>toWeddingConfig(data),[data]);const [first,second]=config.couple;
 const [opened,setOpened]=useState(preview),[ready,setReady]=useState(preview),motionEnabled=true;
 const hero=useRef<HTMLElement>(null),reduce=useReducedMotion();
 const {scrollYProgress}=useScroll({target:hero,offset:['start start','end start']});
 const smooth=useSpring(scrollYProgress,{stiffness:80,damping:28,mass:.8});
 const parallax=useTransform(smooth,value=>`translate3d(0,${value*95}px,0) scale(${1+value*.06})`);
 const nameTransform=useTransform(smooth,value=>`translate3d(0,${value*-80}px,0)`),nameOpacity=useTransform(smooth,[0,.65,1],[1,.8,.1]);
 const envelopeKey=`wedding-envelope-${config.id}`;
 useEffect(()=>{
  if(preview){setOpened(true);setReady(true);return;}
  try{setOpened(sessionStorage.getItem(envelopeKey)==='yes');}catch{setOpened(false);}setReady(true);
  const meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]'),previous=meta?.content;if(meta)meta.content='#11120f';
  return()=>{if(meta&&previous)meta.content=previous;};
 },[envelopeKey,preview]);
 function open(){setOpened(true);try{sessionStorage.setItem(envelopeKey,'yes');}catch{}window.scrollTo({top:0,behavior:'instant'});}
 const animate=motionEnabled&&!reduce&&!preview,Root=preview?'div':'main',Heading=preview?'h2':'h1';
 const photo=config.photo||'/art/wedding-atelier.webp';
 const monogram=<>{first[0]} <i>&</i> {second[0]}</>;
 return <WeddingData.Provider value={{config,preview,invitation:data,onPersonalize,onExit}}><MotionConfig reducedMotion={preview||!motionEnabled?'always':'user'}><MusicProvider id={preview?'none':config.music} customMusic={preview?undefined:config.customMusic}><WeddingMotionPreference.Provider value={preview||!motionEnabled}>
 <Root className="wedding-world" data-motion={animate} data-preview={preview}>
 {!preview&&<WeddingAtmosphere enabled={opened&&animate}/>}
 <div className="wedding-content">
  <AnimatePresence>{ready&&!opened&&!preview&&<WeddingEnvelope key={envelopeKey} onOpen={open}/>}</AnimatePresence>
  <section className="w-hero" ref={hero}>
   <LiquidMetal enabled={opened&&animate}/>
   <div className="w-hero-art"><motion.img src={photo} width="900" height="1350" alt={config.photo?`Fotografía de ${first} y ${second}`:'Alcatraces de marfil, satén champaña y una cinta de plata'} style={{transform:animate?parallax:'none'}} fetchPriority={preview?'auto':'high'}/></div><div className="w-hero-shade" aria-hidden="true"/>
   <header className="w-topline"><span>{monogram}</span><span>{weddingDate(config,{day:'2-digit',month:'2-digit',year:'numeric'}).replaceAll('/',' · ')}</span><a href={preview?undefined:'#asistencia'}>Confirmar <ArrowUpRight size={14}/></a></header>
   <motion.div className={`w-hero-title ${Math.max(first.length,second.length)>14?'w-long-names':''}`} style={{transform:animate?nameTransform:'none',opacity:animate?nameOpacity:1}}>
    <p className="w-eyebrow">EL COMIENZO DE TODO</p><Heading id={preview?undefined:'w-couple'} tabIndex={preview?undefined:-1}>{first}<span><i>&</i> {second}</span></Heading><p>Algunas historias merecen<br/><em>una noche que dure para siempre.</em></p>
   </motion.div>
   <div className="w-hero-bottom"><div><span>{weddingDate(config,{weekday:'long',day:'numeric',month:'long'}).toLocaleUpperCase('es-MX')} · {data.time||'Hora por definir'} H</span><p>{config.location||'Nuestro lugar favorito'}</p></div><a href={preview?undefined:'#historia'} aria-label="Descubrir nuestra historia"><ArrowDown size={19} strokeWidth={1}/><span>EL RESTO DE NUESTRA VIDA<br/>EMPIEZA AQUÍ.</span></a></div><div className="w-side-note" aria-hidden="true">UNA CELEBRACIÓN DE LO QUE SOMOS</div>
  </section>
  <section className="w-story" id={preview?undefined:'historia'}><span className="w-story-number">I.</span><div><p className="w-eyebrow">NUESTRA HISTORIA, CONTIGO</p><h2><TextReveal>{config.storyTitle||'Nuestra historia, contigo.'}</TextReveal></h2><div className="w-story-copy"><span className="w-tiny-flower" aria-hidden="true">&</span><p style={{whiteSpace:'pre-line'}}>{config.message||'Aquí van las palabras que hacen única su historia.'}</p></div></div><figure><img src={config.storyPhoto||photo} width="900" height="1350" loading="lazy" alt={config.storyPhoto||config.photo?`Un recuerdo de ${first} y ${second}`:'Composición botánica de alcatraces y cintas metálicas'}/><figcaption>{first} & {second}<br/><i>Un sí. Infinitas posibilidades.</i></figcaption></figure></section>
  <section className="w-memories" id={preview?undefined:'recuerdos'}><div className="w-memories-heading"><div><p className="w-eyebrow">LAS PEQUEÑAS COSAS, PARA SIEMPRE</p><h2>Lo nuestro,<br/><em>en instantes.</em></h2></div><p>{preview?'Una galería para guardar su historia.':'Desliza los recuerdos. Quédate un momento.'}{config.gallery.some(photo=>photo.demo)&&<small>Ilustraciones de ejemplo · puedes reemplazarlas por tus fotos.</small>}</p></div>
   <PolaroidLineCarousel slides={config.gallery} height={570} cardWidth={285} sag={35} swing={animate?.7:0} autoplay={preview?0:6500} initialIndex={1} motionEnabled={animate} interactive={!preview} ariaLabel={`Recuerdos de ${first} y ${second}`} background="#11120f" ink="#ece4d2" string="#9e9378"/>
  </section>
  <WeddingGarden/><WeddingTimeline/>
  <section className="w-dress" id={preview?undefined:'vestimenta'}><div className="w-dress-heading"><p className="w-eyebrow">EL ARTE DE ESTAR PRESENTE</p><h2>Black Tie.<br/><em>Tu propia firma.</em></h2><p>Elegancia que se siente.<br/>Una noche para vestir de recuerdo.</p><div className="w-dress-note"><span>LA PALETA DE LA NOCHE</span><div><i/><i/><i/><i/></div><p>Ébano. Oliva. Borgoña. Azul noche.<br/>El blanco y el marfil, para la novia.</p></div></div><div className="w-moodboard"><DressCard kind="dress" title="Líneas que perduran." subtitle="Vestido largo · tonos profundos"/><DressCard kind="suit" title="La belleza del clásico." subtitle="Esmoquin · traje oscuro"/></div></section>
  <section className="w-quote"><p>Y si la vida es un instante,</p><h2>que nos encuentre<br/><em>celebrando.</em></h2>{!preview&&<MagneticLink href="#asistencia">Hay un lugar para ti</MagneticLink>}</section>
  <WeddingGifts/><WeddingRSVP/>
  <footer className="w-footer"><div><span>{monogram}</span><p>El mejor recuerdo<br/><em>empieza contigo.</em></p></div><div><p>Una celebración para guardar en el corazón.</p></div></footer>
  </div>{!preview&&<MusicDock motion={animate}/>}
 </Root></WeddingMotionPreference.Provider></MusicProvider></MotionConfig></WeddingData.Provider>;
}
