import type {CustomMusic} from './data';

export const MAX_MP3_BYTES=20_000_000;
export function validateMp3File(file:{name:string;size:number;type:string},header:Uint8Array):string{
 if(!/\.mp3$/i.test(file.name)||!['','audio/mpeg','audio/mp3','audio/x-mpeg','application/octet-stream'].includes(file.type))return 'Elige un archivo de música en formato MP3.';
 if(file.size<=0||file.size>MAX_MP3_BYTES)return 'El MP3 debe pesar entre 1 byte y 20 MB.';
 const id3=header[0]===73&&header[1]===68&&header[2]===51;
 const frame=header[0]===255&&(header[1]&224)===224&&(header[1]&24)!==8&&(header[1]&6)!==0;
 return id3||frame?'':'Este archivo no parece un MP3 válido.';
}
interface AudioAsset {id:string;blob:Blob}
function database():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined'){reject(new Error('Este navegador no permite guardar música local.'));return;}
  const request=indexedDB.open('candela-media',1);let expired=false;
  const timer=setTimeout(()=>{expired=true;reject(new Error('No pudimos abrir el almacenamiento de música. Cierra otras pestañas e inténtalo de nuevo.'));},8000);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('music'))request.result.createObjectStore('music',{keyPath:'id'});};
  request.onerror=()=>{clearTimeout(timer);reject(new Error('No pudimos abrir el almacenamiento de música.'));};
  request.onsuccess=()=>{clearTimeout(timer);if(expired){request.result.close();return;}request.result.onversionchange=()=>request.result.close();resolve(request.result);};
 });
}
export const audioStore={
 async put(id:string,blob:Blob){const db=await database();try{await new Promise<void>((resolve,reject)=>{const transaction=db.transaction('music','readwrite');transaction.objectStore('music').put({id,blob} satisfies AudioAsset);transaction.oncomplete=()=>resolve();transaction.onabort=transaction.onerror=()=>reject(new Error('No hay espacio para guardar este MP3. Prueba con un archivo más pequeño.'));});}finally{db.close();}},
 async get(id:string):Promise<Blob>{const db=await database();try{return await new Promise<Blob>((resolve,reject)=>{const transaction=db.transaction('music','readonly'),request=transaction.objectStore('music').get(id);request.onsuccess=()=>{const asset=request.result as AudioAsset|undefined;if(asset?.blob instanceof Blob)resolve(asset.blob);else reject(new Error('Este MP3 no está disponible en este navegador. Vuelve a subirlo desde el editor.'));};request.onerror=()=>reject(new Error('No pudimos leer la música guardada.'));});}finally{db.close();}},
};
function durationOf(blob:Blob):Promise<number>{
 return new Promise((resolve,reject)=>{const audio=new Audio(),url=URL.createObjectURL(blob);const clear=()=>{clearTimeout(timer);audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);};const timer=setTimeout(()=>{clear();reject(new Error('No pudimos leer este MP3. Prueba con otro archivo.'));},8000);
  audio.preload='metadata';audio.onloadedmetadata=()=>{const duration=audio.duration;audio.onloadedmetadata=audio.onerror=null;clear();Number.isFinite(duration)&&duration>0?resolve(duration):reject(new Error('El MP3 no tiene una duración válida.'));};audio.onerror=()=>{audio.onloadedmetadata=audio.onerror=null;clear();reject(new Error('Tu navegador no puede reproducir este MP3. Prueba con otro archivo.'));};audio.src=url;
 });
}
export async function saveMp3(file:File):Promise<CustomMusic>{
 const invalid=validateMp3File(file,new Uint8Array(await file.slice(0,10).arrayBuffer()));if(invalid)throw new Error(invalid);
 const duration=await durationOf(file),id=crypto.randomUUID();await audioStore.put(id,new Blob([file],{type:'audio/mpeg'}));
 return {id,name:file.name,size:file.size,duration,mime:'audio/mpeg'};
}
export function audioDuration(seconds:number){return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;}
