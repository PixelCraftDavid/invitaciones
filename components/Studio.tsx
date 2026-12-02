'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Plus, X } from 'lucide-react';
import { demoInvitation, defaultWeddingDetails, initial, localRepository as repo, themes, validate, type Invitation, type Response, type ThemeId } from '../lib/data';
import { Catalog, Dashboard, Editor, Home } from './StudioViews';
import { PublicExperience } from './PublicExperience';
import WeddingExperience from './wedding/WeddingExperience';
import {FirebaseAccess} from './FirebaseAccess';
import {firebaseConfigured,firebaseUser,listInvitationsCloud,listResponsesCloud,getInvitationCloud,saveInvitationCloud,signOutFirebase,watchFirebaseUser} from '@/lib/firebase-cloud';
import type {User} from 'firebase/auth';

type View = 'home' | 'themes' | 'editor' | 'public' | 'dashboard';
export default function Studio() {
  const [view, setView] = useState<View>('home'); const [ready, setReady] = useState(false);
  const [data, setData] = useState<Invitation>(initial); const [saved, setSaved] = useState<Invitation[]>([]); const [responses, setResponses] = useState<Response[]>([]);
  const [filter, setFilter] = useState('Todos'); const [menu, setMenu] = useState(false); const [notice, setNotice] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [cloudUser,setCloudUser]=useState<User|null>(null);const [firebaseReady,setFirebaseReady]=useState(false);const cloud=firebaseConfigured();
  useEffect(() => {
    let unsubscribe:(()=>void)|undefined;
    const read = async () => {
      try {
        const user=cloud?await firebaseUser():null;setCloudUser(user);const all = cloud?await listInvitationsCloud():repo.invitations(); setSaved(all); const params = new URLSearchParams(location.search);
        const id = params.get('invite') || params.get('id'); const theme = params.get('theme'); const requested = params.get('view');
        const item = id?(all.find(invitation => invitation.id === id)|| (cloud&&params.has('invite')?await getInvitationCloud(id):undefined)):undefined;
        if (params.has('invite')) { if (item) { setData(item); setView('public'); } else { setView('home'); setError(cloud ? 'No encontramos esta invitación. Comprueba el enlace, que esté guardada en Firestore y las reglas de lectura.' : 'Esta invitación solo está guardada en el navegador donde se creó. Configura Firebase y vuelve a guardarla para poder abrirla desde otros dispositivos.'); } }
        else if (theme && themes.some(item=>item.id===theme) && requested !== 'editor') { setData(demoInvitation(theme as ThemeId)); setView('public'); }
        else if (requested === 'editor') { if (item) setData(item); else if (theme && themes.some(item=>item.id===theme)) setData(previous => !previous.id && previous.theme === theme ? previous : demoInvitation(theme as ThemeId)); setView('editor'); }
        else if (requested === 'dashboard') { const selected = item || all[0]; if (selected) { setData(selected); setResponses(cloud?await listResponsesCloud(selected.id):repo.responses(selected.id)); } setView('dashboard'); }
        else setView(requested === 'themes' ? 'themes' : 'home');
      } catch (failure) { setError(failure instanceof Error?failure.message:'No pudimos cargar los datos. Comprueba la conexión y las reglas de Firebase.'); }
      setMenu(false); setReady(true);setFirebaseReady(true);
    };
    if(cloud)void watchFirebaseUser(user=>{setCloudUser(user);void read();}).then(stop=>{unsubscribe=stop;}).catch(failure=>{setError(failure instanceof Error?failure.message:'No pudimos conectar con Firebase. Revisa la configuración.');setReady(true);setFirebaseReady(true);});else void read(); window.addEventListener('popstate', read); return () => {unsubscribe?.();window.removeEventListener('popstate', read);};
  }, []);
  function navigate(next: View, item = data) {
    setView(next); setMenu(false); setError(''); setNotice('');
    const params = new URLSearchParams();
    if (next === 'public') params.set(item.id ? 'invite' : 'theme', item.id || item.theme);
    else if (next !== 'home') { params.set('view', next); if (next === 'editor' || next === 'dashboard') { if (item.id) params.set('id', item.id); else if (next === 'editor') params.set('theme', item.theme); } }
    history.pushState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`); window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function choose(theme: ThemeId) { const item = demoInvitation(theme); setData(item); navigate('editor', item); }
  function preview(theme: ThemeId) { const item = demoInvitation(theme); setData(item); navigate('public', item); }
  function select(item: Invitation) { setData(item); if(cloud)void listResponsesCloud(item.id).then(setResponses).catch(failure=>setError(failure.message));else setResponses(repo.responses(item.id)); }
  function dashboard() { const item = saved.find(invitation => invitation.id === data.id) || saved[0]; if (item) select(item); navigate('dashboard', item || data); }
  function change<K extends keyof Invitation>(key: K, value: Invitation[K]) { setData(previous => ({ ...previous, [key]: value, ...(key==='theme'&&value==='wedding'&&!previous.wedding?{wedding:structuredClone(defaultWeddingDetails)}:{}) })); setError(''); setNotice(''); }
  async function save() {
    const invalid = validate(data); if (invalid) { setError(invalid); return; } setBusy(true); setError('');
    try { const item = { ...data, id: data.id || crypto.randomUUID() }; const stored=cloud?await saveInvitationCloud(item):(repo.save(item),item);setData(stored); setSaved(cloud?await listInvitationsCloud():repo.invitations()); setNotice(cloud?'Invitación guardada en Firebase. Las fotos y la música se alojan en Vercel Blob.':'Invitación guardada en este navegador.'); history.replaceState(null, '', `?view=editor&id=${stored.id}`); }
    catch (failure) { setError(failure instanceof Error?failure.message:'No pudimos guardar. Revisa la conexión y los permisos de Firebase.'); } finally { setBusy(false); }
  }
  async function copy() { try { await navigator.clipboard.writeText(`${location.origin}/?invite=${data.id}`); setNotice(cloud?'Enlace copiado. Ya se puede abrir desde otros dispositivos.':'Enlace local copiado. Solo funciona con los datos de este navegador.'); } catch { setError('No pudimos copiar el enlace. Inténtalo otra vez.'); } }
  if (!ready) return <div className="studio-loading" role="status">Preparando algo que celebrar…</div>;
  if (view === 'public') return data.theme==='wedding'?<WeddingExperience key={data.id||data.theme} data={data} onPersonalize={()=>choose('wedding')} onExit={() => data.id ? dashboard() : navigate('home')}/>:<PublicExperience key={data.id || data.theme} data={data} onPersonalize={choose} onExit={() => data.id ? dashboard() : navigate('home')}/>;
  return <div className={`studio-shell view-${view}`}><header className="app-header"><button className="wordmark" onClick={() => navigate('home')} aria-label="Candela, inicio">candela<span className="wordmark-dot">.</span></button><nav className={menu ? 'is-open' : ''} aria-label="Navegación principal"><button aria-current={view === 'themes' ? 'page' : undefined} onClick={() => navigate('themes')}>Los diseños</button><button aria-current={view === 'dashboard' ? 'page' : undefined} onClick={dashboard}>Tu estudio <span>{saved.length}</span></button><a href="/boda">Bodas · Atelier</a>{cloud&&cloudUser&&!cloudUser.isAnonymous&&<button onClick={()=>void signOutFirebase()}>Cerrar sesión</button>}</nav><button className="button header-create" onClick={() => navigate('themes')}>Crear invitación <Plus size={17}/></button><button className="menu-button" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menu} onClick={() => setMenu(value => !value)}>{menu ? <X/> : <Menu/>}</button></header>
    <div className="local-notice"><i/> {cloud?'Conectado con Firebase':'Demostración local'} <span>· {cloud?'Invitaciones publicadas y respuestas sincronizadas.':'Se guarda solo en este navegador.'}</span></div>
    {error && <div className="app-alert error" role="alert">{error}</div>}{notice && <div className="app-alert success" role="status">{notice}</div>}
    {view === 'home' && <Home onChoose={choose} onPreview={preview} onCatalog={() => navigate('themes')}/>}
    {view === 'themes' && <Catalog filter={filter} setFilter={setFilter} onChoose={choose} onPreview={preview}/>}
    {view === 'editor' && <Editor data={data} change={change} busy={busy} onSave={save} onOpen={() => navigate('public')} onDashboard={dashboard} onCopy={() => void copy()} onBack={() => navigate('themes')} onError={setError}/>}
    {view === 'dashboard' && cloud&&(!firebaseReady||!cloudUser||cloudUser.isAnonymous)?<FirebaseAccess onSuccess={()=>{setError('');void listInvitationsCloud().then(items=>{setSaved(items);if(items[0]){setData(items[0]);void listResponsesCloud(items[0].id).then(setResponses);} });}}/>:view === 'dashboard' ? <Dashboard saved={saved} data={data} responses={responses} onSelect={select} onEdit={() => navigate('editor')} onOpen={() => navigate('public')} onCreate={() => navigate('themes')}/>:null}
    <footer className="app-footer"><button className="wordmark" onClick={() => navigate('home')}>candela<span className="wordmark-dot">.</span></button><p>LA VIDA ES UN BUEN PRETEXTO.</p><button onClick={() => navigate('themes')}>Vamos a celebrar <ArrowUpRight size={17}/></button><small>{cloud?'Firebase · Invitaciones compartidas':'Demo local · Sin backend ni publicación.'}</small></footer>
  </div>;
}
