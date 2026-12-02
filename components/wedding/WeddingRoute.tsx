'use client';
import {useEffect,useState} from 'react';
import {demoInvitation,localRepository,type Invitation} from '@/lib/data';
import {firebaseConfigured,getInvitationCloud} from '@/lib/firebase-cloud';
import WeddingExperience from './WeddingExperience';

export default function WeddingRoute(){
 const [data,setData]=useState<Invitation|null>(null),[ready,setReady]=useState(false),[error,setError]=useState('');
 useEffect(()=>{const load=async()=>{try{const id=new URLSearchParams(location.search).get('invite');const invitation=id?(firebaseConfigured()?await getInvitationCloud(id):localRepository.invitations().find(item=>item.id===id&&item.theme==='wedding')):demoInvitation('wedding');if(invitation&&invitation.theme==='wedding')setData(invitation);else setError('No encontramos esta invitación. Comprueba el enlace y la conexión.');}catch(failure){setError(failure instanceof Error?failure.message:'No pudimos cargar esta invitación. Comprueba la conexión.');}setReady(true);};void load();},[]);
 if(!ready)return <div className="studio-loading" role="status">Preparando su historia…</div>;
 if(!data)return <main className="wedding-missing"><p>CANDELA ATELIER</p><h1>Esta historia vive<br/><em>en otro lugar.</em></h1><p role="status">{error}</p><a className="button" href="/?view=themes">Explorar los diseños</a></main>;
 return <WeddingExperience data={data}/>;
}
