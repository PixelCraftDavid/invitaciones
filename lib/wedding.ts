import { cutoff, demoInvitation, eventTimestamp, getMusic, getWeddingDetails, getWeddingGifts, localRepository, type Invitation, type MusicId, type CustomMusic, type WeddingGifts, type Response, type WeddingMoment, type WeddingPhoto, type WeddingMailJob } from './data.ts';
export type { WeddingMoment } from './data.ts';
export interface WeddingConfig {
  id: string; saved: boolean; couple: [string,string]; date: string; timezone: string; startsAt: string; endsAt: string; deadline: string;
  location: string; companionLimit: number; moments: WeddingMoment[]; music: MusicId; customMusic?:CustomMusic; gifts:WeddingGifts; photo: string; storyPhoto: string; storyTitle: string; message: string; gallery: WeddingPhoto[];
}
export function weddingDate(config: Pick<WeddingConfig,'date'>, options: Intl.DateTimeFormatOptions = {day:'numeric',month:'long',year:'numeric'}) {
  const date=new Date(`${config.date}T12:00:00Z`);
  return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('es-MX',{...options,timeZone:'UTC'}).format(date):'Fecha por definir';
}
export function toWeddingConfig(data: Invitation): WeddingConfig {
  const details=getWeddingDetails(data);
  const instant=(date:string,time:string)=>{try{const value=eventTimestamp({date,time,timezone:data.timezone});return Number.isFinite(value)?new Date(value).toISOString():'';}catch{return '';}};
  const endDay=new Date(`${data.date}T12:00:00Z`);if(details.endNextDay)endDay.setUTCDate(endDay.getUTCDate()+1);
  let deadline='';try{const value=cutoff(data);if(Number.isFinite(value))deadline=new Date(value).toISOString();}catch{}
  return {id:data.id||'elena-nicolas-demo',saved:!!data.id,couple:[data.name.trim()||'Tu nombre',details.partnerName.trim()||'Su nombre'],date:data.date,timezone:data.timezone,startsAt:instant(data.date,data.time),endsAt:instant(Number.isFinite(endDay.getTime())?endDay.toISOString().slice(0,10):'',details.endTime),deadline,location:details.city,companionLimit:data.companions?data.limit:0,music:getMusic(data),customMusic:data.customMusic,gifts:getWeddingGifts(data),photo:data.photo,storyPhoto:details.storyPhoto,storyTitle:details.storyTitle,message:data.message,gallery:details.gallery,moments:details.moments.map((moment,index)=>index===0?{...moment,time:data.time,venue:data.place,address:data.address}:moment)};
}
export const wedding: WeddingConfig = toWeddingConfig(demoInvitation('wedding'));
export interface WeddingResponse { id:string; name:string; email:string; attending:boolean; companions:number; message:string; reminders:boolean; revision:number; passToken:string; updatedAt:string }
export type WeddingJob = WeddingMailJob;
export interface WeddingState { response:WeddingResponse|null; jobs:WeddingJob[] }
export function validateWedding(config:WeddingConfig, input:Pick<WeddingResponse,'name'|'email'|'attending'|'companions'>, now=Date.now()) {
  if(!Number.isFinite(Date.parse(config.deadline))||now>Date.parse(config.deadline)) return 'Las confirmaciones han cerrado.';
  if(!input.name.trim() || input.name.trim().length>120) return 'Escribe tu nombre, hasta 120 caracteres.';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.email.length>254) return 'Revisa tu correo electrónico.';
  if(!Number.isInteger(input.companions)||input.companions<0||input.companions>(input.attending?config.companionLimit:0)) return 'Revisa el número de acompañantes.';
  return '';
}
export function planWeddingMail(config:WeddingConfig,response:WeddingResponse,now=Date.now()):WeddingJob[] {
  const job=(kind:WeddingJob['kind'],dueAt:string):WeddingJob=>({id:`${config.id}:${response.id}:${response.revision}:${kind}`,responseId:response.id,revision:response.revision,kind,dueAt,status:'preview'});
  const jobs=[job('confirmation',new Date(now).toISOString())];
  if(response.attending&&response.reminders) for(const days of [21,7] as const){const due=Date.parse(config.startsAt)-days*86400000;if(due>now)jobs.push(job(`reminder-${days}`,new Date(due).toISOString()));}
  return jobs;
}
export const weddingRepository={
  read(invitationId='elena-nicolas-demo'):WeddingState {
    const token=localStorage.getItem(`candela-guest-${invitationId}`);
    const record=localRepository.responses(invitationId).find(response=>response.id===token);
    if(record)return {response:{id:record.id,name:record.name,email:record.email||'',attending:record.attending,companions:record.companions,message:record.message,reminders:!!record.reminders,revision:record.revision||1,passToken:record.passToken||'',updatedAt:record.updatedAt},jobs:record.mailJobs||[]};
    if(invitationId==='elena-nicolas-demo')return JSON.parse(localStorage.getItem('candela-wedding-demo-v1')||'{"response":null,"jobs":[]}') as WeddingState;
    return {response:null,jobs:[]};
  },
  save(config:WeddingConfig,input:Omit<WeddingResponse,'id'|'revision'|'passToken'|'updatedAt'>):WeddingState {
    const invalid=validateWedding(config,input);if(invalid)throw new Error(invalid);
    const previous=this.read(config.id);
    const response:WeddingResponse={...input,name:input.name.trim(),email:input.email.trim(),message:input.message.trim().slice(0,600),id:previous.response?.id||localStorage.getItem(`candela-guest-${config.id}`)||crypto.randomUUID(),revision:(previous.response?.revision||0)+1,passToken:input.attending?crypto.randomUUID():'',updatedAt:new Date().toISOString()};
    const jobs=[...previous.jobs.map(job=>({...job,status:'cancelled' as const})),...planWeddingMail(config,response)];
    const all=JSON.parse(localStorage.getItem('candela-responses')||'[]') as Response[];
    localStorage.setItem(`candela-guest-${config.id}`,response.id);
    localStorage.setItem('candela-responses',JSON.stringify([...all.filter(record=>!(record.id===response.id&&record.invitationId===config.id)),{...response,invitationId:config.id,mailJobs:jobs}]));
    return {response,jobs};
  },
};

