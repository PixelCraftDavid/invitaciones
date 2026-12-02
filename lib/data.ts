export type BirthdayThemeId = 'orbit' | 'party' | 'table';
export type ThemeId = BirthdayThemeId | 'wedding';
export type MusicId = 'dembow' | 'house' | 'disco' | 'cosmic' | 'none' | 'custom';
export interface CustomMusic {id:string;name:string;size:number;duration:number;mime:'audio/mpeg';url?:string}
export interface WeddingGifts {enabled:boolean;listTitle:string;listUrl:string;ideas:string;transferEnabled:boolean;bank:string;holder:string;account:string;concept:string}
export const defaultWeddingGifts:WeddingGifts={enabled:true,listTitle:'Nuestra lista de regalos',listUrl:'',ideas:'Un detalle para nuestro hogar.\nUna experiencia para compartir.\nUn recuerdo elegido con cariño.',transferEnabled:false,bank:'',holder:'',account:'',concept:'Regalo de boda'};
export function getWeddingGifts(i:Invitation):WeddingGifts{return {...defaultWeddingGifts,...i.wedding?.gifts};}
export function isGiftUrl(value:string):boolean{try{const url=new URL(value);return url.protocol==='https:'||url.protocol==='http:';}catch{return false;}}
export const soundtracks: { id: MusicId; name: string; bpm: number; description: string }[] = [
  { id: 'dembow', name: 'Dembow de medianoche', bpm: 96, description: 'Reggaetón instrumental · bajo cálido y percusión' },
  { id: 'house', name: 'Horas doradas', bpm: 120, description: 'House suave · acordes y pulso de club' },
  { id: 'disco', name: 'Cereza en la pista', bpm: 112, description: 'Disco instrumental · groove y brillo' },
  { id: 'cosmic', name: 'Viaje a otro planeta', bpm: 100, description: 'Pop espacial · melodías ligeras y sintetizadores' },
  { id: 'none', name: 'Sin música', bpm: 0, description: 'Solo el ambiente de tu invitación' },
];
export interface WeddingMoment { id: string; time: string; title: string; subtitle: string; venue: string; address: string; description: string; icon: 'ceremony' | 'cocktail' | 'party'; nextDay?: boolean; latitude?: number; longitude?: number }
export interface WeddingPhoto { id: string; image?: string; title: string; caption: string; alt: string; palette?: 'dawn' | 'alpine' | 'dusk' | 'mist'; seed?: number; demo?: boolean }
export interface WeddingDetails { partnerName: string; city: string; storyTitle: string; storyPhoto: string; endTime: string; endNextDay: boolean; moments: WeddingMoment[]; gallery: WeddingPhoto[]; gifts?:WeddingGifts }
export interface WeddingMailJob { id:string; responseId:string; revision:number; kind:'confirmation'|'reminder-21'|'reminder-7'; dueAt:string; status:'preview'|'cancelled' }
export interface Invitation { id: string; theme: ThemeId; name: string; age: string; date: string; time: string; timezone: string; place: string; address: string; message: string; photo: string; deadline: string; companions: boolean; limit: number; music?: MusicId; customMusic?:CustomMusic; wedding?: WeddingDetails; ownerUid?:string }
export interface Response { id: string; invitationId: string; name: string; attending: boolean; companions: number; message: string; updatedAt: string; email?: string; reminders?: boolean; revision?: number; passToken?: string; mailJobs?: WeddingMailJob[] }
export const defaultWeddingDetails: WeddingDetails = {
  partnerName:'Nicolás',city:'San Miguel de Allende, Guanajuato',storyTitle:'No fue un instante. Fueron todos.',storyPhoto:'',endTime:'02:00',endNextDay:true,
  moments:[
    {id:'ceremony',time:'17:00',title:'El sí.',subtitle:'La ceremonia',venue:'Capilla del jardín',address:'San Miguel de Allende, Guanajuato',description:'El momento que lo cambia todo. Acompáñanos a celebrar el comienzo de nuestra vida juntos. Te sugerimos llegar quince minutos antes.',icon:'ceremony'},
    {id:'cocktail',time:'18:30',title:'El brindis.',subtitle:'Cóctel al atardecer',venue:'Patio de los olivos',address:'San Miguel de Allende, Guanajuato',description:'La luz de la tarde, una copa en la mano y nuestras personas favoritas. El mejor preludio para una noche inolvidable.',icon:'cocktail'},
    {id:'party',time:'20:00',title:'La noche.',subtitle:'Cena y celebración',venue:'Casa de los Olivos',address:'San Miguel de Allende, Guanajuato',description:'Una mesa para compartir, historias que se cruzan y una pista que nos espera. El resto, que lo escriba la música.',icon:'party'},
  ],
  gallery:[
    {id:'journey',title:'Nuestro primer viaje',caption:'El comienzo de todos los caminos compartidos.',alt:'Paisaje de montaña de ejemplo',palette:'dawn',seed:3,demo:true},
    {id:'weekend',title:'Sin prisa, contigo',caption:'Esos días que nunca queremos que terminen.',alt:'Paisaje alpino de ejemplo',palette:'alpine',seed:8,demo:true},
    {id:'sunset',title:'Siempre este lugar',caption:'Nuestra hora favorita es la que compartimos.',alt:'Paisaje al atardecer de ejemplo',palette:'dusk',seed:14,demo:true},
    {id:'together',title:'Todo lo que viene',caption:'Todavía quedan tantos recuerdos por hacer.',alt:'Paisaje de valle de ejemplo',palette:'mist',seed:21,demo:true},
  ],
};
export function getWeddingDetails(i: Invitation): WeddingDetails { return i.wedding || defaultWeddingDetails; }
export function invitationName(i: Invitation) { return i.theme==='wedding' ? `${i.name} & ${getWeddingDetails(i).partnerName}` : i.name; }
export const themes = [
  { id: 'party' as const, name: 'Afterparty', category: 'Adolescentes', description: 'Cromo, luz violeta y cero ganas de irse.', tag: 'QUE NO PARE LA NOCHE', art: '/art/club-v3.webp', music: 'dembow' as MusicId, color: '#d9f784' },
  { id: 'table' as const, name: 'Club Cereza', category: 'Adultos', description: 'Merlot, satén y un cumpleaños con mucho gusto.', tag: 'LA CEREZA DE ESTE AÑO', art: '/art/cherry-v3.webp', music: 'disco' as MusicId, color: '#fac5d5' },
  { id: 'orbit' as const, name: 'Planeta Fiesta', category: 'Infantiles', description: 'Un pequeño gran viaje fuera de este mundo.', tag: 'NOS VEMOS EN OTRA ÓRBITA', art: '/art/orbit-v3.webp', music: 'cosmic' as MusicId, color: '#f0f49d' },
  { id: 'wedding' as const, name: 'Atelier · Black Tie', category: 'Bodas', description: 'Ébano, champaña y una historia que se toca.', tag: 'EL COMIENZO DE TODO', art: '/art/wedding-atelier.webp', music: 'house' as MusicId, color: '#d7c5a0' },
];
export function getTheme(id: ThemeId) { return themes.find(theme => theme.id === id)!; }
export function getMusic(invitation: Pick<Invitation, 'theme' | 'music' | 'customMusic'>): MusicId { return invitation.music==='custom'&&invitation.customMusic?'custom':soundtracks.some(track => track.id === invitation.music) ? invitation.music! : getTheme(invitation.theme).music; }
export const initial: Invitation = { id: '', theme: 'table', name: 'Mariana', age: '30', date: '2026-11-21', time: '18:00', timezone: 'America/Mexico_City', place: 'Jardín de la casa', address: 'Colonia Roma, Ciudad de México', message: 'Hay años que merecen celebrarse bonito. Ven a compartir una tarde de risas, música y un brindis por todo lo que viene.', photo: '', deadline: '2026-11-20', companions: true, limit: 2 };
export function cutoff(i: Invitation): number { const guess = new Date(`${i.deadline}T23:59:59Z`); const parts = new Intl.DateTimeFormat('en-US', { timeZone: i.timezone, timeZoneName: 'longOffset' }).formatToParts(guess); const offset = parts.find(p => p.type === 'timeZoneName')?.value.replace('GMT', '') || '+00:00'; return Date.parse(`${i.deadline}T23:59:59${offset === '' ? '+00:00' : offset}`); }
export function validate(i: Invitation): string {
  if (!i.name.trim() || !i.place.trim() || !i.date || !i.time || !i.deadline) return 'Completa nombre, fecha, hora, lugar y fecha límite.';
  try { if(!Number.isFinite(eventTimestamp(i))||!Number.isFinite(cutoff(i)))return 'Revisa las fechas, la hora y la zona horaria.'; } catch { return 'Elige una zona horaria válida.'; }
  if (i.deadline > i.date) return 'La fecha límite no puede ser posterior al evento.';
  if (!Number.isInteger(i.limit) || i.limit < 0 || i.limit > 10) return 'El límite debe estar entre 0 y 10.';
  if(i.music==='custom'){if(!i.customMusic?.id||!i.customMusic.name.trim()||i.customMusic.mime!=='audio/mpeg'||i.customMusic.size<=0||i.customMusic.size>20_000_000||!Number.isFinite(i.customMusic.duration)||i.customMusic.duration<=0)return 'Sube un archivo MP3 válido, de hasta 20 MB.';}
  else if (i.music !== undefined && !soundtracks.some(track => track.id === i.music)) return 'Elige un ambiente musical disponible.';
  if(i.theme==='wedding') {
    const details=getWeddingDetails(i);
    const gifts=getWeddingGifts(i);
    if(gifts.enabled&&gifts.listUrl&&!isGiftUrl(gifts.listUrl))return 'La lista de regalos necesita un enlace completo http o https.';
    if(gifts.enabled&&gifts.transferEnabled&&(!gifts.bank.trim()||!gifts.holder.trim()||!gifts.account.trim()||!gifts.concept.trim()))return 'Completa banco, titular, cuenta y concepto de la transferencia.';
    if(!i.address.trim())return 'Completa la dirección de la ceremonia.';
    if(!details.partnerName.trim()||!details.city.trim())return 'Completa el segundo nombre y la ciudad de la boda.';
    if(details.gallery.length>8)return 'Puedes añadir hasta 8 fotografías a la galería.';
    if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(details.endTime))return 'Revisa la hora de fin de la boda.';
    let previous=Number(i.time.replace(':',''));
    for(const [index,moment] of details.moments.entries()) {
      if(!moment.venue.trim()||!moment.address.trim())return 'Completa el lugar y la dirección de cada momento.';
      if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(moment.time))return 'Revisa las horas del cronograma.';
      const time=(index===0?Number(i.time.replace(':','')):Number(moment.time.replace(':','')))+(moment.nextDay?2400:0);
      if(time<previous)return 'Los momentos deben seguir un orden cronológico. Marca «Al día siguiente» si corresponde.';
      previous=time;
      if((moment.latitude!==undefined&&!Number.isFinite(moment.latitude))||(moment.longitude!==undefined&&!Number.isFinite(moment.longitude))||Math.abs(moment.latitude||0)>90||Math.abs(moment.longitude||0)>180)return 'Revisa las coordenadas de ubicación.';
      if((moment.latitude===undefined)!==(moment.longitude===undefined))return 'Indica latitud y longitud juntas, o deja ambas vacías.';
    }
    const end=Number(details.endTime.replace(':',''))+(details.endNextDay?2400:0);
    if(end<previous)return 'La hora de fin debe ser posterior al último momento.';
  }
  return '';
}
export interface Repository { invitations(): Invitation[]; responses(id: string): Response[]; save(i: Invitation): void; respond(i: Invitation, r: Response): void }
export const localRepository: Repository = { invitations: () => JSON.parse(localStorage.getItem('candela-invitations') || '[]') as Invitation[], responses: id => (JSON.parse(localStorage.getItem('candela-responses') || '[]') as Response[]).filter(r => r.invitationId === id), save(i) { const all = this.invitations(); localStorage.setItem('candela-invitations', JSON.stringify([...all.filter(x => x.id !== i.id), i])); }, respond(i,r) { if (Date.now() > cutoff(i)) throw new Error('Las confirmaciones están cerradas.'); if (!r.name.trim()) throw new Error('Escribe tu nombre.'); if (r.companions < 0 || !Number.isInteger(r.companions) || r.companions > (i.companions && r.attending ? i.limit : 0)) throw new Error('Revisa el número de acompañantes.'); const all = JSON.parse(localStorage.getItem('candela-responses') || '[]') as Response[]; localStorage.setItem('candela-responses', JSON.stringify([...all.filter(x => !(x.id === r.id && x.invitationId === i.id)),r])); } };

