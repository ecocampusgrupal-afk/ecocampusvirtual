import { Link, Navigate, useLocation } from '@tanstack/react-router';
import { ArrowLeft, Bell, Heart, Plus, Store, ArrowRightLeft, UserRound, Leaf, LogIn, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { hasUnreadSellerRequests, useMisChats, useSession } from './session';
import { sourceImages } from '@/lib/ecocampus';

const PUBLIC_PATHS=['/auth','/restablecer'];
const nav=[{to:'/',label:'Catálogo',icon:Store},{to:'/favoritos',label:'Favoritos',icon:Heart},{to:'/publicar',label:'Publicar',icon:Plus},{to:'/canjes',label:'Canjes',icon:ArrowRightLeft},{to:'/perfil',label:'Perfil',icon:UserRound}] as const;
export function Layout({children,title,back=false}:{children:ReactNode;title:string;back?:boolean}) {
 const {pathname}=useLocation();const {user,ready}=useSession();
 const {data:chats=[]}=useMisChats({polling:true});const hasNewRequests=Boolean(user&&hasUnreadSellerRequests(chats));
 const isPublic=PUBLIC_PATHS.includes(pathname);
 if(!isPublic){
  if(!ready) return <div className="app-shell"><main className="page-content"/></div>;
  if(!user) return <Navigate to="/auth" replace/>;
 }
 if(user&&pathname==='/auth') return <Navigate to="/" replace/>;
 if(!user) return <div className="app-shell auth-only"><main className="page-content">{children}</main></div>;
 return <div className="app-shell"><aside className="desktop-sidebar"><Link to="/" className="brand"><img src={sourceImages['2'][0]?.url} alt="EcoCampus"/><span>EcoCampus<small>Comunidad universitaria</small></span></Link><div className="sidebar-caption">TU CAMPUS, MÁS SOSTENIBLE</div><nav>{nav.map(n=><Button key={n.to} asChild variant="ghost" className={pathname===n.to?'nav-active':''}><Link to={n.to}><n.icon/>{n.label}{n.to==='/publicar'&&<Plus className="ml-auto"/>}</Link></Button>)}</nav><div className="sidebar-campus"><MapPin/><div>Trujillo<small>UPAO · UCV · UPN · UNT</small></div><span className="status-dot"/></div><div className="sidebar-footer"><Leaf/><p>Cada recurso compartido<br/>cuenta para el planeta.</p></div></aside><div className="main-panel"><header className="topbar"><div className="topbar-title">{back&&<Button asChild variant="ghost" size="icon" aria-label="Volver al catálogo"><Link to="/"><ArrowLeft/></Link></Button>}<img className="mobile-logo" src={sourceImages['2'][0]?.url} alt=""/><div><span className="brand-eyebrow">ECOCAMPUS</span><span>{title}</span></div></div><div className="topbar-actions"><span className="location-top"><MapPin size={15}/> Trujillo · Campus activos</span><Button asChild variant="ghost" size="icon" aria-label={hasNewRequests?'Notificaciones: nuevas solicitudes':'Notificaciones'}><Link to="/canjes" search={{tab:'Publicaciones activas'}} className="notification-link"><Bell/>{hasNewRequests&&<span className="notification-dot" aria-hidden="true"/>}</Link></Button><Button asChild variant="outline" className="account-button"><Link to="/perfil"><UserRound/>Mi cuenta</Link></Button></div></header><main className="page-content">{children}</main><nav className="mobile-nav">{nav.map(n=><Button key={n.to} variant="ghost" asChild className={`${pathname===n.to?'nav-active':''} ${n.to==='/publicar'?'publish-nav':''}`}><Link to={n.to}><n.icon/><span>{n.label}</span></Link></Button>)}</nav></div></div>;
}
export function SignInNotice({action='continuar'}:{action?:string}) {return <div className="signin-notice"><LogIn/><h2>Tu comunidad te espera</h2><p>Inicia sesión para {action}.</p><Button asChild><Link to="/auth">Iniciar sesión</Link></Button></div>;}