const escapeCalendar=(value:string)=>value.replaceAll('\\','\\\\').replaceAll('\r','').replaceAll('\n','\\n').replaceAll(';','\\;').replaceAll(',','\\,');
const calendarDate=(value:string)=>new Date(value).toISOString().replaceAll('-','').replaceAll(':','').replace(/\.\d{3}/,'');
/** RFC 5545 UTF-8 line folding, stable UID and increasing SEQUENCE for updates. */
export function weddingCalendar(config:WeddingConfig,response:WeddingResponse,now=new Date().toISOString()) {
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Candela//Atelier//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${response.id}@candela.local`,`DTSTAMP:${calendarDate(now)}`,`SEQUENCE:${response.revision}`,`DTSTART:${calendarDate(config.startsAt)}`,`DTEND:${calendarDate(config.endsAt)}`,`SUMMARY:${escapeCalendar(`Boda de ${config.couple.join(' y ')}`)}`,`LOCATION:${escapeCalendar([config.moments[0]?.venue,config.moments[0]?.address].filter(Boolean).join(' · ')||config.location)}`,`DESCRIPTION:${escapeCalendar(`Ceremonia a las ${config.moments[0]?.time || ''}. Black Tie. Demostración local; no acredita una reservación real.`)}`,'END:VEVENT','END:VCALENDAR'];
  const encoder=new TextEncoder();return lines.map(line=>{let result='',part='';for(const char of line){if(encoder.encode(part+char).length>74){result+=part+'\r\n';part=' ';}part+=char;}return result+part;}).join('\r\n')+'\r\n';
}
export const escapeEmail=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function weddingEmail(config:WeddingConfig,response:WeddingResponse,qrSrc='cid:pass.png') {
  const yes=response.attending; const title=yes?'Tu lugar en nuestra historia.':'Gracias por hacérnoslo saber.';
  const instant=new Date(config.startsAt);const dateLabel=new Intl.DateTimeFormat('es-MX',{timeZone:config.timezone,day:'numeric',month:'long',year:'numeric'}).format(instant);const timeLabel=new Intl.DateTimeFormat('es-MX',{timeZone:config.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(instant);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><style>@media(max-width:480px){.email-cell{padding:32px 18px!important}.email-title{font-size:34px!important}.email-wrap{padding:20px 10px!important}}</style></head><body style="margin:0;background:#efebe3;color:#22201c;font-family:Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden">${yes?'Una noche, nuestras personas favoritas y un sí que lo cambia todo.':'Conservamos tu respuesta con cariño.'}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" class="email-wrap" style="padding:40px 16px"><table role="presentation" width="560" cellspacing="0" cellpadding="0" style="width:100%;max-width:560px;table-layout:fixed;background:#141411"><tr><td class="email-cell" style="padding:48px 36px;color:#e9dfca;text-align:center"><p style="font-size:10px;letter-spacing:4px">${escapeEmail(config.couple.join(' & ')).toUpperCase()}</p><h1 class="email-title" style="font:italic 44px Georgia,serif;line-height:1.1;font-weight:normal">${title}</h1><p style="font-size:14px;line-height:1.9;color:#d2c9b8">${escapeEmail(response.name)}, ${yes?'nos hace muy felices celebrar contigo.':'gracias por compartir tu respuesta con nosotros. Te tendremos presente.'}</p>${yes?`<div style="padding:25px 0;border-top:1px solid #474335;border-bottom:1px solid #474335;margin:30px 0"><p style="font:28px Georgia,serif">${escapeEmail(dateLabel)}</p><p style="font-size:12px;line-height:1.8">${escapeEmail(timeLabel)} h · ${escapeEmail(config.location)}<br>Black Tie · ${response.companions+1} persona${response.companions?'s':''}</p><img src="${escapeEmail(qrSrc)}" width="180" height="180" alt="QR de tu pase de demostración" style="display:block;margin:25px auto;background:white;padding:8px;max-width:100%;height:auto"><p style="font-size:10px;color:#b8af9d">PASE DIGITAL · REVISIÓN ${response.revision}</p></div><p style="font-size:13px;line-height:1.9">Guarda el archivo de calendario adjunto.<br>El mejor recuerdo empieza con encontrarnos.</p>`:''}<p style="font:italic 28px Georgia,serif">Con amor,<br>${escapeEmail(config.couple.join(' y '))}</p><p style="font-size:10px;line-height:1.8;color:#b8af9d;margin-top:35px">VISTA PREVIA LOCAL · Este correo no se ha enviado.<br>Datos y lugares de demostración.</p></td></tr></table></td></tr></table></body></html>`;
}
