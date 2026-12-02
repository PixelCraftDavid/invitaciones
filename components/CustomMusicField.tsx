'use client';
import {useRef,useState} from 'react';
import {FileAudio,Upload,X} from 'lucide-react';
import type {CustomMusic} from '@/lib/data';
import {saveMp3,audioDuration} from '@/lib/audio-store';

export function CustomMusicField({value,onChange,onError}:{value?:CustomMusic;onChange:(music:CustomMusic|undefined)=>void;onError:(message:string)=>void}){
 const [loading,setLoading]=useState(false),apply=useRef(onChange);apply.current=onChange;
 return <div className="custom-music-field" aria-busy={loading}><label className="mp3-upload"><Upload size={20}/><span>{loading?'Preparando tu canción…':'Subir mi propia canción'}</span><input aria-label="Subir música MP3" type="file" accept=".mp3,audio/mpeg" disabled={loading} onChange={async event=>{const input=event.currentTarget,file=input.files?.[0];if(!file)return;setLoading(true);try{apply.current(await saveMp3(file));}catch(failure){onError(failure instanceof Error?failure.message:'No pudimos guardar el MP3.');}finally{input.value='';setLoading(false);}}}/></label>{value&&<div className="mp3-current"><FileAudio size={22}/><div><strong>{value.name}</strong><span>{audioDuration(value.duration)} · {(value.size/1_000_000).toFixed(1)} MB · Guardado en este navegador</span></div><button type="button" disabled={loading} aria-label="Quitar mi MP3" onClick={()=>onChange(undefined)}><X size={18}/></button></div>}<p className="field-help">MP3 · hasta 20 MB. Se reproducirá al abrir el sobre. Al volver a entrar, el invitado puede dar play. El archivo permanece en este navegador; compartirlo entre dispositivos requiere almacenamiento remoto.</p></div>;
}
