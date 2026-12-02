'use client';
import { useEffect,useRef,useState } from 'react';
import {createPortal} from 'react-dom';
import { AnimatePresence,LayoutGroup,motion } from 'motion/react';
import {useWeddingReducedMotion} from './MotionPreference';
import { ArrowRight,ArrowUpRight,Check,CalendarDays,Mail,Minus,Plus,X } from 'lucide-react';
import { weddingDate,weddingCalendar,weddingEmail,weddingRepository,type WeddingResponse,type WeddingState } from '../../lib/wedding';
import {useWeddingData} from './WeddingData';
import {firebaseConfigured,readGuestResponseCloud,requireGuestIdentity,saveResponseCloud} from '@/lib/firebase-cloud';
import {planWeddingMail,validateWedding} from '@/lib/wedding';

const spring={type:'spring' as const,stiffness:300,damping:32,mass:.8};
function download(content:string,name:string,type:string){const url=URL.createObjectURL(new Blob([content],{type}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function MetallicConfetti({sequence}:{sequence:number}){
 const reduce=useWeddingReducedMotion();const [active,setActive]=useState(false);const played=useRef(0);
 useEffect(()=>{if(sequence===played.current){setActive(false);return;}played.current=sequence;if(!sequence||reduce){setActive(false);return;}setActive(true);const timer=setTimeout(()=>setActive(false),3500);const stop=()=>{if(document.hidden)setActive(false);};document.addEventListener('visibilitychange',stop);return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',stop);};},[sequence,reduce]);
 if(!active||reduce)return null;
 return createPortal(<div className="w-metal-confetti" aria-hidden="true" key={sequence}>{Array.from({length:38},(_,i)=>{const side=i%2?1:-1;return <motion.i key={i} style={{left:side===1?'0%':'100%',background:['#ddc9a2','#f8e9cb','#9c9384'][i%3]}} initial={{opacity:0,transform:'translate3d(0,0,0) rotate(0deg)'}} animate={{opacity:[0,1,1,0],transform:[`translate3d(0,0,0) rotate(0deg)`,`translate3d(${side*(16+i*7%35)}vw,-${20+i*3%30}vh,0) rotate(130deg)`,`translate3d(${side*(10+i*9%60)}vw,60vh,0) rotate(${320+i*19}deg)`]}} transition={{duration:2.6+i%4*.14,delay:i%5*.035,times:[0,.35,1],ease:'linear'}}/>;})}</div>,document.body);
}
function MailPreview({response,qr,onClose}:{response:WeddingResponse;qr:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{const current=ref.current;const previous=document.activeElement as HTMLElement;const overflow=document.body.style.overflow;current?.showModal();document.body.style.overflow='hidden';return()=>{current?.close();document.body.style.overflow=overflow;previous?.focus({preventScroll:true});};},[]);
 const {config:wedding}=useWeddingData();const html=weddingEmail(wedding,response,qr||'');
 return <dialog ref={ref} className="w-mail-dialog" aria-labelledby="w-mail-title" onCancel={event=>{event.preventDefault();onClose();}}><div className="w-mail-toolbar"><div><h3 id="w-mail-title">Tu confirmación, por correo.</h3><p>Vista previa local · No enviado</p></div><button onClick={onClose} aria-label="Cerrar vista previa del correo"><X size={22}/></button></div><iframe title="Diseño del correo de confirmación" srcDoc={html} sandbox=""/><button className="w-button" onClick={()=>download(html,'confirmacion-demo.html','text/html;charset=utf-8')}>Descargar diseño del correo <ArrowUpRight size={16}/></button></dialog>;
}

export function WeddingRSVP(){
 const {config:wedding,preview,onPersonalize,invitation}=useWeddingData(),reduce=useWeddingReducedMotion();
 const [state,setState]=useState<WeddingState>({response:null,jobs:[]}),[ready,setReady]=useState(false),[answer,setAnswer]=useState<boolean|null>(null);
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[companions,setCompanions]=useState(0),[message,setMessage]=useState(''),[reminders,setReminders]=useState(false);
 const [editing,setEditing]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[qr,setQR]=useState(''),[qrError,setQRError]=useState(''),[qrAttempt,setQRAttempt]=useState(0),[mail,setMail]=useState(false),[sequence,setSequence]=useState(0);
 const result=useRef<HTMLDivElement>(null),pendingResultFocus=useRef(false),responseId=useRef(''),[now,setNow]=useState(Date.now);
 const closed=!Number.isFinite(Date.parse(wedding.deadline))||now>Date.parse(wedding.deadline);
 let deadline='la fecha indicada';try{if(wedding.deadline)deadline=new Intl.DateTimeFormat('es-MX',{timeZone:wedding.timezone,day:'numeric',month:'long',year:'numeric'}).format(new Date(wedding.deadline));}catch{}
 useEffect(()=>{
  if(preview||!wedding.saved){setReady(true);return;}
  const load=async()=>{try{
   let existing=weddingRepository.read(wedding.id);
   if(firebaseConfigured()){
    const token=localStorage.getItem(`candela-guest-${wedding.id}`)||crypto.randomUUID(),user=await requireGuestIdentity();responseId.current=token;
    const cloud=await readGuestResponseCloud(wedding.id,token);
    if(cloud&&cloud.guestUid===user.uid)existing={response:{id:cloud.id,name:cloud.name,email:cloud.email||'',attending:cloud.attending,companions:cloud.companions,message:cloud.message,reminders:!!cloud.reminders,revision:cloud.revision||1,passToken:cloud.passToken||'',updatedAt:cloud.updatedAt},jobs:cloud.mailJobs||[]};
    localStorage.setItem(`candela-guest-${wedding.id}`,token);
   }
   setState(existing);const r=existing.response;
   if(r){setAnswer(r.attending);setName(r.name);setEmail(r.email);setCompanions(r.companions);setMessage(r.message);setReminders(r.reminders);setEditing(false);}
   const params=new URLSearchParams(location.search),pass=params.get('pase'),revision=params.get('v');
   if(pass&&(!r?.attending||pass!==r.passToken||revision!==String(r.revision))){setError('Este pase no coincide con la respuesta disponible o ha sido sustituido.');setEditing(true);}
  }catch(failure){setError(failure instanceof Error?failure.message:'No pudimos leer tu respuesta.');}setReady(true);};void load();
 },[wedding.id,wedding.saved,preview]);
 useEffect(()=>{
  if(preview||!wedding.saved)return;const check=()=>setNow(Date.now()),remaining=Date.parse(wedding.deadline)-Date.now();
  const timer=Number.isFinite(remaining)&&remaining>=0?setTimeout(check,Math.min(remaining+1,86400000)):undefined;
  document.addEventListener('visibilitychange',check);return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',check);};
 },[preview,wedding.saved,wedding.deadline,now]);
 useEffect(()=>{
  let disposed=false;setQR('');setQRError('');const response=state.response;if(!response?.attending)return;
  import('qrcode').then(async module=>{
   const value=`${location.origin}/boda?invite=${encodeURIComponent(wedding.id)}&pase=${encodeURIComponent(response.passToken)}&v=${response.revision}`;
   const image=await module.toDataURL(value,{width:220,margin:3,errorCorrectionLevel:'M',color:{dark:'#191a16',light:'#f6f1e5'}});if(!disposed)setQR(image);
  }).catch(()=>{if(!disposed)setQRError('No pudimos generar la imagen QR.');});return()=>{disposed=true;};
 },[state.response,wedding.id,qrAttempt]);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(answer===null||busy)return;setBusy(true);setError('');
  try{const input={name,email:email.trim(),attending:answer,companions:answer?Math.min(companions,wedding.companionLimit):0,message,reminders:answer&&reminders};let updated:WeddingState;
   if(firebaseConfigured()&&invitation){const invalid=validateWedding(wedding,input);if(invalid)throw new Error(invalid);const previous=state.response,id=previous?.id||responseId.current||crypto.randomUUID(),response:WeddingResponse={...input,id,revision:(previous?.revision||0)+1,passToken:answer?crypto.randomUUID():'',updatedAt:new Date().toISOString()};const jobs=[...state.jobs.map(job=>({...job,status:'cancelled' as const})),...planWeddingMail(wedding,response)];await saveResponseCloud(invitation,{...response,invitationId:wedding.id});localStorage.setItem(`candela-guest-${wedding.id}`,id);updated={response,jobs};}
   else updated=weddingRepository.save(wedding,input);
   pendingResultFocus.current=true;setState(updated);setEditing(false);if(answer&&!reduce)setSequence(value=>value+1);}
  catch(failure){setError(failure instanceof Error?failure.message:'No pudimos guardar tu respuesta.');}finally{setBusy(false);}
 }
 const response=state.response;
 const intro=<div className="w-rsvp-intro"><p className="w-eyebrow">EL ÚLTIMO DETALLE ERES TÚ</p><h2>Hay un lugar<br/><em>con tu nombre.</em></h2><p>Nos ilusiona imaginarte ahí.<br/>Confírmanos antes del {deadline}.</p><span>{weddingDate(wedding).toLocaleUpperCase('es-MX')} · {wedding.location.toLocaleUpperCase('es-MX')}</span></div>;
 if(preview||!wedding.saved)return <section className="w-rsvp" id={preview?undefined:'asistencia'}>{intro}<div className="w-preview-rsvp"><h3>{preview?'El último detalle serán tus invitados.':'Esta historia puede ser la tuya.'}</h3><p>{preview?'La confirmación de asistencia estará disponible al guardar y abrir la invitación.':'Personaliza los nombres, las fotos, el lugar y la música. Guarda tu invitación para probar la confirmación.'}</p>{!preview&&(onPersonalize?<button className="w-button" onClick={onPersonalize}>Personalizar esta boda <ArrowUpRight size={17}/></button>:<a className="w-button" href="/?view=editor&theme=wedding">Personalizar esta boda <ArrowUpRight size={17}/></a>)}<small>{firebaseConfigured()?'Los datos se guardan en Firebase cuando el anfitrión publica la invitación.':'Demostración local · Los datos permanecen en este navegador.'}</small></div></section>;
 return <section className="w-rsvp" id="asistencia">{intro}<div className="w-rsvp-body"><LayoutGroup id={`rsvp-${wedding.id}`}><AnimatePresence mode="wait" initial={false}>
  {!ready?<p key="loading" role="status">Preparando tu lugar…</p>:closed?<div key="closed" className="w-closed"><h3>Las confirmaciones han cerrado.</h3><p>La fecha límite fue el {deadline}. Gracias por acompañar nuestra historia.</p></div>:!editing&&response?<motion.div key="result" className="w-pass-result" ref={result} tabIndex={-1}
    onAnimationComplete={definition=>{if(pendingResultFocus.current&&typeof definition==='object'&&'opacity' in definition&&definition.opacity===1){pendingResultFocus.current=false;result.current?.focus({preventScroll:true});result.current?.scrollIntoView({block:'center',behavior:reduce?'instant':'smooth'});}}}
    initial={{opacity:0,transform:reduce?'none':'translateY(12px)'}} animate={{opacity:1,transform:'translateY(0)'}} exit={{opacity:0,transition:{duration:.15}}} transition={{duration:.25}}>
    <div className="w-result-mark"><Check size={24}/></div><h3>{response.attending?'Nos vemos en el comienzo.':'Gracias por hacérnoslo saber.'}</h3><p>{response.name}{response.attending?` · ${response.companions+1} persona${response.companions?'s':''}`:''}</p><p className="w-local-result" role="status">{firebaseConfigured()?'Respuesta guardada de forma privada en Firebase.':'Respuesta guardada en este navegador.'} No se ha enviado ningún correo.</p>
    {response.attending&&<div className="w-digital-pass"><div><p className="w-eyebrow">TU PASE · DEMOSTRACIÓN</p><h4>{wedding.couple[0]} <i>&</i><br/>{wedding.couple[1]}</h4><span>{weddingDate(wedding,{day:'2-digit',month:'short',year:'numeric'}).toLocaleUpperCase('es-MX')} · {wedding.moments[0]?.time} H</span><small>REVISIÓN {response.revision} · {response.companions+1} PERSONA{response.companions?'S':''}</small></div><div className="w-qr">{qr?<img src={qr} width="150" height="150" alt="QR dinámico de demostración de tu pase"/>:qrError?<><p>{qrError}</p><button onClick={()=>setQRAttempt(value=>value+1)}>Reintentar QR</button></>:<span role="status">Generando QR…</span>}</div></div>}
    <div className="w-pass-actions">{response.attending&&<button onClick={()=>download(weddingCalendar(wedding,response),'nuestra-boda.ics','text/calendar;charset=utf-8')}><CalendarDays size={17}/> Añadir al calendario <ArrowUpRight size={16}/></button>}<button onClick={()=>setMail(true)}><Mail size={17}/> Ver correo de confirmación <ArrowUpRight size={16}/></button><button onClick={()=>setEditing(true)}>Modificar mi respuesta <ArrowRight size={16}/></button></div><small>El pase QR es local y no acredita acceso a un evento real.{response.reminders?' Recordatorios preparados como demostración; no están programados para envío.':''}</small>
   </motion.div>:<motion.form key="form" onSubmit={submit} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,transition:{duration:.15}}}>
    <div className="w-choice" role="group" aria-label="¿Celebrarás con nosotros?">{[{value:true,label:'Sí, celebraré con ustedes'},{value:false,label:'No podré acompañarlos'}].map(option=><motion.button key={String(option.value)} type="button" onClick={()=>{setAnswer(option.value);if(!option.value)setCompanions(0);}} aria-pressed={answer===option.value} whileTap={reduce?undefined:{scale:.985}}><span>{answer===option.value&&<motion.i layoutId="w-rsvp-selection" transition={reduce?{duration:0}:spring}/>}</span>{option.label}{answer===option.value&&<Check size={17}/>}</motion.button>)}</div>
    <div className="w-rsvp-fields"><label>Tu nombre completo<input required maxLength={120} autoComplete="name" value={name} onChange={event=>setName(event.target.value)} placeholder="Como te gusta que te llamen"/></label><label>Correo electrónico<input required maxLength={254} type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} placeholder="nombre@ejemplo.com"/></label><p className="w-field-note">{firebaseConfigured()?'Tu respuesta es privada y solo la pareja podrá verla. No enviaremos correos.':'Demostración local. Puedes usar un correo de prueba.'}</p>
     {answer===true&&wedding.companionLimit>0&&<motion.div layout className="w-companions"><div><span>¿Vienes con alguien?</span><small>Hasta {wedding.companionLimit} acompañante{wedding.companionLimit===1?'':'s'}</small></div><div><motion.button type="button" aria-label="Quitar acompañante" disabled={companions===0} onClick={()=>setCompanions(value=>Math.max(0,value-1))} whileTap={reduce?undefined:{scale:.94}}><Minus size={17}/></motion.button><span aria-live="polite" aria-atomic="true">{Math.min(companions,wedding.companionLimit)}</span><motion.button type="button" aria-label="Añadir acompañante" disabled={companions>=wedding.companionLimit} onClick={()=>setCompanions(value=>Math.min(wedding.companionLimit,value+1))} whileTap={reduce?undefined:{scale:.94}}><Plus size={17}/></motion.button></div></motion.div>}
     <label>Unas palabras para nosotros <span>opcional</span><textarea maxLength={600} value={message} onChange={event=>setMessage(event.target.value)} placeholder="Los buenos deseos también hacen la fiesta."/></label>
     {answer===true&&<label className="w-check"><input type="checkbox" checked={reminders} onChange={event=>setReminders(event.target.checked)}/><span>Me gustaría recibir los detalles antes de la boda.<small>Preferencia local de demostración. No se enviarán recordatorios.</small></span></label>}
     <motion.button className="w-button w-shimmer" disabled={answer===null||busy} whileTap={reduce?undefined:{scale:.98}}>{busy?'Guardando…':'Guardar mi respuesta'}<ArrowUpRight size={18}/></motion.button>
    </div>
   </motion.form>}
  </AnimatePresence></LayoutGroup>{error&&<p className="w-error" role="alert">{error}</p>}<p className="w-rsvp-privacy">Tus palabras son para la pareja. Esta página no muestra las respuestas de otras personas. {firebaseConfigured()?'La pareja las consulta en su panel autenticado.':'Demostración local; los datos permanecen en este navegador.'}</p></div>
  <MetallicConfetti sequence={sequence}/><AnimatePresence>{mail&&response&&<MailPreview response={response} qr={qr} onClose={()=>setMail(false)}/>}</AnimatePresence>
 </section>;
}
