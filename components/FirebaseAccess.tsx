'use client';

import {useState} from 'react';
import {createHost,signInHost} from '@/lib/firebase-cloud';

export function FirebaseAccess({onSuccess}:{onSuccess:()=>void}){
 const [create,setCreate]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError('');try{await (create?createHost(email,password):signInHost(email,password));onSuccess();}catch(failure){setError(failure instanceof Error?failure.message:'No pudimos iniciar sesión. Revisa tu correo y contraseña.');}finally{setBusy(false);}}
 return <main className="firebase-access"><div className="firebase-access-card"><p className="firebase-access-kicker">CANDELA · TU ESTUDIO</p><h1>{create?'Empieza por tu cuenta.':'Qué gusto verte.'}</h1><p>Inicia sesión para guardar invitaciones y consultar las respuestas privadas que llegan a tu evento.</p><form onSubmit={submit}><label>Correo electrónico<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Contraseña<input type="password" required minLength={6} autoComplete={create?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button" disabled={busy}>{busy?'Conectando…':create?'Crear mi cuenta':'Iniciar sesión'}</button></form>{error&&<p role="alert" className="firebase-access-error">{error}</p>}<button className="firebase-access-switch" onClick={()=>{setCreate(value=>!value);setError('');}}>{create?'Ya tengo una cuenta':'Crear una cuenta de anfitrión'}</button><small>Autenticación segura de Firebase. Tus invitados no tienen acceso a los nombres ni a los mensajes del panel.</small></div></main>;
}
