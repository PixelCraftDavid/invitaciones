'use client';

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence, signInAnonymously, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, getFirestore, query, setDoc, Timestamp, where } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { cutoff, type Invitation, type Response } from './data';
import { audioStore } from './audio-store';

const config = {
 apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
 authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
 projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
 appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
 storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
};
export const firebaseConfigured = () => Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
export type CloudResponse=Response&{guestUid:string};
function services() {
 if (!firebaseConfigured()) throw new Error('Conecta tu proyecto Firebase en .env.local antes de usar la base de datos compartida.');
 const app = getApps().length ? getApp() : initializeApp(config);
 return { auth: getAuth(app), db: getFirestore(app), storage: config.storageBucket?getStorage(app,config.storageBucket):null };
}
let persistence: Promise<void> | undefined;
export async function firebaseUser(): Promise<User | null> {
 const { auth } = services();
 persistence ||= setPersistence(auth, browserLocalPersistence);
 await persistence;
 return auth.authStateReady().then(() => auth.currentUser);
}
export async function watchFirebaseUser(callback:(user:User|null)=>void) {
 const {auth}=services(); persistence ||= setPersistence(auth,browserLocalPersistence); await persistence;
 return onAuthStateChanged(auth,callback);
}
export async function signInHost(email:string,password:string){const {auth}=services();await (persistence ||= setPersistence(auth,browserLocalPersistence));return signInWithEmailAndPassword(auth,email.trim(),password);}
export async function createHost(email:string,password:string){const {auth}=services();await (persistence ||= setPersistence(auth,browserLocalPersistence));return createUserWithEmailAndPassword(auth,email.trim(),password);}
export async function signOutFirebase(){const {auth}=services();return signOut(auth);}
async function guestUser():Promise<User>{const user=await firebaseUser();if(user)return user;const {auth}=services();return (await signInAnonymously(auth)).user;}

function dataUrlBlob(value:string):Blob {
 const match=value.match(/^data:([^;,]+)?;base64,(.*)$/);if(!match)throw new Error('La imagen seleccionada no se puede subir.');
 const raw=atob(match[2]);const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return new Blob([bytes],{type:match[1]||'application/octet-stream'});
}
async function uploadImage(value:string,path:string):Promise<string>{
 if(!value.startsWith('data:'))return value;
 const {storage}=services();if(!storage)throw new Error('Configura Firebase Storage para compartir las fotografías.');const file=dataUrlBlob(value);const target=ref(storage,path);await uploadBytes(target,file,{contentType:file.type});return getDownloadURL(target);
}
async function cloudMedia(input:Invitation):Promise<Invitation>{
 const {uid}=await firebaseUser()||{uid:''};if(!uid)throw new Error('Inicia sesión para publicar tus invitaciones.');
 const path=`invitations/${uid}/${input.id}`;const result:Invitation={...input,photo:await uploadImage(input.photo,`${path}/cover`)};
 if(result.customMusic?.id&&!result.customMusic.url){const {storage}=services();if(!storage)throw new Error('Configura Firebase Storage para compartir el MP3.');const blob=await audioStore.get(result.customMusic.id);const asset=ref(storage,`${path}/music-${result.customMusic.id}.mp3`);await uploadBytes(asset,blob,{contentType:'audio/mpeg'});result.customMusic={...result.customMusic,url:await getDownloadURL(asset)};}
 if(result.wedding){result.wedding={...result.wedding,storyPhoto:await uploadImage(result.wedding.storyPhoto,`${path}/story`),gallery:await Promise.all(result.wedding.gallery.map(async photo=>({...photo,image:photo.image?await uploadImage(photo.image,`${path}/gallery-${photo.id}`):undefined})))};}
 return result;
}
export async function saveInvitationCloud(input:Invitation){
 const {db}=services(),user=await firebaseUser();if(!user||user.isAnonymous)throw new Error('Inicia sesión en Tu estudio para guardar una invitación en Firebase.');
 const saved=await cloudMedia(input),event={...saved,ownerUid:user.uid,deadlineAt:cutoff(saved)};
 await setDoc(doc(db,'invitations',saved.id),event);return saved;
}
export async function getInvitationCloud(id:string):Promise<Invitation|null>{
 const {db}=services();const snapshot=await getDoc(doc(db,'invitations',id));if(!snapshot.exists())return null;
 const {ownerUid:_ownerUid,deadlineAt:_deadlineAt,...data}=snapshot.data();return data as Invitation;
}
export async function listInvitationsCloud():Promise<Invitation[]>{
 const {db}=services(),user=await firebaseUser();if(!user||user.isAnonymous)return [];
 const records=await getDocs(query(collection(db,'invitations'),where('ownerUid','==',user.uid)));
 return records.docs.map(record=>{const {ownerUid:_ownerUid,deadlineAt:_deadlineAt,...data}=record.data();return data as Invitation;});
}
export async function listResponsesCloud(invitationId:string):Promise<Response[]>{
 const {db}=services();await guestUser();
 const records=await getDocs(collection(db,'invitations',invitationId,'responses'));
 return records.docs.map(record=>record.data() as Response);
}
export async function readGuestResponseCloud(invitationId:string,responseId:string):Promise<CloudResponse|null>{
 const {db}=services();await guestUser();const snapshot=await getDoc(doc(db,'invitations',invitationId,'responses',responseId));return snapshot.exists()?snapshot.data() as CloudResponse:null;
}
export async function saveResponseCloud(invitation:Invitation,response:Response):Promise<void>{
 if(Date.now()>cutoff(invitation))throw new Error('Las confirmaciones están cerradas.');
 if(!response.name.trim())throw new Error('Escribe tu nombre.');
 if(!Number.isInteger(response.companions)||response.companions<0||response.companions>(invitation.companions&&response.attending?invitation.limit:0))throw new Error('Revisa el número de acompañantes.');
 const {db}=services(),user=await guestUser();
 await setDoc(doc(db,'invitations',invitation.id,'responses',response.id),{...response,invitationId:invitation.id,guestUid:user.uid},{merge:true});
}
export async function requireGuestIdentity(){return guestUser();}