export function demoInvitation(theme: ThemeId): Invitation {
 if(theme==='wedding')return {...initial,id:'',theme,name:'Elena',age:'',date:'2027-05-22',time:'17:00',deadline:'2027-05-01',place:'Capilla del jardín',address:defaultWeddingDetails.city,message:'Las conversaciones sin reloj. Los viajes sin mapa. La certeza de habernos encontrado.\n\nAhora queremos celebrar todo lo que nos trajo hasta aquí, rodeados de quienes hacen nuestra vida más bonita.',wedding:structuredClone(defaultWeddingDetails)};
 const examples = {
 orbit: { name: 'Mateo', age: '7', time: '16:00', place: 'Jardín de las estrellas', message: '¡Estamos listos para despegar! Te espero para una tarde de aventuras, pastel y grandes descubrimientos. Trae toda tu imaginación: nuestro destino es pasarlo increíble.' },
 party: { name: 'Valentina', age: '16', time: '19:00', place: 'Terraza de la casa', message: 'Un año más, una playlist nueva y todas las ganas de celebrar. Ven a bailar, reírte y crear esos recuerdos que se quedan para siempre. La noche empieza cuando llegas tú.' },
 table: { name: 'Mariana', age: '30', time: '18:00', place: 'Jardín de la casa', message: 'Hay años que merecen celebrarse bonito. Ven a compartir una tarde de risas, música y un brindis por todo lo que viene.' }
 };
 return { ...initial, ...examples[theme], theme, id: '' };
}

/** Convert the event's wall clock to an instant in its explicitly selected zone. */
export function eventTimestamp(i: Pick<Invitation, 'date' | 'time' | 'timezone'>): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.date) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(i.time)) return NaN;
  const wanted = Date.parse(`${i.date}T${i.time}:00Z`);
  if (!Number.isFinite(wanted) || new Date(wanted).toISOString().slice(0,10) !== i.date) return NaN;
  let candidate = wanted;
  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: i.timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  for (let attempt = 0; attempt < 3; attempt++) {
    const parts = formatter.formatToParts(candidate);
    const part = (name: string) => parts.find(p => p.type === name)?.value || '00';
    const represented = Date.parse(`${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}:${part('second')}Z`);
    const adjustment = wanted - represented;
    candidate += adjustment;
    if (!adjustment) break;
  }
  return candidate;
}
