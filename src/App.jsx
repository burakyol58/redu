import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { supabase, getRememberSession, setRememberSession } from './lib/supabase';
import AdminPanel from './components/AdminPanel';
import { loginIssue, roleStatus } from './lib/accountRole';
import {
  Music, Users, Bell, Settings, Plus, Home, LogOut, Check, X,
  Download, Trash2, Search, ZoomIn, ZoomOut,
  Upload, Pin, Wifi, WifiOff, Smartphone, ShieldCheck, ChevronDown,
  Folder, FolderOpen, FileAudio, Mic, Guitar, UserPlus, Clock, CheckCircle2, Eye, EyeOff, Video
} from 'lucide-react';

// Tek sayfalı nota defteri; tam ekran görünümü aynı sayfa seçimini korur.
function SheetBook({sheets,canEdit,canDelete=canEdit,onDownload,onDelete,onReorder}) {
  const [index,setIndex]=useState(0), [zoom,setZoom]=useState(1), [full,setFull]=useState(false);
  const touch=React.useRef(null), suppressTap=React.useRef(0);
  const [draft,setDraft]=useState(null), [saving,setSaving]=useState(false), [orderError,setOrderError]=useState('');
  const drag=React.useRef(null), finger=React.useRef(null);
  const shift=(from,to)=>setDraft(old=>{if(!old||from===to||from<0||to<0||from>=old.length||to>=old.length)return old;const next=[...old];next.splice(to,0,next.splice(from,1)[0]);return next;});
  const saveOrder=async()=>{setSaving(true);setOrderError('');try{await onReorder(draft);setDraft(null);setIndex(0);setZoom(1);}catch(e){setOrderError(e.message||'Sıralama kaydedilemedi.');}finally{setSaving(false);}};

  const page=Math.min(index,Math.max(0,sheets.length-1));
  const sh=sheets[page];
  const move=delta=>{setIndex(i=>Math.max(0,Math.min(sheets.length-1,Math.min(i,sheets.length-1)+delta)));setZoom(1);};
  useEffect(()=>{setIndex(i=>Math.min(i,Math.max(0,sheets.length-1)));},[sheets.length]);
  useEffect(()=>{if(!full)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const key=e=>{if(e.key==='Escape')setFull(false);if(!draft&&e.key==='ArrowLeft')move(-1);if(!draft&&e.key==='ArrowRight')move(1);};window.addEventListener('keydown',key);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',key);};},[full,sheets.length,draft]);
  if(!sh)return null;
  const book = <section className={full?'fixed inset-0 z-[9999] bg-white flex flex-col p-2 sm:p-4':'rounded-xl border border-slate-200 bg-white overflow-hidden'} style={full?{paddingTop:'max(8px, env(safe-area-inset-top))',paddingBottom:'max(8px, env(safe-area-inset-bottom))'}:undefined}>
    <div className="flex items-center flex-nowrap gap-0 p-1 border-b border-slate-200 overflow-x-auto">
      <div className="flex flex-nowrap items-center justify-between gap-0 sm:gap-1 text-slate-600 flex-1 shrink-0">
        <button type="button" aria-label="Küçült" className="shrink-0 p-1 sm:p-2" onClick={()=>setZoom(z=>Math.max(1,z-.25))}><ZoomOut size={17}/></button>
        <button type="button" className="shrink-0 whitespace-nowrap text-[10px] sm:text-xs" onClick={()=>setZoom(1)}>%{Math.round(zoom*100)}</button>
        <button type="button" aria-label="Büyüt" className="shrink-0 p-1 sm:p-2" onClick={()=>setZoom(z=>Math.min(3,z+.25))}><ZoomIn size={17}/></button>
        <button type="button" aria-label={full?'Tam ekranı kapat':'Tam ekran'} className="shrink-0 p-1 sm:p-2" onClick={()=>setFull(v=>!v)}>{full?<X size={19}/>:<span className="text-xl">⛶</span>}</button>
        <button type="button" aria-label="Notayı indir" className="shrink-0 p-1 sm:p-2" onClick={()=>onDownload(sh)}><Download size={17}/></button>
        {canEdit&&sheets.length>1&&<button type="button" disabled={saving} className="shrink-0 px-1 py-2 text-[10px] sm:text-xs font-bold text-red-800" onClick={()=>{setDraft(draft?null:[...sheets]);setOrderError('');}}>Sırala</button>}
        {canDelete&&!draft&&<button type="button" aria-label="Notayı sil" className="shrink-0 p-1 sm:p-2 text-red-700" onClick={()=>onDelete(sh)}><Trash2 size={17}/></button>}
      </div>
      <span className="shrink-0 whitespace-nowrap px-1 sm:px-2 text-[10px] sm:text-xs font-bold text-red-800 tabular-nums" aria-label="Sayfa numarası">{page+1}/{sheets.length}</span>
    </div>
    {canEdit&&draft&&<div className="p-3 border-b border-slate-200 bg-slate-50 overflow-auto" style={{maxHeight:full?'55dvh':'none'}}>
      <div className="font-bold text-red-800 text-sm">Sayfa Sıralaması</div>
      <p className="text-xs text-slate-600 my-2">Sayfaları sürükleyin veya oklarla taşıyın.</p>
      {draft.map((item,i)=><div key={item.id||item.path||i} data-sheet-order={i} className="flex items-center gap-2 p-2 mb-2 rounded-lg border border-slate-200 bg-white" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!saving&&drag.current!==null)shift(drag.current,i);drag.current=null;}}>
        <span draggable={!saving} onDragStart={e=>{drag.current=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';}} onDragEnd={()=>{drag.current=null;}} onTouchStart={e=>{if(!saving)finger.current=i;}} onTouchEnd={e=>{const from=finger.current;finger.current=null;const t=e.changedTouches[0];const target=t&&document.elementFromPoint(t.clientX,t.clientY)?.closest('[data-sheet-order]');if(!saving&&from!==null&&target)shift(from,Number(target.dataset.sheetOrder));}} onTouchCancel={()=>{finger.current=null;}} style={{touchAction:'none',cursor:'grab'}} className="p-3 text-slate-500" aria-label="Sürükle">⠿</span>
        {isPdfSheet(item)?<span className="w-12 text-xs text-red-800">PDF</span>:<img src={item.url} alt={`Sayfa ${i+1}`} className="w-12 h-16 object-contain" draggable={false}/>}
        <div className="flex-1 min-w-0"><div className="text-sm font-bold">{i+1}. Sayfa</div><div className="text-xs text-slate-500 truncate">{item.name}</div></div>
        <button type="button" disabled={saving||i===0} onClick={()=>shift(i,i-1)} className="p-2 border rounded disabled:opacity-30" aria-label="Yukarı taşı">↑</button>
        <button type="button" disabled={saving||i===draft.length-1} onClick={()=>shift(i,i+1)} className="p-2 border rounded disabled:opacity-30" aria-label="Aşağı taşı">↓</button>
      </div>)}
      {orderError&&<p role="alert" className="text-xs text-red-800 mb-2">{orderError}</p>}
      <div className="flex justify-end gap-2"><button type="button" disabled={saving} onClick={()=>setDraft(null)} className="px-3 py-2 border rounded-lg text-sm">Vazgeç</button><button type="button" disabled={saving} onClick={saveOrder} className="px-3 py-2 bg-red-800 text-white rounded-lg text-sm disabled:opacity-50">{saving?'Kaydediliyor…':'Sıralamayı Kaydet'}</button></div>
    </div>}
    <div className={full?'flex-1 min-h-0 overflow-auto bg-slate-100 p-1':'overflow-auto bg-slate-100 p-1 sm:p-3'} onTouchStart={e=>{touch.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;}} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t||zoom!==1||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>12||Math.abs(dy)>12)suppressTap.current=Date.now()+500;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);}}>
      <div key={sh.id||page} className="bg-white rounded-md border border-red-200 shadow-sm mx-auto overflow-hidden" style={{width:`${zoom*100}%`,animation:'reSheetTurn 180ms ease-out'}}>
        {isPdfSheet(sh)?<>{!full&&<button type="button" className="w-full p-3 text-sm font-bold text-red-800" onClick={()=>setFull(true)}>⛶ Tam ekran aç</button>}<a href={sh.url} target="_blank" rel="noopener noreferrer" className="block text-xs text-red-700 p-2">PDF ayrı aç</a><iframe title={sh.name||'Nota PDF'} src={sh.url} style={{width:'100%',height:full?'75dvh':'65vh',border:0}}/></>:<img src={sh.url} alt={`Nota sayfası ${page+1}`} draggable={false} role={full?undefined:'button'} tabIndex={full?undefined:0} aria-label={full?undefined:'Notayı tam ekran aç'} onClick={()=>{if(!full&&!draft&&Date.now()>suppressTap.current)setFull(true);}} onKeyDown={e=>{if(!full&&!draft&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setFull(true);}}} style={{display:'block',width:'100%',height:'auto',maxWidth:'none',cursor:full?'default':'zoom-in'}}/>}
    <div className="flex items-center justify-center gap-3 p-2 bg-white">
      <button type="button" disabled={page===0} onClick={()=>move(-1)} className="rounded-lg bg-red-800 text-white px-3 py-2 disabled:opacity-30" aria-label="Önceki sayfa">←</button>
      <button type="button" disabled={page===sheets.length-1} onClick={()=>move(1)} className="rounded-lg bg-red-800 text-white px-3 py-2 disabled:opacity-30" aria-label="Sonraki sayfa">→</button>
    </div>
      </div>
    </div>
    <style>{`@keyframes reSheetTurn{from{opacity:.65;transform:translateX(5px)}to{opacity:1;transform:translateX(0)}}@media(prefers-reduced-motion:reduce){[style*="reSheetTurn"]{animation:none!important}}`}</style>
  </section>;
  return full ? createPortal(book,document.body) : book;
}

// Şifre alanlarında bağımsız göster/gizle kontrolü.
function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false);
  return <div className="relative">
    <input {...props} type={visible ? 'text' : 'password'} className={`${className} w-full`} style={{paddingRight: '3rem'}} />
    <button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Şifreyi gizle' : 'Şifreyi göster'} aria-pressed={visible} className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-500 hover:text-slate-900">
      {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
    </button>
  </div>;
}

// Özel SVG Sol Anahtarı ve Müzikal Motifler
const TrebleClef = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 36 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.8 49.6c-2.8 1.5-6.5.9-8.5-1.5-2.1-2.5-1.9-6.3.5-8.5 2.1-1.9 5.3-2.1 7.6-.4 1.6 1.2 2.4 3.2 2 5.1-.3 1.4-1.3 2.5-2.6 2.9-.7.2-1.4-.2-1.6-.9-.2-.7.2-1.4.9-1.6.5-.2.8-.6.9-1.1.2-.8-.2-1.7-.9-2.2-1.2-.9-2.9-.8-4 .2-1.3 1.2-1.4 3.2-.3 4.5 1.2 1.4 3.3 1.7 4.9.8 2.4-1.3 3.6-4.2 3.1-7.1l-2.3-13.5c-4.2 2.9-7.1 7.4-7.1 12.6 0 7.7 6.3 14 14 14 3.5 0 6.8-1.3 9.3-3.5.5-.5 1.3-.4 1.8.1.5.5.4 1.3-.1 1.8-3 2.7-6.9 4.2-11 4.2-9.1 0-16.6-7.4-16.6-16.6 0-6.4 3.7-12.1 9.2-14.9L19 11.4c-.7-3.9.9-7.9 4.1-10.2.6-.4 1.4-.3 1.8.3.2.3.3.7.2 1l-2.8 14.3 2.4 14.1c.8 4.4-1.1 8.8-4.9 10.7zM22 6.2c-1.3 1.5-1.8 3.6-1.4 5.6l1.2 6.8 1.8-9.3c.2-1.1-.4-2.3-1.6-3.1z" />
  </svg>
);

const STAFF_BG_STYLE = {
  backgroundColor: '#f8fafc',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='210' viewBox='0 0 420 210'%3E%3Cg stroke='%2394a3b8' stroke-opacity='0.35' stroke-width='1' fill='none'%3E%3Cline x1='0' y1='30' x2='420' y2='30'/%3E%3Cline x1='0' y1='39' x2='420' y2='39'/%3E%3Cline x1='0' y1='48' x2='420' y2='48'/%3E%3Cline x1='0' y1='57' x2='420' y2='57'/%3E%3Cline x1='0' y1='66' x2='420' y2='66'/%3E%3Cline x1='0' y1='135' x2='420' y2='135'/%3E%3Cline x1='0' y1='144' x2='420' y2='144'/%3E%3Cline x1='0' y1='153' x2='420' y2='153'/%3E%3Cline x1='0' y1='162' x2='420' y2='162'/%3E%3Cline x1='0' y1='171' x2='420' y2='171'/%3E%3C/g%3E%3Cg fill='%23b91c1c' fill-opacity='0.175' stroke='%23b91c1c' stroke-opacity='0.175'%3E%3Cpath d='M30,22 C22,29 24,42 36,52 C45,60 47,71 40,78 C35,83 25,80 24,71 C23,64 31,60 36,63' fill='none' stroke-width='1.8'/%3E%3Cpath d='M35,15 L35,84 C35,90 31,93 26,92' fill='none' stroke-width='1.6'/%3E%3Ccircle cx='26' cy='92' r='3'/%3E%3Cellipse cx='118' cy='48' rx='5' ry='3.5' transform='rotate(-15 118 48)'/%3E%3Cline x1='123' y1='48' x2='123' y2='22' stroke-width='1.5'/%3E%3Cellipse cx='172' cy='39' rx='5' ry='3.5' transform='rotate(-15 172 39)'/%3E%3Cline x1='177' y1='39' x2='177' y2='13' stroke-width='1.5'/%3E%3Cline x1='123' y1='22' x2='177' y2='13' stroke-width='2.5'/%3E%3Cpath d='M235,127 C227,134 229,147 241,157 C250,165 252,176 245,183 C240,188 230,185 229,176 C228,169 236,165 241,168' fill='none' stroke-width='1.8'/%3E%3Cpath d='M240,120 L240,189 C240,195 236,198 231,197' fill='none' stroke-width='1.6'/%3E%3Ccircle cx='231' cy='197' r='3'/%3E%3Cellipse cx='315' cy='153' rx='5' ry='3.5' transform='rotate(-15 315 153)'/%3E%3Cline x1='320' y1='153' x2='320' y2='127' stroke-width='1.5'/%3E%3Cpath d='M320,127 C329,130 331,138 328,144' fill='none' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E")`,
  backgroundRepeat: 'repeat',
  backgroundSize: '420px 210px',
};

const isPdfSheet = r => r.mimeType === 'application/pdf' || /\.pdf$/i.test(r.name || r.path || '');
const MAX_FILE_SIZE = 50 * 1000 * 1000;
const formatSize = n => n < 1000 ? `${n} bayt` : n < 1000000 ? `${(n/1000).toFixed(1)} KB` : `${(n/1000000).toFixed(2)} MB`;
const fileIssue = (file, category) => {
  const base = {name:file.name, size:file.size};
  if (!file.size) return {...base,title:'Dosya Çok Küçük veya Boş!',message:'Dosya boş. Lütfen geçerli bir dosya seçiniz.'};
  if (file.size > MAX_FILE_SIZE) return {...base,title:'Dosya Çok Büyük!',message:'Lütfen dosyanızı küçültüp tekrar yükleyiniz.'};
  const audio = /^audio\//i.test(file.type) || /\.(mp3|wav|m4a|aac|ogg|flac|opus|wma|aiff|amr)$/i.test(file.name);
  const video = /^video\//i.test(file.type) || /\.(mp4|webm|mov|mkv|avi|m4v|3gp)$/i.test(file.name);
  const valid = category === 'sheet' ? /\.(pdf|jpe?g|png|webp|gif)$/i.test(file.name) : category === 'vocal' ? audio : audio || video;
  return valid ? null : {...base,title:'Dosya Formatı Desteklenmiyor!',message:'Lütfen uygun formatta bir dosya seçiniz.'};
};
// External video links are stored separately from temporary signed file URLs.
const parseVideoLink = raw => {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
    const h = u.hostname.toLowerCase(), parts = u.pathname.split('/').filter(Boolean);
    let id;
    if (h === 'youtu.be') id = parts[0];
    else if (['youtube.com','www.youtube.com','m.youtube.com'].includes(h)) {
      id = parts[0] === 'watch' ? u.searchParams.get('v') : ['shorts','live','embed'].includes(parts[0]) ? parts[1] : null;
    }
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return {provider:'youtube',videoId:id,externalUrl:`https://www.youtube.com/watch?v=${id}`};
    if (['instagram.com','www.instagram.com'].includes(h) && ['reel','reels','p','tv'].includes(parts[0]) && /^[A-Za-z0-9_-]+$/.test(parts[1]||'')) return {provider:'instagram',externalUrl:`https://www.instagram.com/${parts[0]==='reels'?'reel':parts[0]}/${parts[1]}/`};
  } catch {}
  return null;
};
// Load the YouTube player only after the user clicks the preview.
const VideoPreview = ({record, onDelete}) => {
  const link = parseVideoLink(record.externalUrl || '');
  const [playing,setPlaying] = useState(false);
  const [imageFailed,setImageFailed] = useState(false);
  if (!link) return <div className="text-xs text-slate-500">Geçersiz video bağlantısı {onDelete && <button onClick={onDelete}>Sil</button>}</div>;
  return <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white">
    {link.provider === 'youtube' && (playing ?
      <iframe title={record.title || 'YouTube Videosu'} src={`https://www.youtube-nocookie.com/embed/${link.videoId}?autoplay=1&playsinline=1`} className="block w-full aspect-video bg-black" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
      <button type="button" onClick={()=>setPlaying(true)} aria-label="YouTube videosunu oynat" className="relative block w-full aspect-video overflow-hidden bg-slate-900">
        {!imageFailed && <img src={`https://i.ytimg.com/vi/${link.videoId}/hqdefault.jpg`} alt="Video kapak görseli" loading="lazy" onError={()=>setImageFailed(true)} className="absolute inset-0 w-full h-full object-cover" />}
        <span className="absolute inset-0 flex items-center justify-center"><span className="rounded-xl bg-red-700 px-5 py-3 text-white shadow-lg" aria-hidden="true">▶</span></span>
      </button>)}
    <div className="p-3 space-y-2 text-xs">
      <p className="font-bold text-slate-800">{record.title || (link.provider==='youtube'?'YouTube Videosu':'Instagram Videosu')}</p>
      <div className="flex flex-wrap items-center gap-3">
        <a href={link.externalUrl} target="_blank" rel="noopener noreferrer" className="text-red-700 font-bold underline">{link.provider==='youtube'?"YouTube'da Aç":"Instagram'da Aç"}</a>
        {playing && <button type="button" onClick={()=>setPlaying(false)} className="text-slate-600">Videoyu Kapat</button>}
        {onDelete && <button type="button" onClick={onDelete} className="ml-auto text-red-700">Sil</button>}
      </div>
    </div>
  </div>;
};
const INITIAL_DATA = {users: [], choirs: [], songs: [], announcements: []};
const REDIRECT_URL = window.location.origin + window.location.pathname;
const RECOVERY_URL = REDIRECT_URL + '?recovery=1';
const recoveryParams = new URLSearchParams(window.location.hash.slice(1));
const recoveryQuery = new URLSearchParams(window.location.search);
const recoveryEntry = recoveryQuery.get('recovery') === '1' || recoveryParams.get('type') === 'recovery';
const recoveryHash = recoveryQuery.get('token_hash');
let recoveryVerification;
const recoveryError = recoveryParams.has('error') || recoveryQuery.has('error');
const emailConfirmationEntry = !recoveryEntry && ['signup','email'].includes(recoveryParams.get('type') || recoveryQuery.get('type'));
const authDeadline = (promise, ms = 12000) => {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Oturum kontrolü zaman aşımına uğradı. İnternet bağlantınızı kontrol edip tekrar giriş yapın.')), ms);
  })]).finally(() => clearTimeout(timer));
};
const suspendedMessage = 'Hesabınız askıya alınmıştır. Şifre yenileme ve giriş işlemleri için sistem yöneticisiyle iletişime geçiniz. Destek: burakyol61@gmail.com';
const isSuspendedError = (error) => error?.code === 'user_banned' || /\buser is banned\b|\buser has been banned\b/i.test(error?.message || '');
const isEmailRateLimit = error => ['over_email_send_rate_limit','over_request_rate_limit'].includes(error?.code) || error?.status===429 || /rate limit|too many requests|for security purposes.*seconds/i.test(error?.message||'');
const authErrorMessage = (error, fallback) => {
  if(isSuspendedError(error))return suspendedMessage;
  if(isEmailRateLimit(error))return 'Çok fazla istek gönderildi veya e-posta gönderim sınırına ulaşıldı. Bir süre bekleyip tekrar deneyin. Sorun sürerse yöneticinizle iletişime geçin.';
  if(error?.code==='email_not_confirmed'||/email (?:address )?(?:is )?not confirmed/i.test(error?.message||''))return 'E-posta adresiniz henüz doğrulanmadı. E-postanızı kontrol edin veya doğrulama e-postasını tekrar gönderin.';
  if(error?.code==='email_address_not_authorized'||/email address not authorized|email.*not authorized|email address.*not allowed/i.test(error?.message||''))return 'Bu adrese doğrulama e-postası gönderilemiyor. E-posta hizmeti ayarları için yöneticinizle iletişime geçin.';
  if(/error sending (confirmation|email)|email.*(delivery|sending) failed|smtp/i.test(error?.message||''))return 'E-posta gönderilemedi. Sistem yöneticisiyle iletişime geçin veya daha sonra tekrar deneyin.';
  return fallback || error?.message || 'İşlem başarısız.';
};
const recoveryRedirectError = {code: recoveryParams.get('error_code') || recoveryQuery.get('error_code'), message: recoveryParams.get('error_description') || recoveryQuery.get('error_description')};
const checked = ({data,error}) => { if(error) throw error; return data; };
const toUser = async (user) => {
  const p = checked(await supabase.from('profiles').select('id,full_name,role,is_admin,conductor_request,username').eq('id',user.id).single());
  return {id:p.id,name:p.full_name,username:p.username,email:user.email,role:p.role,isAdmin:p.is_admin,conductorRequest:p.conductor_request};
};
const mediaUrl = async (r,bucket) => r.path ? {...r,url:checked(await supabase.storage.from(bucket).createSignedUrl(r.path,3600)).signedUrl} : r;
const isChoirOwner=(choir,user)=>!!(choir&&!choir.suspended&&user?.role==='conductor'&&choir.conductorId===user.id);
const isChoirAssistant=(choir,user)=>!!(choir&&!choir.suspended&&user?.role==='chorister'&&choir.memberIds?.includes(user.id)&&choir.assistantIds?.includes(user.id));
const canManageChoir=(choir,user)=>isChoirOwner(choir,user)||isChoirAssistant(choir,user);
const AssistantBadge=()=> <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 text-red-900 border border-red-100 text-[10px] font-bold whitespace-nowrap"><ShieldCheck className="w-3 h-3"/> ŞEF YARDIMCISI</span>;
async function loadStore(){
 const [users,choirs,members,songs,anns] = (await Promise.all([
 supabase.from('profiles').select('id,full_name,role,is_admin,username'),supabase.from('choirs').select('*'),supabase.from('choir_members').select('*'),supabase.from('songs').select('*').order('created_at',{ascending:false}),supabase.from('announcements').select('*').order('created_at',{ascending:false}) ])).map(checked);
 const {data:counts}=await supabase.rpc('approved_choir_counts');
 const assistantResult=await supabase.from('choir_assistants').select('choir_id,user_id');
 // Eski veritabanında SQL henüz kurulmadıysa mevcut ekranlar çalışmaya devam eder.
 if(assistantResult.error&&!['42P01','PGRST205'].includes(assistantResult.error.code))throw assistantResult.error;
 const assistants=assistantResult.data||[];
 const countMap=new Map((counts||[]).map(r=>[r.choir_id,Number(r.member_count)]));
 const name=id=>users.find(u=>u.id===id)?.full_name||'Kullanıcı';
 return {users:users.map(u=>({...u,name:u.full_name})),choirs:choirs.map(c=>({...c,approvedCount:countMap.get(c.id),conductorId:c.conductor_id,conductorName:name(c.conductor_id),assistantIds:assistants.filter(a=>a.choir_id===c.id).map(a=>a.user_id),memberIds:members.filter(m=>m.choir_id===c.id&&m.status==='approved').map(m=>m.user_id),pendingRequests:members.filter(m=>m.choir_id===c.id&&m.status==='pending').map(m=>({userId:m.user_id,userName:name(m.user_id),date:new Date(m.created_at).toLocaleDateString('tr-TR')}))})),songs:await Promise.all(songs.map(async r=>({...r,choirId:r.choir_id,toneTempo:r.tone_tempo||'',region:r.region||'',sheets:await Promise.all((r.sheets||[]).map(x=>mediaUrl(x,'choir-sheets'))),vocalRecords:await Promise.all((r.vocal_records||[]).map(x=>mediaUrl(x,'choir-media'))),instrumentRecords:await Promise.all((r.instrument_records||[]).map(x=>mediaUrl(x,'choir-media')))}))),announcements:anns.map(a=>({...a,choirId:a.choir_id,readBy:a.read_by||[],createdAt:new Date(a.created_at).toLocaleString('tr-TR')}))};
}

const toolButton = 'px-3 py-2 rounded-lg bg-red-50 text-red-800 text-xs font-bold disabled:opacity-40';
function StableAudioPlayer({rec, speeds=false}) {
  const ref=React.useRef(null), latest=React.useRef(rec), resume=React.useRef(null), position=React.useRef(0), alive=React.useRef(true);
  latest.current=rec;
  const [src,setSrc]=useState(rec.url), [rate,setRate]=useState(1), [error,setError]=useState(''), [waiting,setWaiting]=useState(false), [retrying,setRetrying]=useState(false);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
  const seek=delta=>{const a=ref.current;if(a&&Number.isFinite(a.duration))a.currentTime=Math.max(0,Math.min(a.duration,a.currentTime+delta));};
  const retry=async()=>{
    if(retrying)return;
    const a=ref.current; if(!a)return;
    resume.current={time:position.current};setRetrying(true);setError('');
    try{
      const r=latest.current;
      const next=r.path?checked(await supabase.storage.from('choir-media').createSignedUrl(r.path,3600)).signedUrl:r.url;
      if(!alive.current)return;
      if(next===src)a.load();else setSrc(next);
    }catch(e){if(alive.current)setError('Bağlantı yenilenemedi. Tekrar deneyin.');}
    finally{if(alive.current)setRetrying(false);}
  };
  return <div className="mt-2 space-y-2">
    <audio ref={ref} controls preload="metadata" src={src} className="w-full h-10" onTimeUpdate={e=>{if(!resume.current)position.current=e.currentTarget.currentTime;}} onLoadedMetadata={e=>{const a=e.currentTarget;a.preservesPitch=true;a.playbackRate=rate;if(resume.current){const t=resume.current.time;resume.current=null;if(Number.isFinite(a.duration))a.currentTime=Math.min(t,a.duration);}}} onWaiting={()=>setWaiting(true)} onPlaying={()=>{setWaiting(false);setError('');}} onCanPlay={()=>setWaiting(false)} onPause={()=>setWaiting(false)} onError={()=>{setWaiting(false);setError('Ses bağlantısı kesildi veya dosya oynatılamıyor.');}} />
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={toolButton} onClick={()=>seek(-10)} aria-label="10 saniye geri">−10 sn</button>
      <button type="button" className={toolButton} onClick={()=>seek(10)} aria-label="10 saniye ileri">+10 sn</button>
      {speeds&&[0.75,1,1.25].map(r=><button key={r} type="button" aria-pressed={rate===r} className={toolButton+(rate===r?' ring-2 ring-red-700':'')} onClick={()=>{setRate(r);if(ref.current){ref.current.preservesPitch=true;ref.current.playbackRate=r;}}}>{r}×</button>)}
    </div>
    {waiting&&!error&&<p role="status" className="text-xs text-slate-500">Ses yükleniyor…</p>}
    {error&&<div role="status" className="text-xs text-red-800 space-y-1"><p>{error}</p><button type="button" className={toolButton} disabled={retrying} onClick={retry}>{retrying?'Yenileniyor…':'Bağlantıyı yenile'}</button><p className="text-slate-500">Yeniledikten sonra oynat düğmesine basın.</p></div>}
  </div>;
}
function SazPlayer({rec}) {return <StableAudioPlayer key={rec.path||rec.id} rec={rec} speeds/>;}
function VoiceRecorder({save,busy}) {
  const ref=React.useRef(null), stream=React.useRef(null), alive=React.useRef(true);
  const [state,setState]=useState('idle'),[file,setFile]=useState(null),[url,setUrl]=useState(''),[error,setError]=useState('');
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;if(ref.current?.state==='recording')ref.current.stop();stream.current?.getTracks().forEach(t=>t.stop());};},[]);
  useEffect(()=>{if(!file){setUrl('');return;}const u=URL.createObjectURL(file);setUrl(u);return()=>URL.revokeObjectURL(u);},[file]);
  const start=async()=>{setError('');setState('waiting');try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Bu tarayıcı ses kaydını desteklemiyor.');const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive.current){s.getTracks().forEach(t=>t.stop());return;}stream.current=s;const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));const r=new MediaRecorder(s,mime?{mimeType:mime}:undefined);ref.current=r;const chunks=[];r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(!alive.current)return;const type=r.mimeType||chunks[0]?.type||'audio/webm';const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';setFile(new File(chunks,`Ses-kaydi-${Date.now()}.${ext}`,{type}));setState('preview');};r.onerror=()=>{s.getTracks().forEach(t=>t.stop());if(alive.current){setError('Kayıt hatası.');setState('idle');}};r.start();setState('recording');}catch(e){stream.current?.getTracks().forEach(t=>t.stop());if(alive.current){setError(e.message);setState('idle');}}};
  return <div className="my-2 space-y-2">{state==='idle'&&<button className={toolButton} disabled={busy} onClick={start}>● Ses Kaydet</button>}{state==='waiting'&&<p>Mikrofon izni bekleniyor…</p>}{state==='recording'&&<button className={toolButton} onClick={()=>{if(ref.current?.state==='recording'){ref.current.stop();setState('waiting');}}}>■ Kaydı Durdur</button>}{state==='preview'&&<><audio controls src={url} className="w-full"/><button className={toolButton} disabled={busy} onClick={async()=>{setState('saving');try{await save(file);if(alive.current){setFile(null);setState('idle');}}catch(e){if(alive.current){setError(e.message);setState('preview');}}}}>Kaydet</button> <button className={toolButton} onClick={()=>{setFile(null);setState('idle');}}>Vazgeç</button></>}{state==='saving'&&<p>Kaydediliyor…</p>}{error&&<p className="text-xs text-red-700">{error}</p>}</div>;
}
function AccountDetails({user,onSaved,section="all"}) {
 const [name,setName]=useState(user.name||''); const [username,setUsername]=useState(user.username||''); const [phone,setPhone]=useState('');
 const [ready,setReady]=useState(false); const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
 const [old,setOld]=useState(''); const [next,setNext]=useState(''); const [repeat,setRepeat]=useState('');
 useEffect(()=>{let alive=true;supabase.from('account_private').select('phone').eq('user_id',user.id).maybeSingle().then(({data,error})=>{if(!alive)return;if(error)setMessage(error.message);else{setPhone(data?.phone||'');setReady(true);}});return()=>{alive=false;};},[user.id]);
 const save=async e=>{e.preventDefault();if(busy||!ready)return;setBusy(true);setMessage('');try{const handle=username.trim().toLowerCase();if(!/^[a-z0-9_]{3,30}$/.test(handle))throw new Error('Kullanıcı adı 3–30 karakter, küçük İngilizce harf, rakam veya alt çizgi olmalı.');checked(await supabase.rpc('save_account_details',{p_name:name.trim(),p_username:handle,p_phone:phone.trim()}));onSaved({name:name.trim(),username:handle});setUsername(handle);setMessage('Bilgiler kaydedildi.');}catch(e){setMessage(e.code==='23505'?'Bu kullanıcı adı kullanılıyor.':e.message);}finally{setBusy(false);}};
 const password=async e=>{e.preventDefault();if(busy)return;setBusy(true);setMessage('');try{if(next.length<8||next!==repeat)throw new Error('Yeni şifre en az 8 karakter olmalı ve tekrar alanıyla eşleşmeli.');const result=checked(await supabase.auth.signInWithPassword({email:user.email,password:old}));if(result.user?.id!==user.id)throw new Error('Hesap doğrulanamadı.');checked(await supabase.auth.updateUser({password:next}));setOld('');setNext('');setRepeat('');setMessage('Şifreniz değiştirildi.');}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 const field='w-full border border-slate-200 rounded-xl p-3 text-sm';const button='w-full bg-red-700 text-white rounded-xl p-3 font-bold disabled:opacity-50';
 return <div className="space-y-4">{section!=="security"&&<form onSubmit={save} className="bg-white rounded-3xl p-4 border space-y-3"><h3 className="font-bold">Kişisel Bilgiler</h3><label className="block text-sm">Ad Soyad<input className={field} required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className="block text-sm">Kullanıcı Adı<input className={field} required value={username} maxLength={30} onChange={e=>setUsername(e.target.value)} autoComplete="username"/></label><label className="block text-sm">E-posta<input className={field} value={user.email||''} readOnly/></label><label className="block text-sm">Telefon Numarası<input className={field} type="tel" maxLength={25} value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel"/></label><button className={button} disabled={busy||!ready}>Bilgilerimi Kaydet</button></form>}{section!=="profile"&&<form onSubmit={password} className="bg-white rounded-3xl p-4 border space-y-3"><h3 className="font-bold">Şifre ve Güvenlik</h3><label className="block text-sm">Mevcut Şifre<PasswordInput className={field}  autoComplete="current-password" required value={old} onChange={e=>setOld(e.target.value)}/></label><label className="block text-sm">Yeni Şifre<PasswordInput className={field}  autoComplete="new-password" required minLength={8} value={next} onChange={e=>setNext(e.target.value)}/></label><label className="block text-sm">Yeni Şifre Tekrar<PasswordInput className={field}  autoComplete="new-password" required value={repeat} onChange={e=>setRepeat(e.target.value)}/></label><button className={button} disabled={busy}>Şifremi Değiştir</button></form>}{message&&<p role="status" className="bg-white rounded-xl p-3 text-sm">{message}</p>}</div>;
}

function Avatar({id,name,size=36,version=0}) {
 const [url,setUrl]=useState('');
 useEffect(()=>{let alive=true;setUrl('');if(id)supabase.storage.from('profile-photos').createSignedUrl(`${id}/avatar.jpg`,3600).then(({data,error})=>{if(alive&&!error)setUrl(data.signedUrl);}).catch(()=>{});return()=>{alive=false;};},[id,version]);
 const initials=(name||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toLocaleUpperCase('tr');
 return <span className="inline-flex rounded-full bg-red-100 text-red-800 font-bold items-center justify-center overflow-hidden shrink-0 align-middle" style={{width:size,height:size}}>{url?<img src={url} alt={name||'Profil'} className="w-full h-full object-cover" onError={()=>setUrl('')}/>:initials}</span>;
}
// Şef panelinde aynı kimlik bilgisi ikinci kez gösterilmez.
const profileIdentityKey = value => String(value || '').trim().replace(/^@/, '').normalize('NFKC').toLowerCase();
function profileIdentity(user) {
  const entries = [
    {kind:'email', label:(user.email || '').split('@')[0]},
    {kind:'name', label:user.name || ''},
    {kind:'username', label:user.username ? '@'+String(user.username).replace(/^@/,'') : ''}
  ].filter(item=>profileIdentityKey(item.label));
  if(user.role!=='conductor') return entries;
  const seen=new Set();
  return entries.filter(item=>{
    const key=profileIdentityKey(item.label);
    if(seen.has(key))return false;
    seen.add(key);return true;
  });
}
// Şef üst menüsü: yalnızca e-posta ön eki ve kullanıcı adı.
function headerIdentity(user) {
  if(user.role!=='conductor')return profileIdentity(user);
  const emailHandle=String(user.email||'').split('@')[0].trim();
  const username=String(user.username||'').trim().replace(/^@+/,'');
  const primary=emailHandle || String(user.name||'').trim();
  const rows=primary?[{kind:emailHandle?'email':'name',label:primary}]:[];
  if(username && profileIdentityKey(username)!==profileIdentityKey(primary)){
    rows.push({kind:'username',label:'@'+username});
  }
  return rows;
}
function ProfilePhoto({user,onChange,version}) {
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const change=async(file)=>{if(!file||busy)return;setBusy(true);setMessage('');let objectUrl;try{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024)throw new Error('JPG, PNG veya WebP seçin (en fazla 15 MB).');objectUrl=URL.createObjectURL(file);const img=new Image();img.src=objectUrl;await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const side=Math.min(img.width,img.height);canvas.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,512,512);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.85));if(!blob)throw new Error('Fotoğraf işlenemedi.');checked(await supabase.storage.from('profile-photos').upload(`${user.id}/avatar.jpg`,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'0'}));onChange();setMessage('Profil fotoğrafı kaydedildi.');}catch(e){setMessage(e.message);}finally{if(objectUrl)URL.revokeObjectURL(objectUrl);setBusy(false);}};
 const remove=async()=>{if(busy||!window.confirm('Profil fotoğrafı kaldırılsın mı?'))return;setBusy(true);try{checked(await supabase.storage.from('profile-photos').remove([`${user.id}/avatar.jpg`]));onChange();setMessage('Fotoğraf kaldırıldı.');}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 return <section className="bg-white rounded-3xl p-4 border space-y-3 text-center"><h3 className="font-bold">Profil</h3><Avatar id={user.id} name={user.name} size={100} version={version}/>{profileIdentity(user).sort((a,b)=>({name:0,email:1,username:2}[a.kind]-({name:0,email:1,username:2}[b.kind]))).map(item=><p key={item.kind} className={item.kind==='name'?'font-bold break-words':item.kind==='email'?'text-sm text-slate-600 break-all':'text-xs text-slate-500 break-all'}>{item.label}</p>)}<label className="block bg-red-700 text-white rounded-xl p-3 cursor-pointer">{busy?'İşleniyor…':'Profil Fotoğrafı Yükle / Değiştir'}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';change(file);}}/></label><button disabled={busy} onClick={remove} className="text-sm text-red-700">Fotoğrafı Kaldır</button>{message&&<p role="status" className="text-sm">{message}</p>}</section>;
}
function Attendance({choir,user,users}) {
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
 const [date,setDate]=useState(today),[rows,setRows]=useState(null),[draft,setDraft]=useState({}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[schedule,setSchedule]=useState(null),[form,setForm]=useState({mode:'weekly',weekdays:[2],starts_on:today(),rehearsal_time:'19:30',custom_dates:[],extra_dates:[],cancelled_dates:[]}),[open,setOpen]=useState(false),[exception,setException]=useState(today);
 const edit=canManageChoir(choir,user), ids=choir.memberIds||[], statuses=['Var','Yok','İzinli'];
 const load=async()=>{let all=[];for(let offset=0;;offset+=500){const page=checked(await supabase.from('choir_attendance').select('*').eq('choir_id',choir.id).order('rehearsal_date').order('user_id').range(offset,offset+499));all.push(...page);if(page.length<500)return all;}};
 useEffect(()=>{let alive=true;Promise.all([load(),supabase.from('choir_rehearsal_schedule').select('*').eq('choir_id',choir.id).maybeSingle().then(checked)]).then(([r,s])=>{if(alive){setRows(r);setSchedule(s);if(s)setForm(s);}}).catch(e=>{if(alive)setMessage(e.message);});return()=>{alive=false;};},[choir.id]);
 useEffect(()=>{setDraft(Object.fromEntries((rows||[]).filter(r=>r.rehearsal_date===date).map(r=>[r.user_id,r.status])));},[rows,date]);
 const planned=(d,s=schedule)=>!!(s&&!s.cancelled_dates.includes(d)&&(s.extra_dates.includes(d)||(d>=s.starts_on&&(s.mode==='daily'||(s.mode==='weekly'&&s.weekdays.includes(new Date(d+'T12:00:00Z').getUTCDay()))||(s.mode==='custom'&&s.custom_dates.includes(d))))));
 const recorded=d=>(rows||[]).some(r=>r.rehearsal_date===d);
 const allowed=date<=today()&&(planned(date)||recorded(date));
 const name=id=>users.find(u=>u.id===id)?.name||'Korist';
 const count=(id,status)=>new Set((rows||[]).filter(r=>r.user_id===id&&r.status===status).map(r=>r.rehearsal_date)).size;
 const next=(()=>{if(!schedule)return '';const base=new Date(today()+'T12:00:00Z');for(let i=0;i<370;i++){const d=new Date(base.getTime()+i*86400000).toISOString().slice(0,10);if(planned(d))return d;}return [...schedule.custom_dates,...schedule.extra_dates].filter(d=>d>=today()&&planned(d)).sort()[0]||'';})();
 const fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('tr-TR',{dateStyle:'full',timeZone:'Europe/Istanbul'});
 const saveSchedule=async()=>{if(!edit)return;if(!form.starts_on||!form.rehearsal_time||(form.mode==='weekly'&&!form.weekdays.length)||(form.mode==='custom'&&!form.custom_dates.length)){setMessage('Prova günlerini ve saatini seçin.');return;}setBusy(true);try{const s=checked(await supabase.from('choir_rehearsal_schedule').upsert({...form,choir_id:choir.id},{onConflict:'choir_id'}).select().single());setSchedule(s);setForm(s);setOpen(false);setMessage('Prova düzeni kaydedildi.');}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 const changeDates=(key,d)=>{if(!d)return;setForm(f=>({...f,[key]:f[key].includes(d)?f[key].filter(x=>x!==d):[...f[key],d].sort(),...(key==='extra_dates'?{cancelled_dates:f.cancelled_dates.filter(x=>x!==d)}:key==='cancelled_dates'?{extra_dates:f.extra_dates.filter(x=>x!==d)}:{})}));};
 const save=async()=>{if(!edit||!allowed||ids.some(id=>!draft[id]))return;setBusy(true);try{checked(await supabase.from('choir_attendance').upsert(ids.map(id=>({choir_id:choir.id,user_id:id,rehearsal_date:date,status:draft[id]})),{onConflict:'choir_id,rehearsal_date,user_id'}));setRows(await load());setMessage('Yoklama kaydedildi.');}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 return <section className="bg-white rounded-2xl p-4 space-y-4"><h2 className="font-bold text-red-800">Prova ve Yoklama</h2><p className="text-sm text-slate-600">{choir.name}</p>{message&&<p role="status" className="text-sm">{message}</p>}{rows===null?<p>Veriler yükleniyor…</p>:<>
 <div className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">Yaklaşan prova</p><p className="font-semibold">{next?`${fmt(next)} · ${schedule.rehearsal_time.slice(0,5)}`:'Planlanan prova yok'}</p></div>
 {edit?<><button className="w-full text-left font-semibold text-red-800 border border-slate-200 rounded-xl p-3" onClick={()=>setOpen(v=>!v)}>Prova Takvimi <span className="float-right">{open?'−':'+'}</span></button>{open&&<fieldset disabled={busy} className="space-y-3"><label className="block text-sm">Prova sıklığı<select className="w-full rounded-lg border p-2" value={form.mode} onChange={e=>setForm(f=>({...f,mode:e.target.value}))}><option value="daily">Her gün</option><option value="weekly">Her hafta belirli günlerde</option><option value="custom">Belirli tarihlerde</option></select></label>
 {form.mode==='weekly'&&<div className="flex flex-wrap gap-2">{['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'].map((d,i)=><label key={d} className="text-sm border rounded-lg p-2"><input type="checkbox" checked={form.weekdays.includes(i)} onChange={()=>setForm(f=>({...f,weekdays:f.weekdays.includes(i)?f.weekdays.filter(x=>x!==i):[...f.weekdays,i]}))}/> {d}</label>)}</div>}
 <label className="block text-sm">Başlangıç tarihi <input type="date" className="block w-full border rounded-lg p-2" value={form.starts_on} onChange={e=>setForm(f=>({...f,starts_on:e.target.value}))}/></label><label className="block text-sm">Prova saati <input type="time" className="block w-full border rounded-lg p-2" value={form.rehearsal_time.slice(0,5)} onChange={e=>setForm(f=>({...f,rehearsal_time:e.target.value}))}/></label>
 <label className="block text-sm">Tarih seç <input type="date" className="block w-full border rounded-lg p-2" value={exception} onChange={e=>setException(e.target.value)}/></label><div className="flex flex-wrap gap-2">{form.mode==='custom'&&<button className={toolButton} onClick={()=>changeDates('custom_dates',exception)}>Prova tarihi ekle</button>}<button className={toolButton} onClick={()=>changeDates('extra_dates',exception)}>Ek prova</button><button className={toolButton} onClick={()=>changeDates('cancelled_dates',exception)}>Prova iptal</button></div>{[['custom_dates','Belirli tarihler'],['extra_dates','Ek provalar'],['cancelled_dates','İptaller']].filter(([k])=>k!=='custom_dates'||form.mode==='custom').map(([k,label])=><div key={k} className="text-xs">{label}: {form[k].map(d=><button key={d} className="border rounded p-1 m-1" onClick={()=>changeDates(k,d)}>{d} ×</button>)}</div>)}<button className="w-full bg-red-700 text-white rounded-xl p-3" onClick={saveSchedule}>Prova Düzenini Kaydet</button></fieldset>}
 <label className="block text-sm">Yoklama tarihi<input type="date" max={today()} value={date} disabled={busy} className="block w-full border rounded-lg p-2" onChange={e=>setDate(e.target.value)}/></label>{!allowed?<p className="text-sm text-slate-500">Bu tarih için planlanmış prova veya eski yoklama yok.</p>:<><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-xs text-slate-500"><th className="text-left py-2">Korist</th>{statuses.map(s=><th key={s} className="px-1">{s}</th>)}<th>Devamsız</th></tr></thead><tbody>{ids.map(id=><tr key={id} className="border-t border-slate-100"><td className="py-3 pr-1 break-words">{name(id)}</td>{statuses.map((s,j)=><td key={s} className="text-center"><input type="radio" name={`attendance-${id}`} aria-label={`${name(id)} ${s}`} checked={draft[id]===s} disabled={busy} onChange={()=>setDraft(f=>({...f,[id]:s}))} style={{appearance:'none',WebkitAppearance:'none',width:22,height:22,borderRadius:4,border:'1px solid #cbd5e1',background:draft[id]===s?['#15803d','#b91c1c','#b45309'][j]:'#fff',backgroundImage:draft[id]===s?`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='m5 12 4 4 10-10' fill='none' stroke='white' stroke-width='3'/%3E%3C/svg%3E")`:'none'}}/></td>)}<td className="text-center text-red-800 font-semibold">{count(id,'Yok')}</td></tr>)}</tbody></table></div><button className="w-full bg-red-700 text-white rounded-xl p-3 disabled:opacity-50" disabled={busy||!ids.length||ids.some(id=>!draft[id])} onClick={save}>Yoklamayı Kaydet</button></>}</>:<div className="grid grid-cols-3 gap-2">{statuses.map((s,i)=><div key={s} className="border border-slate-200 rounded-xl p-2 text-center"><p className="text-2xl font-bold" style={{color:['#15803d','#b91c1c','#b45309'][i]}}>{count(user.id,s)}</p><p className="text-xs">{['Katılım','Devamsızlık','İzinli'][i]} · gün</p></div>)}</div>}</>}</section>;
}

const REPORT_REASONS=['Uygunsuz içerik','Telif hakkı ihlali','Hakaret, zorbalık veya taciz','Kişisel veri ihlali','Çocuk güvenliği','Diğer'];
function ReportContent({choirId,targetId,targetType}){
 const [open,setOpen]=useState(false),[reason,setReason]=useState(REPORT_REASONS[0]),[detail,setDetail]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function submit(e){e.preventDefault();if(busy)return;setBusy(true);setMessage('');try{const {error}=await supabase.from('content_reports').insert({choir_id:choirId,target_id:targetId,target_type:targetType,reason,detail:detail.trim()});if(error)throw error;setOpen(false);setDetail('');setMessage('Bildiriminiz yöneticiye iletildi.');}catch(e){setMessage(e.code==='23505'?'Bu içerik için açık bir bildiriminiz var.':'Bildirim gönderilemedi. Tekrar deneyin.');}finally{setBusy(false);}}
 return <div className="p-3 text-xs"><button type="button" className="text-red-700 underline" onClick={()=>setOpen(v=>!v)}>⚑ İçeriği Bildir</button>{open&&<form onSubmit={submit} className="mt-2 space-y-2"><label className="block">Bildirim nedeni<select className="block w-full border rounded p-2" value={reason} onChange={e=>setReason(e.target.value)}>{REPORT_REASONS.map(r=><option key={r}>{r}</option>)}</select></label><textarea className="w-full border rounded p-2" maxLength={2000} value={detail} onChange={e=>setDetail(e.target.value)} placeholder="Ek açıklama (isteğe bağlı)"/><p>Bildirim yalnızca yetkili yöneticiler tarafından görülebilir. Acil tehlikede 112'yi arayın.</p><button disabled={busy} className="bg-red-700 text-white rounded p-2" type="submit">Bildirimi Gönder</button></form>}{message&&<p role="status" className="mt-2">{message}</p>}</div>;
}
function ReportAdmin(){
 const [rows,setRows]=useState([]),[msg,setMsg]=useState('');
 async function load(){const {data,error}=await supabase.from('content_reports').select('*').order('created_at',{ascending:false});if(error)setMsg('Şikâyetler yüklenemedi.');else{setRows(data||[]);setMsg('');}}
 useEffect(()=>{load();},[]);
 async function change(id,status){const {error}=await supabase.from('content_reports').update({status}).eq('id',id);if(error)setMsg('Durum güncellenemedi.');else await load();}
 return <section className="bg-white rounded-3xl border p-4 space-y-3"><h2 className="font-bold">Şikâyetler ({rows.filter(r=>r.status!=='resolved').length} açık)</h2><button className="underline text-sm" onClick={load}>Yenile</button>{msg&&<p role="alert">{msg}</p>}{rows.map(r=><article key={r.id} className="border rounded-xl p-3 space-y-2 text-sm break-words"><b>{r.reason}</b><p>{r.target_type==='song'?'Eser':'Duyuru'}: {r.target_id}</p><p>Koro: {r.choir_id}</p><p>Bildiren: {r.reporter_id||'Silinmiş hesap'}</p><p>{r.detail}</p><p>{new Date(r.created_at).toLocaleString('tr-TR')}</p><select aria-label="Şikâyet durumu" className="border rounded p-2" value={r.status} onChange={e=>change(r.id,e.target.value)}><option value="pending">Bekliyor</option><option value="reviewing">İnceleniyor</option><option value="resolved">Sonuçlandı</option></select></article>)}</section>;
}

function LegalLinks(){return <section className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3"><h3 className="font-bold text-sm">Yasal Bilgilendirmeler</h3><a className="block py-2 text-sm text-slate-700 underline" href="/gizlilik.html" target="_blank" rel="noopener noreferrer">Gizlilik Politikası</a><a className="block py-2 text-sm text-slate-700 underline" href="/kvkk.html" target="_blank" rel="noopener noreferrer">KVKK Aydınlatma Metni</a><a className="block py-2 text-sm text-slate-700 underline" href="/kosullar.html" target="_blank" rel="noopener noreferrer">Kullanım Koşulları</a><a className="block py-2 text-sm text-slate-700 underline" href="mailto:burakyol61@gmail.com">İletişim ve Destek</a></section>}
function DeveloperSignature() {
  return <footer data-revision="sef-yardimcisi-v1" translate="no" lang="en" className="notranslate w-full text-center py-4 text-xs text-slate-500">built <span className="italic font-medium text-slate-700">b<span className="text-red-700">.</span>yolcu</span></footer>;
}

function DeleteAccount({onDeleted}) {
 const [open,setOpen]=useState(false), [password,setPassword]=useState(''), [confirmed,setConfirmed]=useState(false), [busy,setBusy]=useState(false), [message,setMessage]=useState('');
 const remove=async(e)=>{e.preventDefault();if(busy||!confirmed||!password)return;setBusy(true);setMessage('');try{
 const {data,error}=await supabase.functions.invoke('delete-account',{body:{password}});
 if(error){let detail;try{detail=await error.context?.json();}catch{}throw new Error(detail?.error||'Hesap silinemedi. Lütfen tekrar deneyin.');}
 if(!data?.ok)throw new Error('Hesap silme doğrulanamadı.');
 await supabase.auth.signOut({scope:'local'});onDeleted();
 }catch(e){setMessage(e.message);}finally{setPassword('');setBusy(false);}};
 return <section className="bg-white rounded-3xl p-4 border border-red-200 space-y-3"><h3 className="font-bold text-red-700">Hesap İşlemleri</h3>
 {!open?<button className="w-full rounded-xl border border-red-200 text-red-700 p-3 font-bold" onClick={()=>setOpen(true)}><Trash2 className="inline w-4 h-4 mr-2"/>Hesabımı Sil</button>:<form onSubmit={remove} className="space-y-3"><p className="text-sm text-red-700">Hesabınız kalıcı olarak silinir. Bu işlem geri alınamaz. Şefler önce korolarını devretmeli veya silmelidir. Yöneticiler destek ile iletişime geçmelidir.</p><label className="block text-sm">Mevcut şifreniz<PasswordInput autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy} className="mt-1 border rounded-xl p-3"/></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/> Hesabımın kalıcı olarak silinmesini onaylıyorum.</label>{message&&<p role="alert" className="text-sm text-red-700">{message}</p>}<button disabled={busy||!confirmed||!password} className="w-full bg-red-700 text-white rounded-xl p-3 font-bold disabled:opacity-50">{busy?'Siliniyor…':'Hesabımı Kalıcı Olarak Sil'}</button><button type="button" disabled={busy} onClick={()=>{setOpen(false);setPassword('');setConfirmed(false);setMessage('');}} className="w-full p-2">Vazgeç</button></form>}</section>;
}

const THEME_CSS = "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');\nbody, button, input, select, textarea {font-family:Inter,system-ui,sans-serif;}\n.re-folder-enter {animation:re-folder-in 200ms ease-out both;}\n@keyframes re-folder-in {from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}\n@media(prefers-reduced-motion:reduce){.re-folder-enter{animation:none}}\nhtml{color-scheme:light;background:#f8fafc}\n.app-shell header,.app-shell nav{background:#fff!important;color:#1e293b}\n.app-shell header nav button{opacity:1}\n";
function SettingsAccordion({id,title,Icon,open,setOpen,children,danger=false}) {
 const expanded=open===id;
 return <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
 <button type="button" aria-expanded={expanded} aria-controls={'settings-'+id} onClick={()=>setOpen(expanded?'':id)} className="w-full flex items-center gap-3 p-4 text-left">
 <Icon className="w-5 h-5 text-red-700 shrink-0"/><span className={'flex-1 font-semibold text-sm '+(danger?'text-red-700':'text-slate-900')}>{title}</span><ChevronDown className={'w-5 h-5 text-red-700 transition-transform duration-200 '+(expanded?'rotate-180':'')}/></button>
 {expanded&&<div id={'settings-'+id} className="border-t border-slate-100 p-3 space-y-3 re-folder-enter">{children}</div>}</section>;
}

// Koro devri: ayrı RPC, eski kurulumlarda ana uygulamayı engellemez.
const transferErrorText = e => ['PGRST202','42883'].includes(e?.code)
  ? 'Koro devri kurulumu henüz tamamlanmadı. Sistem yöneticisine başvurun.'
  : (e?.message || 'Koro devri işlemi tamamlanamadı.');

function useChoirTransfers(user) {
  const userId=user?.role==='conductor'?user.id:null;
  const [state,setState]=useState({userId:null,rows:[],error:'',loading:true});
  const token=React.useRef(0);
  const active=React.useRef(null);
  active.current=userId;
  const reload=React.useCallback(async()=>{
    if(!userId)return;
    const ticket=++token.current;
    try {
      const rows=checked(await supabase.rpc('list_choir_transfers'))||[];
      if(active.current===userId&&ticket===token.current)setState({userId,rows,error:'',loading:false});
    }catch(e){
      if(active.current===userId&&ticket===token.current)setState(s=>({userId,rows:s.userId===userId?s.rows:[],error:transferErrorText(e),loading:false}));
    }
  },[userId]);
  useEffect(()=>{
    if(!userId)return;
    reload();
    const timer=setInterval(reload,30000);
    const onFocus=()=>reload();
    window.addEventListener('focus',onFocus);
    return()=>{clearInterval(timer);window.removeEventListener('focus',onFocus);token.current++;};
  },[userId,reload]);
  return {rows:state.userId===userId?state.rows:[],error:state.userId===userId?state.error:'',loading:!!userId&&(state.userId!==userId||state.loading),reload};
}

function ChoirTransferForm({choirId,choirName,pending,disabled,onRequest,onDecision,listError,onRefresh}) {
  const [targets,setTargets]=useState([]);
  const [receiver,setReceiver]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    if(pending)return;
    let alive=true;
    setLoading(true);setError('');setReceiver('');setTargets([]);
    supabase.rpc('list_choir_transfer_targets',{p_choir:choirId}).then(result=>{
      if(!alive)return;
      setTargets(checked(result)||[]);
    }).catch(e=>{if(alive)setError(transferErrorText(e));}).finally(()=>{if(alive)setLoading(false);});
    return()=>{alive=false;};
  },[choirId,pending?.id,attempt]);
  return <section className="border-t border-slate-200 pt-4 mt-4 space-y-3">
    <h3 className="font-bold text-sm text-red-800">Koroyu Başka Şefe Devret</h3>
    {listError&&<div role="alert" className="space-y-2 text-sm text-red-700"><p>{listError}</p><button type="button" className={toolButton} onClick={onRefresh}>Tekrar Dene</button></div>}
    {pending ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2">
        <p className="text-sm text-amber-900">{pending.to_name} adlı şefin onayı bekleniyor.</p>
        <button type="button" disabled={disabled} className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm text-red-700 font-bold disabled:opacity-40" onClick={()=>{if(window.confirm('Devir talebi iptal edilsin mi?'))onDecision(pending,'cancel');}}>Talebi İptal Et</button>
      </div>
      : <>
        <p className="text-xs text-slate-600">Arşivlenmiş eserler dahil tüm koro içeriği yeni şefe geçer. Yeni şef kabul edene kadar koro sizde kalır.</p>
        {error ? <div role="alert" className="space-y-2 text-sm text-red-700"><p>{error}</p><button type="button" className={toolButton} onClick={()=>setAttempt(n=>n+1)}>Tekrar Dene</button></div>
          : loading ? <p className="text-sm text-slate-500">Şefler yükleniyor…</p>
          : targets.length===0 ? <p className="text-sm text-slate-500">Devir için başka bir onaylı ve aktif şef bulunamadı.</p>
          : <>
            <label className="block text-sm font-medium">Yeni şef
              <select aria-label="Yeni şef" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm" value={receiver} onChange={e=>setReceiver(e.target.value)} disabled={disabled}>
                <option value="">Şef seçin</option>
                {targets.map(t=><option key={t.id} value={t.id}>{t.full_name}{t.username?' (@'+t.username+')':''}</option>)}
              </select>
            </label>
            <button type="button" disabled={disabled||!receiver} className="w-full rounded-xl border border-red-200 bg-red-50 text-red-800 p-3 text-sm font-bold disabled:opacity-40" onClick={()=>{
              const target=targets.find(t=>t.id===receiver);
              if(target&&window.confirm(choirName+' korosunu, arşivlenmiş eserler dahil tüm içeriğiyle '+target.full_name+' adlı şefe devretmek için talep gönderilsin mi?'))onRequest(choirId,receiver);
            }}>Devir Talebi Gönder</button>
          </>}
      </>}
  </section>;
}

function ChoirTransferInbox({rows,userId,error,disabled,onDecision,onRefresh}) {
  const pending=rows.filter(r=>r.status==='pending'&&r.to_user_id===userId);
  if(!pending.length&&!error)return null;
  return <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
    <div className="flex items-center justify-between gap-2">
      <h3 className="font-bold text-sm text-red-800">Gelen Koro Devirleri {pending.length>0&&<span className="ml-1 rounded-full bg-red-700 px-2 py-0.5 text-xs text-white">{pending.length}</span>}</h3>
      <button type="button" disabled={disabled} className={toolButton} onClick={onRefresh}>Yenile</button>
    </div>
    {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
    {pending.map(r=><article key={r.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
        <h4 className="font-bold text-slate-900 text-sm break-words">{r.choir_name}</h4>
        <p className="text-xs text-slate-600 break-words">Gönderen: {r.from_name}</p>
        <p className="text-xs text-slate-600">Arşivlenmiş eserler dahil tüm koro içeriğini devralacaksınız.</p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" disabled={disabled||!!error} className="flex-1 rounded-xl bg-red-700 py-2 px-3 text-white text-sm font-bold disabled:opacity-40" onClick={()=>{if(window.confirm(r.choir_name+' korosunu arşivlenmiş eserler dahil tüm içeriğiyle devralmak istediğinizden emin misiniz?'))onDecision(r,'accept');}}>Kabul Et</button>
          <button type="button" disabled={disabled||!!error} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold disabled:opacity-40" onClick={()=>{if(window.confirm('Devir talebi reddedilsin mi?'))onDecision(r,'reject');}}>Reddet</button>
        </div>
      </article>)}
  </section>;
}

export default function App() {
  useEffect(()=>{const style=document.createElement('style');style.textContent=THEME_CSS;document.head.appendChild(style);return()=>style.remove();},[]);
  useEffect(()=>{delete document.documentElement.dataset.reTheme;try{localStorage.removeItem('reduvar-theme');}catch{}},[]);

  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [store, setStore] = useState(INITIAL_DATA);
  const [busy,setBusy]=useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const transfers=useChoirTransfers(currentUser);
  const [transferBusy,setTransferBusy]=useState(false);
  const transferLock=React.useRef(false);
  const transferSession=React.useRef(null);
  transferSession.current=currentUser?.id||null;
  const [avatarVersion,setAvatarVersion]=useState(0);
  const [sessionLoading, setSessionLoading] = useState(true);
  const authAttempt = React.useRef(0);
  const interactiveAuth = React.useRef(false);
  const [authPortal, setAuthPortal] = useState(recoveryEntry ? 'chorister' : null); // null | 'conductor' | 'chorister'
  const [authMode, setAuthMode] = useState(recoveryEntry ? 'update_password' : 'login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authFeedback, setAuthFeedback] = useState('');
  const [rememberSession, setRememberSessionOption] = useState(getRememberSession);

  const [activeTab, setActiveTab] = useState('wall');
  const [openSetting,setOpenSetting]=useState('');
  const [openChoirTool,setOpenChoirTool]=useState('');
  const [showCreateChoir,setShowCreateChoir]=useState(false);
  useEffect(()=>{setOpenSetting('');},[activeTab]);
  const [archiveSearch,setArchiveSearch]=useState('');
  const [archiveTargets,setArchiveTargets]=useState({});
  const [selectedChoirId, setSelectedChoirId] = useState('choir-1');
  const [openSong,setOpenSong]=useState(null);
  const [choirOpen,setChoirOpen]=useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tümü');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [toast, setToast] = useState('');
  const [fileWarnings, setFileWarnings] = useState([]);
  const [publishing, setPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  const [videoLink,setVideoLink] = useState('');
  // Yeni Eser Formu
  const [newSong, setNewSong] = useState({
    title: '', region: '', toneTempo: '', status: 'Bu Hafta Çalışılacaklar', note: '', sheets: [], vocalRecords: [], instrumentRecords: []
  });

  // Yeni Koro & Duyuru Formları
  const [newChoirName, setNewChoirName] = useState('');
  const [newChoirDesc, setNewChoirDesc] = useState('');
  const [annForm, setAnnForm] = useState({ title: '', body: '', pinned: false, expires: '' });

  useEffect(() => {
    let alive=true, revision=0, recovering=recoveryEntry, booting=true, confirming=emailConfirmationEntry;
    const finishLoading=()=>{
      booting=false;
      clearTimeout(startupTimer);
      setSessionLoading(false);
    };
    const startupTimer=setTimeout(()=>{
      if(!alive||!booting)return;
      ++revision;
      setAuthFeedback('Oturum kontrolü tamamlanamadı. İnternet bağlantınızı kontrol edip tekrar giriş yapın.');
      finishLoading();
    },15000);
    const clearUser=()=>{
      setCurrentUser(null);setStore(INITIAL_DATA);setShowAdminPanel(false);
      setAuthForm(form=>({...form,password:''}));
    };
    // Supabase'in auth callback'i içinde başka bir auth isteği beklenmez.
    // Yalnızca gerçekten işlenen olaylar mevcut oturum kontrolünü geçersiz kılar.
    const syncSession=(event)=>{
      if(interactiveAuth.current || recovering)return;
      const ticket=++revision, attempt=authAttempt.current;
      const valid=()=>alive&&ticket===revision&&attempt===authAttempt.current&&!interactiveAuth.current&&!recovering;
      setTimeout(async()=>{
        if(!valid())return;
        try{
          // Yerel oturumu oku; başka bir sekmenin yayınladığı tokenı kullanma.
          const {data,error}=await authDeadline(supabase.auth.getSession());
          if(!valid())return;
          if(error)throw error;
          const session=data?.session;
          if(!session?.user){
            clearUser();
            if(recoveryError||emailConfirmationEntry){
              setAuthFeedback(authErrorMessage(recoveryRedirectError,'E-posta doğrulama bağlantısı geçersiz veya süresi dolmuş olabilir. Giriş yapmayı deneyin; gerekirse yeni doğrulama bağlantısı isteyin.'));
            }
            return;
          }
          let user;
          // Yeni kayıt sırasında profil henüz hazır değilse kısa süre tekrar dene.
          for(let i=0;i<3;i++){
            try{user=await authDeadline(toUser(session.user));break;}
            catch(error){
              if(!valid())return;
              if(!emailConfirmationEntry||i===2||error?.code!=='PGRST116')throw error;
              await new Promise(resolve=>setTimeout(resolve,400*(i+1)));
              if(!valid())return;
            }
          }
          if(!valid())return;
          // Doğrulama, yenileme ve manuel giriş aynı profil/onay kuralını kullanır.
          const issue=loginIssue(user, !confirming && roleStatus(user)==='rejected' && user.role==='chorister' ? 'chorister' : null);
          confirming=false;
          if(issue){
            clearUser();
            setAuthPortal(['pending','rejected'].includes(roleStatus(user))?'conductor':null);
            setAuthMode('login');
            setAuthForm(form=>({...form,email:user.email||form.email,password:''}));
            setAuthFeedback(issue);
            finishLoading();
            await authDeadline(supabase.auth.signOut({scope:'local'}));
            return;
          }
          if(booting)setActiveTab(user.role==='conductor'?'wall':'choirs');
          setCurrentUser(user);setAuthFeedback('');
        }catch(error){
          if(valid()){
            clearUser();
            setAuthFeedback(authErrorMessage(error,'Oturumunuz açılamadı. İnternet bağlantınızı kontrol edip tekrar giriş yapın.'));
          }
        }finally{
          if(valid())finishLoading();
        }
      },0);
    };
    const {data:listener}=supabase.auth.onAuthStateChange((event,session)=>{
      if(!alive)return;
      if(event==='PASSWORD_RECOVERY'){
        ++revision;recovering=true;setAuthFeedback('');setRecoveryToken('active');setAuthPortal('chorister');setAuthMode('update_password');setCurrentUser(null);finishLoading();return;
      }
      if(event==='SIGNED_OUT'){
        if(interactiveAuth.current)return;
        const ticket=++revision, attempt=authAttempt.current;
        setTimeout(async()=>{
          const valid=()=>alive&&ticket===revision&&attempt===authAttempt.current&&!interactiveAuth.current;
          try{
            if(!valid())return;
            const {data,error}=await authDeadline(supabase.auth.getSession());
            if(!valid())return;
            if(error)throw error;
            if(data?.session)return;
            recovering=false;clearUser();
          }catch(error){
            if(valid()){
              recovering=false;clearUser();setAuthFeedback(authErrorMessage(error,'Oturum kontrol edilemedi. Tekrar giriş yapın.'));
            }
          }finally{if(valid())finishLoading();}
        },0);
        return;
      }
      if(recovering){
        if(event==='INITIAL_SESSION' && !recoveryHash){
          finishLoading();
          if(recoveryError || !session) setAuthFeedback(authErrorMessage(recoveryRedirectError, 'Sıfırlama bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı isteyin.'));
          else setAuthFeedback('Bağlantı doğrulaması bekleniyor. Açılmazsa yeni bağlantı isteyin.');
        }
        return;
      }
      if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='TOKEN_REFRESHED')syncSession(event);
    });
    // INITIAL_SESSION, SIGNED_IN'den önce veya sonra gelebilir. İkisi de
    // aynı güvenli akışa girer; SIGNED_IN artık yüklemeyi yarıda bırakmaz.
    if(!recoveryEntry)syncSession('STARTUP');
    if(recoveryEntry && recoveryHash){
      if(!recoveryVerification){
        window.history.replaceState(null,'',RECOVERY_URL);
        recoveryVerification=supabase.auth.verifyOtp({token_hash:recoveryHash,type:'recovery'});
      }
      authDeadline(recoveryVerification).then(({data,error})=>{
        if(!alive)return;
        finishLoading();
        if(error || !data?.session){setRecoveryToken('');setAuthFeedback(authErrorMessage(error, 'Sıfırlama bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı isteyin.'));return;}
        setRecoveryToken('active');setAuthFeedback('');setCurrentUser(null);setAuthMode('update_password');
      }).catch(error=>{if(alive){finishLoading();setAuthFeedback(authErrorMessage(error, 'Bağlantı doğrulanamadı. Yeni bağlantı isteyin.'));}});
    }
    return ()=>{alive=false;clearTimeout(startupTimer);listener.subscription.unsubscribe();};
  },[]);
  useEffect(()=>{
    if(!currentUser){setStore(INITIAL_DATA);return;}
    let alive=true;
    const refresh=()=>loadStore().then(x=>{if(alive)setStore(x);}).catch(e=>{if(alive)showToast(e.message);});
    refresh(); const timer=setInterval(refresh,30000);
    return ()=>{alive=false;clearInterval(timer);};
  },[currentUser?.id]);

  // Ana Ekrana Ekle (PWA) için manifest ve ikon bağlantılarının eksiksiz yüklenmesi
  useEffect(() => {
    const setLink = (rel, href, sizes = '', type = '') => {
      let el = document.querySelector(`link[rel="${rel}"]${sizes ? `[sizes="${sizes}"]` : ''}`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        if (sizes) el.sizes = sizes;
        document.head.appendChild(el);
      }
      if (type) el.type = type;
      el.href = href;
    };

    setLink('icon', '/icons/icon-192.png', '', 'image/png');
    setLink('apple-touch-icon', '/icons/icon-192.png', '192x192', 'image/png');

    setLink('manifest', '/manifest.json');

    let themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.name = 'theme-color';
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = '#b91c1c';


  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  // Service Worker Kaydı ve Yeni Sürüm Algılama
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      if (refreshing || !hadController || recoveryEntry) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .register('/sw.js', {updateViaCache:'none'})
      .then((reg) => {
        if(!reg)return;
        reg.update().catch(()=>{});
        if (reg.waiting) {
          setWaitingWorker(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setWaitingWorker(newWorker);
            }
          });
        });
      })
      .catch((err) => console.warn('Service Worker kaydı yapılamadı:', err));

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const handleApplySwUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      setWaitingWorker(null);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  // Aktif kullanıcının erişebildiği korolar
  const accessibleChoirs = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'conductor') {
      return store.choirs.filter((c) => c.conductorId === currentUser.id);
    }
    return store.choirs.filter((c) => c.memberIds.includes(currentUser.id));
  }, [currentUser, store.choirs]);

  useEffect(() => {
    if (accessibleChoirs.length > 0 && !accessibleChoirs.some((c) => c.id === selectedChoirId)) {
      setSelectedChoirId(accessibleChoirs[0].id);
    }
  }, [accessibleChoirs, selectedChoirId]);

  const activeChoir = useMemo(
    () => accessibleChoirs.find((c) => c.id === selectedChoirId) || null,
    [accessibleChoirs, selectedChoirId]
  );

  const isConductor=currentUser?.role==='conductor';
  const ownsActiveChoir=isChoirOwner(activeChoir,currentUser);
  const managesActiveChoir=canManageChoir(activeChoir,currentUser);
  const assistsActiveChoir=isChoirAssistant(activeChoir,currentUser);
  const hasAssistantChoirs=accessibleChoirs.some(c=>isChoirAssistant(c,currentUser));
  const hasManagementAccess=isConductor||hasAssistantChoirs;
  useEffect(()=>{
    if(!currentUser)return;
    if(activeTab==='add'&&!managesActiveChoir)setActiveTab('wall');
    if(activeTab==='members'&&!isConductor&&!assistsActiveChoir)setActiveTab('choirs');
    if(activeTab==='archive'&&!hasManagementAccess)setActiveTab('wall');
  },[currentUser?.id,activeTab,managesActiveChoir,isConductor,assistsActiveChoir,hasManagementAccess]);
  const dragSong = React.useRef(null);
  const [dragTarget,setDragTarget]=useState(null);
  const [dragging,setDragging]=useState(null);
  const [sortChoir,setSortChoir]=useState(null);
  const orderedSongs = useMemo(()=>{
    const ranks=new Map((activeChoir?.song_order||[]).map((id,i)=>[id,i]));
    return store.songs.filter(s=>!s.archived_at&&s.choirId===activeChoir?.id).sort((a,b)=>(ranks.get(a.id)??Infinity)-(ranks.get(b.id)??Infinity)||0);
  },[store.songs,activeChoir]);
  const choirSongs = useMemo(() => {
    if (!activeChoir) return [];
    return orderedSongs.filter((s) => {
      if (s.archived_at || s.choirId !== activeChoir.id) return false;
      const matchesStatus = statusFilter === 'Tümü' || s.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.toneTempo.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orderedSongs, activeChoir, statusFilter, searchQuery]);

  const allChoirSongs=orderedSongs;
  useEffect(()=>{setChoirOpen(false);setOpenSong(null);},[currentUser?.id,activeTab]);
  const [announcementNow,setAnnouncementNow]=useState(Date.now());
  useEffect(()=>{const tick=()=>setAnnouncementNow(Date.now());const timer=setInterval(tick,1000);window.addEventListener("focus",tick);return()=>{clearInterval(timer);window.removeEventListener("focus",tick);};},[]);
  const choirAnnouncements = useMemo(() => {
    if (!activeChoir) return [];
    return store.announcements
      .filter((a) => a.choirId === activeChoir.id && (!a.expires_at || Date.parse(a.expires_at)>announcementNow))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [store.announcements, activeChoir, announcementNow]);

  const unreadCount = useMemo(() => {
    if (!currentUser || currentUser.role !== 'chorister') return 0;
    return store.announcements.filter(a => accessibleChoirs.some(c => c.id === a.choirId) && (!a.expires_at || Date.parse(a.expires_at)>announcementNow) && !a.readBy?.includes(currentUser.id)).length;
  }, [store.announcements, accessibleChoirs, announcementNow, currentUser]);

  const [pushStatus, setPushStatus] = useState('Kontrol ediliyor');
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState('');
  const pushSupported = () => window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  const pushRegistration = async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg?.active) throw new Error('Bildirim servisi hazır değil. Sayfayı yenileyin.');
    return reg;
  };
  useEffect(() => {
    let alive = true;
    setPushMessage('');
    setPushStatus('Kontrol ediliyor');
    (async () => {
      if (!pushSupported()) return 'Bu cihazda desteklenmiyor';
      if (!currentUser || !activeChoir) return 'Önce koro seçin';
      if (Notification.permission === 'denied') return 'Tarayıcı izni engellendi';
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (!sub || Notification.permission !== 'granted') return 'Kapalı';
      const rows = checked(await supabase.from('push_subscriptions').select('id').eq('user_id',currentUser.id).eq('choir_id',activeChoir.id).eq('endpoint',sub.endpoint).limit(1));
      return rows.length ? 'Etkin' : 'Kapalı';
    })().then(v => {if(alive)setPushStatus(v);}).catch(() => {if(alive)setPushStatus('Kontrol başarısız');});
    return () => {alive=false;};
  }, [currentUser?.id, activeChoir?.id, activeTab]);
  const handlePush = async (action) => {
    if (pushBusy || !currentUser || !activeChoir) return;
    setPushBusy(true); setPushMessage('');
    try {
      if (!pushSupported()) throw new Error('HTTPS ve desteklenen tarayıcı gerekli. iPhone’da uygulamayı ana ekrana ekleyin.');
      if (action === 'enable' && await Notification.requestPermission() !== 'granted') throw new Error('Bildirim izni verilmedi.');
      const reg = await pushRegistration();
      let sub = await reg.pushManager.getSubscription();
      if (action === 'enable') {
        const key = 'BGtT7eORXZqToXbxBQ9jctzwdrHvaq_oGljEg5dHRB1bC-mXnRubwH7Hr6HQOlKn_sX7zLA8LJb3xRmQf6fc3Uw';
        const bytes = Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'=')), c=>c.charCodeAt(0));
        if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
        const keys = sub.toJSON().keys;
        if (!keys?.p256dh || !keys?.auth) throw new Error('Abonelik anahtarları alınamadı.');
        const filter = q => q.eq('user_id',currentUser.id).eq('choir_id',activeChoir.id).eq('endpoint',sub.endpoint);
        const rows = checked(await filter(supabase.from('push_subscriptions').select('id')));
        const record = {user_id:currentUser.id,choir_id:activeChoir.id,endpoint:sub.endpoint,p256dh:keys.p256dh,auth:keys.auth,user_agent:navigator.userAgent,updated_at:new Date().toISOString()};
        if (rows.length) checked(await filter(supabase.from('push_subscriptions').update(record)));
        else checked(await supabase.from('push_subscriptions').insert(record));
        setPushStatus('Etkin'); setPushMessage('Bu koro için bildirimler etkinleştirildi.');
      } else if (action === 'disable') {
        if (sub) checked(await supabase.from('push_subscriptions').delete().eq('user_id',currentUser.id).eq('choir_id',activeChoir.id).eq('endpoint',sub.endpoint));
        setPushStatus('Kapalı'); setPushMessage('Bu cihazda seçili koronun bildirimleri kapatıldı.');
      } else {
        const {data,error} = await supabase.functions.invoke('send-push',{body:{choir_id:activeChoir.id}});
        if(error) {let detail; try {detail=await error.context?.json();} catch {} throw new Error(detail?.error || error.message);}
        if(!data?.success) throw new Error('Bildirim gönderilemedi. Aboneliği ve Supabase günlüklerini kontrol edin.');
        setPushMessage(`Bildirim servisi ${data.sent} gönderimi kabul etti. Cihazınızı kontrol edin.`);
      }
    } catch(e) {setPushMessage(e.message || 'Bildirim işlemi başarısız.');} finally {setPushBusy(false);}
  };

  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [resendUntil,setResendUntil]=useState(0);
  const [resendSeconds,setResendSeconds]=useState(0);
  const startResendCooldown=()=>{setResendUntil(Date.now()+60000);setResendSeconds(60);};
  useEffect(()=>{
    if(!resendUntil)return;
    const tick=()=>{
      const remaining=Math.max(0,Math.ceil((resendUntil-Date.now())/1000));
      setResendSeconds(remaining);
      if(!remaining)setResendUntil(0);
    };
    tick();
    const interval=setInterval(tick,1000);
    return ()=>clearInterval(interval);
  },[resendUntil]);
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPasswordForm, setNewPasswordForm] = useState({ password: '', confirmPassword: '' });

  const handleNewPasswordSubmit = async (e) => {
    e.preventDefault();
    if(recoveryToken !== 'active'){setAuthFeedback('Geçerli bir sıfırlama bağlantısı gerekli.');return;}
    if (newPasswordForm.password.length < 8 || newPasswordForm.password !== newPasswordForm.confirmPassword) {
      setAuthFeedback('Şifre en az 8 karakter olmalı ve iki alan eşleşmelidir.'); return;
    }
    setAuthSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPasswordForm.password });
      if (error) throw error;
      await supabase.auth.signOut();
      window.history.replaceState(null, '', REDIRECT_URL); setNewPasswordForm({password:'',confirmPassword:''}); setRecoveryToken(''); setAuthMode('login'); setAuthFeedback('Şifreniz güncellendi. Tekrar giriş yapın.');
    } catch (err) { setAuthFeedback(authErrorMessage(err)); } finally { setAuthSubmitting(false); }
  };
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if(interactiveAuth.current)return;
    interactiveAuth.current=true; ++authAttempt.current;
    setAuthFeedback(''); setAuthSubmitting(true);
    const email = authForm.email.trim().toLowerCase();
    try {
      if(authMode==='resend'){
        if(Date.now()<resendUntil){
          setAuthFeedback('Yeni bir e-posta istemeden önce bekleme süresinin dolmasını bekleyin.');
          return;
        }
        const {error}=await supabase.auth.resend({type:'signup',email,options:{emailRedirectTo:REDIRECT_URL}});
        if(error)throw error;
        startResendCooldown();
        setAuthFeedback('İstek alındı. Bu adrese kayıtlı, doğrulanmamış bir hesap varsa doğrulama e-postası gönderilecektir. Gelen kutunuzu ve spam klasörünü kontrol edin.');
        return;
      }
      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: RECOVERY_URL });
        if (error) throw error;
        setAuthFeedback('Şifre sıfırlama bağlantısı için e-postanızı kontrol edin.'); return;
      }
      if (authMode === 'register') {
        if (!['conductor','chorister'].includes(authPortal)) throw new Error('Önce kayıt türünü seçin.');
        if (!authForm.name.trim() || authForm.password.length < 8) throw new Error('Adınızı girin; şifre en az 8 karakter olmalı.');
        const { data, error } = await supabase.auth.signUp({ email, password: authForm.password, options: { emailRedirectTo: REDIRECT_URL, data: { full_name: authForm.name.trim(), requested_role: authPortal } } });
        if (error) throw error;
        if (data.session) await supabase.auth.signOut();
        if(!data.session)startResendCooldown();
        setAuthForm(form=>({...form,password:''}));
        setAuthMode('login');
        setAuthFeedback(authPortal === 'conductor' ? 'Kaydınız için e-posta doğrulaması ve yönetici onayı gerekir. Gelen kutunuzu ve spam klasörünü kontrol edin.' : 'Kayıt isteğiniz alındı. E-posta doğrulamasından sonra giriş yapabilirsiniz. Gelen kutunuzu ve spam klasörünü kontrol edin.'); return;
      }
      setRememberSession(rememberSession);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: authForm.password });
      if (error) {
        if (error.code === 'invalid_credentials' || /invalid login credentials/i.test(error.message || '')) {
          throw new Error('E-posta veya şifre yanlış.');
        }
        throw error;
      }
      let user; try { user = await toUser(data.user); } catch(e) { await supabase.auth.signOut(); throw e; }
      const issue=loginIssue(user,authPortal);
      if(issue){
        await supabase.auth.signOut({scope:'local'});
        if(roleStatus(user)==='pending')setAuthPortal('conductor');
        throw new Error(issue);
      }
      setAuthForm(form=>({...form,password:''}));
      setCurrentUser(user); setActiveTab(user.role === 'conductor' ? 'wall' : 'choirs');
    } catch (err) {
      if((authMode==='resend'||authMode==='register')&&isEmailRateLimit(err))startResendCooldown();
      setAuthFeedback(authErrorMessage(err));
    } finally { interactiveAuth.current=false;setAuthSubmitting(false); }
  };
  if (showAdminPanel && currentUser?.isAdmin) return <AdminPanel onClose={() => setShowAdminPanel(false)} />;
  if (sessionLoading) return <div className="p-8 text-center">Oturum kontrol ediliyor…</div>;

  // Bildirimler: yalnızca başarılı veritabanı işlemlerinden sonra.
  const notifyChoir = async (body) => {
    try {
      const {data,error} = await supabase.functions.invoke('send-push',{body});
      if(error || !data?.success || data.failed > 0) {
        console.warn('Otomatik bildirim gönderimi tamamlanamadı.');
        return false;
      }
      return true;
    } catch {
      console.warn('Otomatik bildirim bağlantısı başarısız.');
      return false;
    }
  };
  // Koro İşlemleri
  const saveSongOrder=(from,to)=>{
    if(busy||!activeChoir||!managesActiveChoir||from===to)return;
    const ids=orderedSongs.map(s=>s.id), a=ids.indexOf(from), b=ids.indexOf(to);
    if(a<0||b<0)return;
    ids.splice(a,1);ids.splice(b,0,from);
    mutate(async()=>ownsActiveChoir?checked(await supabase.from('choirs').update({song_order:ids}).eq('id',activeChoir.id).select('id').single()):checked(await supabase.rpc('assistant_save_song_order',{p_choir:activeChoir.id,p_song_ids:ids})),'Eser sırası kaydedildi.');
  };
  const finishSongDrag=(e,cancel=false)=>{
    const d=dragSong.current;if(!d||d.pointer!==e.pointerId)return;
    dragSong.current=null;setDragging(null);setDragTarget(null);
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-song-order]')?.dataset.songOrder;
    if(!cancel&&(target||d.target))saveSongOrder(d.id,target||d.target);
  };
  const moveSongDrag=e=>{
    const d=dragSong.current;if(!d||d.pointer!==e.pointerId)return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-song-order]');
    d.target=target?.dataset.songOrder||null;setDragTarget(d.target);
    if(e.clientY>window.innerHeight-65)window.scrollBy(0,18);
    else if(e.clientY<100)window.scrollBy(0,-18);
  };
  const mutate = async (fn,msg) => {if(busy)return;setBusy(true);try{const result=await fn();setStore(await loadStore());if(msg)showToast(msg+(result===false?" Bildirim gönderimi tamamlanamadı.":""));}catch(e){showToast(e.message||'İşlem başarısız.');}finally{setBusy(false);}};
  // RPC tamamlandıktan sonra koro ve talep listelerini yenile.
  const performTransfer=async (rpc,args,msg,acceptedChoir=null)=>{
    if(busy||transferLock.current||!currentUser)return;
    const actor=currentUser.id;
    transferLock.current=true;setTransferBusy(true);
    try{
      checked(await supabase.rpc(rpc,args));
      if(transferSession.current!==actor)return;
      if(acceptedChoir){setOpenSong(null);setChoirOpen(false);setOpenChoirTool('');}
      await transfers.reload();
      try{
        const refreshed=await loadStore();
        if(transferSession.current===actor){setStore(refreshed);if(acceptedChoir)setSelectedChoirId(acceptedChoir);}
        if(transferSession.current===actor)showToast(msg);
      }catch{
        if(transferSession.current===actor)showToast(msg+' Koro listesi için sayfayı yenileyin.');
      }
    }catch(e){if(transferSession.current===actor){showToast(transferErrorText(e));await transfers.reload();}}
    finally{transferLock.current=false;setTransferBusy(false);}
  };
  const requestTransfer=(choirId,receiver)=>performTransfer('request_choir_transfer',{p_choir:choirId,p_receiver:receiver},'Devir talebi gönderildi.');
  const decideTransfer=(row,decision)=>performTransfer('resolve_choir_transfer',{p_request:row.id,p_decision:decision},decision==='accept'?'Koro devralındı.':decision==='reject'?'Devir talebi reddedildi.':'Devir talebi iptal edildi.',decision==='accept'?row.choir_id:null);
  const handleCreateChoir=e=>{e.preventDefault();if(!isConductor||!newChoirName.trim())return;mutate(async()=>{const c=checked(await supabase.from('choirs').insert({name:newChoirName.trim(),description:newChoirDesc.trim(),conductor_id:currentUser.id}).select().single());setSelectedChoirId(c.id);setNewChoirName('');setNewChoirDesc('');setShowCreateChoir(false);},'Koro oluşturuldu.');};
  const handleDeleteChoir=id=>{if(!isChoirOwner(accessibleChoirs.find(c=>c.id===id),currentUser))return;if(window.confirm('Koro silinsin mi?'))mutate(async()=>checked(await supabase.from('choirs').delete().eq('id',id).select().single()),'Koro silindi.');};
  const handleJoinRequest=id=>mutate(async()=>checked(await supabase.from('choir_members').insert({choir_id:id,user_id:currentUser.id,status:'pending'})),'Katılım talebi gönderildi.');
  const handleRequestDecision=(id,uid,approve)=>{
    const choir=accessibleChoirs.find(c=>c.id===id);
    const owner=isChoirOwner(choir,currentUser);
    if(!owner&&(!approve||!isChoirAssistant(choir,currentUser)))return;
    mutate(async()=>{
      if(owner)checked(await (approve?supabase.from('choir_members').update({status:'approved'}):supabase.from('choir_members').delete()).eq('choir_id',id).eq('user_id',uid).eq('status','pending').select().single());
      else checked(await supabase.rpc('assistant_approve_member',{p_choir:id,p_user:uid}));
      if(approve)return await notifyChoir({type:'membership_approved',choir_id:id,target_user_id:uid});
    },approve?'Korist onaylandı.':'Talep reddedildi.');
  };
  const handleAssistant=(choir,uid,enabled)=>{
    if(!isChoirOwner(choir,currentUser)||!choir.memberIds.includes(uid)||busy)return;
    const name=store.users.find(u=>u.id===uid)?.name||'Bu korist';
    if(!window.confirm(enabled?name+' şef yardımcısı olarak atansın mı?':name+' adlı koristin şef yardımcılığı kaldırılsın mı?'))return;
    mutate(async()=>checked(await supabase.rpc('set_choir_assistant',{p_choir:choir.id,p_user:uid,p_enabled:enabled})),enabled?'Şef yardımcısı atandı.':'Şef yardımcılığı kaldırıldı.');
  };
  const handleRemoveMember=(id,uid)=>{if(uid!==currentUser?.id&&!isChoirOwner(accessibleChoirs.find(c=>c.id===id),currentUser))return;return mutate(async()=>checked(await supabase.from('choir_members').delete().eq('choir_id',id).eq('user_id',uid).select().single()),'Üye çıkarıldı.');};
  const appendSongFile = (song, category, event) => {
    const file=event.target.files?.[0]; event.target.value='';
    if(!file || busy || !managesActiveChoir || song.choirId!==activeChoir.id)return;
    const warning=fileIssue(file,category); if(warning){setFileWarnings([warning]);return;}
    const column=category==='sheet'?'sheets':category==='vocal'?'vocal_records':'instrument_records';
    const bucket=category==='sheet'?'choir-sheets':'choir-media';
    mutate(async()=>{
      const latest=checked(await supabase.from('songs').select(column).eq('id',song.id).single());
      const id=crypto.randomUUID(), ext=file.name.split('.').pop().replace(/[^a-zA-Z0-9]/g,'');
      const path=`${song.choirId}/${id}.${ext}`;
      const record=category==='sheet'?{id,path,name:file.name,mimeType:isPdfSheet({name:file.name})?'application/pdf':file.type}:{id,path,title:file.name,ext,part:'Tümü',duration:'Kayıt',mediaType:category==='instrument'&&(/^video\//.test(file.type)||/\.(mp4|webm|mov|mkv|avi|m4v|3gp)$/i.test(file.name))?'video':'audio'};
      checked(await supabase.storage.from(bucket).upload(path,file,/\.aac$/i.test(file.name)?{contentType:'audio/aac'}:undefined));
      try {checked(await supabase.from('songs').update({[column]:[...(latest[column]||[]),record]}).eq('id',song.id).select('id').single());}
      catch(e){await supabase.storage.from(bucket).remove([path]);throw e;}
      if(category!=='sheet')return await notifyChoir({type:category==='vocal'?'vocal_record':'instrument_record',choir_id:song.choirId,song_id:song.id});
    },'Dosya esere eklendi.');
  };
  const saveVoice=async(song,file)=>{
    if(busy||!managesActiveChoir||song.choirId!==activeChoir.id)throw new Error('İşlem şu anda yapılamıyor.');
    const warning=fileIssue(file,'vocal');if(warning)throw new Error(warning.message);
    setBusy(true);try{const latest=checked(await supabase.from('songs').select('vocal_records').eq('id',song.id).single());const id=crypto.randomUUID(),ext=file.name.split('.').pop(),path=`${song.choirId}/${id}.${ext}`;
    checked(await supabase.storage.from('choir-media').upload(path,file,{contentType:file.type}));
    try{checked(await supabase.from('songs').update({vocal_records:[...(latest.vocal_records||[]),{id,path,title:file.name,ext,part:'Tümü',duration:'Kayıt',mediaType:'audio'}]}).eq('id',song.id).select('id').single());}catch(e){await supabase.storage.from('choir-media').remove([path]);throw e;}
    const notified=await notifyChoir({type:'vocal_record',choir_id:song.choirId,song_id:song.id});try{setStore(await loadStore());}catch{showToast('Kayıt kaydedildi; listeyi yenileyin.');return;}showToast('Ses kaydı eklendi.'+(notified?'':' Bildirim gönderilemedi.'));
    }finally{setBusy(false);}
  };
  const addExistingVideo = song => {
    if(!managesActiveChoir||song.choirId!==activeChoir.id)return;
    const raw=window.prompt('YouTube veya Instagram bağlantısı'); if(!raw)return;
    const link=parseVideoLink(raw); if(!link){showToast('Geçersiz video bağlantısı.');return;}
    mutate(async()=>{const latest=checked(await supabase.from('songs').select('instrument_records').eq('id',song.id).single());const records=latest.instrument_records||[];if(records.some(r=>r.externalUrl===link.externalUrl))throw new Error('Bağlantı zaten mevcut.');checked(await supabase.from('songs').update({instrument_records:[...records,{...link,id:crypto.randomUUID(),mediaType:'external',title:link.provider==='youtube'?'YouTube Videosu':'Instagram Videosu'}]}).eq('id',song.id).select('id').single());return await notifyChoir({type:'instrument_record',choir_id:song.choirId,song_id:song.id});},'Video bağlantısı eklendi.');
  };
  const editSongField=(song,column,value)=>{if(!canManageChoir(accessibleChoirs.find(c=>c.id===song.choirId),currentUser))return;const next=window.prompt(column==='note'?'Şefin notları':'Eser adı',value||'');if(next===null||(column==='title'&&!next.trim()))return;mutate(async()=>checked(await supabase.from('songs').update({[column]:next.trim()}).eq('id',song.id).select('id').single()),'Eser güncellendi.');};
  const archiveSong=(song,restore=false)=>{if(!canManageChoir(accessibleChoirs.find(c=>c.id===song.choirId),currentUser))return;if(!window.confirm(restore?'Eser aktif repertuvara geri alınsın mı?':'Eser arşive kaldırılsın mı?'))return;mutate(async()=>{checked(await supabase.from('songs').update({archived_at:restore?null:new Date().toISOString()}).eq('id',song.id).select('id').single());setOpenSong(null);},restore?'Eser geri getirildi.':'Eser arşivlendi.');};
  const copyArchivedSong=(song,target)=>{if(!isChoirOwner(accessibleChoirs.find(c=>c.id===song.choirId),currentUser))return;if(!accessibleChoirs.some(c=>c.id===target&&c.conductorId===currentUser.id)||target===song.choirId)return;if(!window.confirm('Eser seçilen koroya kopyalansın mı?'))return;mutate(async()=>{const uploaded=[];let committed=false;try{const source=checked(await supabase.from('songs').select('*').eq('id',song.id).single());if(!source.archived_at)throw new Error('Eser artık arşivde değil.');const copy=async(records,bucket)=>{const out=[];for(const record of records||[]){const {url,...meta}=record;if(!meta.path){out.push({...meta,id:crypto.randomUUID()});continue;}const path=`${target}/${crypto.randomUUID()}-${meta.path.split('/').pop()}`;const blob=checked(await supabase.storage.from(bucket).download(meta.path));checked(await supabase.storage.from(bucket).upload(path,blob));uploaded.push({bucket,path});out.push({...meta,id:crypto.randomUUID(),path});}return out;};const sheets=await copy(source.sheets,'choir-sheets');const vocals=await copy(source.vocal_records,'choir-media');const instruments=await copy(source.instrument_records,'choir-media');checked(await supabase.from('songs').insert({choir_id:target,title:source.title,region:source.region,tone_tempo:source.tone_tempo,status:source.status,note:source.note,sheets,vocal_records:vocals,instrument_records:instruments,created_by:currentUser.id}).select('id').single());committed=true;}finally{if(!committed)for(const {bucket,path} of uploaded)await supabase.storage.from(bucket).remove([path]);}},'Eser koroya kopyalandı.');};
  const deleteExistingSong=song=>{if(!isChoirOwner(accessibleChoirs.find(c=>c.id===song.choirId),currentUser))return;if(!window.confirm('Bu eser ve içerikleri silinsin mi?'))return;mutate(async()=>{checked(await supabase.from('songs').delete().eq('id',song.id).select('id').single());for(const [bucket,records] of [['choir-sheets',song.sheets],['choir-media',[...song.vocalRecords,...song.instrumentRecords]]]){const paths=records.map(r=>r.path).filter(Boolean);if(paths.length)checked(await supabase.storage.from(bucket).remove(paths));}setOpenSong(null);},'Eser silindi.');};
  const handleSheetUpload=e=>{
    const files=Array.from(e.target.files||[]); e.target.value='';
    if(busy || publishing)return;
    const warnings=files.map(f=>fileIssue(f,'sheet')).filter(Boolean);
    if(warnings.length)setFileWarnings(warnings);
    const valid=files.filter(f=>!fileIssue(f,'sheet'));
    setNewSong(p=>({...p,sheets:[...p.sheets,...valid.map(file=>({id:crypto.randomUUID(),name:file.name,mimeType:/\.pdf$/i.test(file.name)?'application/pdf':file.type,file,url:URL.createObjectURL(file)}))]}));
  };
  const handleReorderSheets=async(song,ordered)=>{
    if(busy||!managesActiveChoir||song.choirId!==activeChoir.id)throw new Error('Bu işlem yapılamıyor.');
    setBusy(true);
    try{
      const latest=checked(await supabase.from('songs').select('sheets').eq('id',song.id).single());
      const original=latest.sheets||[];
      const key=r=>r.id||r.path;
      const map=new Map(original.map(r=>[key(r),r]));
      const ids=ordered.map(key);
      if(ids.length!==original.length||new Set(ids).size!==ids.length||ids.some(id=>!id||!map.has(id)))throw new Error('Nota listesi değişti. Sıralamayı kapatıp yeniden açın.');
      const next=ids.map(id=>map.get(id));
      checked(await supabase.from('songs').update({sheets:next}).eq('id',song.id).eq('sheets',JSON.stringify(original)).select('id').single());
      setStore(await loadStore());showToast('Nota sıralaması kaydedildi.');
    }finally{setBusy(false);}
  };
  const handleDeleteSheet=(song,sh)=>{if(!ownsActiveChoir||song.choirId!==activeChoir.id)return;if(!window.confirm('Nota dosyası silinsin mi?'))return;mutate(async()=>{checked(await supabase.from('songs').update({sheets:song.sheets.filter(r=>r.id!==sh.id).map(({url,...r})=>r)}).eq('id',song.id).select().single());if(sh.path)checked(await supabase.storage.from('choir-sheets').remove([sh.path]));},'Nota silindi.');};
  const downloadSheet=async sh=>{try{const blob=sh.path?checked(await supabase.storage.from('choir-sheets').download(sh.path)):await (await fetch(sh.url)).blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=sh.name||'nota';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){showToast(e.message||'Nota indirilemedi.');}};
  const handleAudioUpload=(e,category)=>{
    const file=e.target.files?.[0]; e.target.value=''; if(!file||busy||publishing)return;
    const warning=fileIssue(file,category); if(warning){setFileWarnings([warning]);return;}
    const key=category==='vocal'?'vocalRecords':'instrumentRecords';
    setNewSong(p=>({...p,[key]:[...p[key],{id:crypto.randomUUID(),title:file.name,part:'Tümü',mediaType:category==='instrument'&&(file.type.startsWith('video/')||/\.(mp4|webm|mov|mkv|avi|m4v|3gp)$/i.test(file.name))?'video':'audio',ext:file.name.split('.').pop(),duration:'Kayıt',file,url:URL.createObjectURL(file)}]}));
  };
  const addVideoLink = () => {
    if (busy || publishing) return;
    const link = parseVideoLink(videoLink);
    if (!link) {setFileWarnings([{title:'Geçersiz Video Bağlantısı',message:'Geçerli bir HTTPS YouTube veya Instagram video bağlantısı giriniz.'}]);return;}
    if (newSong.instrumentRecords.some(r=>r.externalUrl===link.externalUrl)) {showToast('Bu bağlantı zaten eklendi.');return;}
    setNewSong(p=>({...p,instrumentRecords:[...p.instrumentRecords,{...link,id:crypto.randomUUID(),mediaType:'external',title:link.provider==='youtube'?'YouTube Videosu':'Instagram Videosu'}]}));
    setVideoLink('');
  };
  const handlePublishSong=async e=>{
    e.preventDefault(); if(busy||publishing||!managesActiveChoir||!newSong.title.trim())return;
    const groups=[[newSong.sheets,'sheet'],[newSong.vocalRecords,'vocal'],[newSong.instrumentRecords,'instrument']];
    const warnings=groups.flatMap(([records,category])=>records.filter(r=>r.mediaType!=='external').map(r=>fileIssue(r.file,category)).filter(Boolean));
    if(warnings.length){setFileWarnings(warnings);return;}
    setPublishing(true);setBusy(true);setUploadProgress('Yayınlama hazırlanıyor…');
    const uploaded=[]; let committed=false; let count=0; const total=groups.reduce((n,[r])=>n+r.filter(x=>x.mediaType!=='external').length,0);
    const upload=async(r,bucket)=>{
      const {file,url,...meta}=r;
      setUploadProgress(`Dosya ${count+1}/${total} yükleniyor: ${file.name}`);
      const path=`${activeChoir.id}/${crypto.randomUUID()}.${(file.name.split('.').pop()||'bin').replace(/[^a-zA-Z0-9]/g,'')}`;
      checked(await supabase.storage.from(bucket).upload(path,file,/\.aac$/i.test(file.name)?{contentType:'audio/aac'}:r.mimeType?{contentType:r.mimeType}:undefined));
      uploaded.push({bucket,path});count++;return {...meta,path};
    };
    try{
      const sheets=[],vocals=[],instruments=[];
      for(const r of newSong.sheets)sheets.push(await upload(r,'choir-sheets'));
      for(const r of newSong.vocalRecords)vocals.push(await upload(r,'choir-media'));
      for(const r of newSong.instrumentRecords)instruments.push(r.mediaType==='external'?r:await upload(r,'choir-media'));
      setUploadProgress('Eser kaydediliyor…');
      const song=checked(await supabase.from('songs').insert({choir_id:activeChoir.id,title:newSong.title.trim(),region:newSong.region,tone_tempo:newSong.toneTempo,status:newSong.status,note:newSong.note,sheets,vocal_records:vocals,instrument_records:instruments,created_by:currentUser.id}).select('id').single());
      committed=true;
      for(const [records] of groups)for(const r of records)if(r.file && r.url)URL.revokeObjectURL(r.url);
      setNewSong({title:'',region:'',toneTempo:'',status:'Bu Hafta Çalışılacaklar',note:'',sheets:[],vocalRecords:[],instrumentRecords:[]});setActiveTab('wall');setVideoLink('');
      setUploadProgress('Bildirimler gönderiliyor…');
      const types=['new_song',...(vocals.length?['vocal_record']:[]),...(instruments.length?['instrument_record']:[])];
      const results=await Promise.all(types.map(type=>notifyChoir({type,choir_id:activeChoir.id,song_id:song.id})));
      setStore(await loadStore());showToast('Eser başarıyla yayınlandı.'+(results.every(Boolean)?'':' Bildirim gönderimi tamamlanamadı.'));
    }catch(err){
      if(!committed)for(const r of uploaded){try{await supabase.storage.from(r.bucket).remove([r.path]);}catch{}}
      setFileWarnings([{title:committed?'Eser Kaydedildi':'Yükleme Başarısız!',message:committed?'Eser kaydedildi ancak liste yenilenemedi. Sayfayı yenileyiniz.':`Dosyalar yayınlanamadı. ${err.message||'Bağlantınızı kontrol edip tekrar deneyiniz.'}`}]);
    }finally{setPublishing(false);setBusy(false);setUploadProgress('');}
  };
  const handleDeleteSongRecord=(id,category,rid)=>{const target=store.songs.find(s=>s.id===id);if(!ownsActiveChoir||target?.choirId!==activeChoir.id)return;return mutate(async()=>{const song=store.songs.find(s=>s.id===id);const key=category==='vocal'?'vocalRecords':'instrumentRecords';const column=category==='vocal'?'vocal_records':'instrument_records';const rec=song[key].find(r=>r.id===rid);checked(await supabase.from('songs').update({[column]:song[key].filter(r=>r.id!==rid).map(({url,...r})=>r)}).eq('id',id).select().single());if(rec?.path)checked(await supabase.storage.from('choir-media').remove([rec.path]));},'Kayıt silindi.');};
  const handlePublishAnnouncement=e=>{e.preventDefault();if(!managesActiveChoir||!annForm.title.trim()||!annForm.body.trim())return;const expires=annForm.expires?new Date(annForm.expires+'+03:00'):null;if(expires&&(!Number.isFinite(expires.getTime())||expires.getTime()<=Date.now())){showToast('Bitiş tarihi gelecekte olmalıdır.');return;}mutate(async()=>{const ann=checked(await supabase.from('announcements').insert({choir_id:activeChoir.id,title:annForm.title.trim(),body:annForm.body.trim(),pinned:annForm.pinned,expires_at:expires?expires.toISOString():null,created_by:currentUser.id}).select('id').single());setAnnForm({title:'',body:'',pinned:false,expires:''});return await notifyChoir({type:'announcement',choir_id:activeChoir.id,announcement_id:ann.id});},'Duyuru yayınlandı.');};
  const handleDeleteAnnouncement=ann=>{if(!isConductor||activeChoir?.conductorId!==currentUser.id||ann.choirId!==activeChoir.id)return;if(!window.confirm('Bu duyuru kalıcı olarak silinsin mi?'))return;mutate(async()=>{checked(await supabase.from('announcements').delete().eq('id',ann.id).eq('choir_id',activeChoir.id).select('id').single());},'Duyuru silindi.');};
  const handleMarkAnnRead=id=>mutate(async()=>checked(await supabase.rpc('mark_announcement_read',{p_announcement_id:id})));

  const handleInstallPwa = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else {
      showToast(/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'Safari → Paylaş → Ana Ekrana Ekle.' : 'Tarayıcı menüsünden "Ana Ekrana Ekle" seçeneğiyle yükleyebilirsiniz.');
    }
  };

  // GİRİŞ EKRANI
  if (!currentUser || authMode === 'update_password') {
    return (
      <div style={STAFF_BG_STYLE} className="login-shell min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          <div className="p-6 text-center border-b border-slate-100 bg-gradient-to-b from-red-50/60 to-white">
            <button type="button" onClick={() => window.location.reload()} title="Sayfayı Yenile" aria-label="Sayfayı Yenile" className="w-32 h-32 mx-auto rounded-full shadow-lg border-4 border-white overflow-hidden mb-3 bg-white flex items-center justify-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700">
              <img
                src="/icons/icon-192.png"
                alt="REduvar Logo"
                className="w-full h-full object-cover scale-115"
              />
            </button>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900" aria-label="RE.duvar"><span className="font-extrabold">RE</span><span className="text-red-700 font-extrabold">.</span><span className="font-medium">duvar</span></h1>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5">
              <TrebleClef className="w-3.5 h-3.5 text-red-700" />
              Koro Repertuvar, Nota ve Ses Stüdyosu
            </p>
            <div className="w-9 h-px bg-red-700/60 mx-auto mt-4 mb-3" aria-hidden="true" />
            <p className="text-sm italic text-slate-600 leading-relaxed px-2">“dilimin sınırları, dünyamın sınırlarıdır.”</p>

          </div>

          {!authPortal ? (
            <div className="p-6 space-y-3">
              {authFeedback&&<div role="alert" className="p-3 rounded-xl bg-red-50 text-red-800 text-xs font-medium">{authFeedback}</div>}
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center mb-2">
                Giriş Türünü Seçin
              </p>
              <button
                onClick={() => { setAuthPortal('conductor'); setAuthMode('login'); setAuthFeedback(''); }}
                className="w-full p-4 rounded-2xl border-2 border-red-700/20 bg-red-50/40 hover:bg-red-50 hover:border-red-700 transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-11 h-11 rounded-xl bg-red-700 text-white flex items-center justify-center shadow-sm">
                    <TrebleClef className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Şef Girişi</div>
                    <div className="text-xs text-slate-500">Koro kur, repertuvar, nota ve ses kayıtlarını yönet</div>
                  </div>
                </div>
                <span className="text-red-700 font-bold group-hover:translate-x-1 transition">→</span>
              </button>

              <button
                onClick={() => { setAuthPortal('chorister'); setAuthMode('login'); setAuthFeedback(''); }}
                className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-900 transition flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Korist Girişi</div>
                    <div className="text-xs text-slate-500">Korolara katıl, notaları ve kayıtları çalış</div>
                  </div>
                </div>
                <span className="text-slate-700 font-bold group-hover:translate-x-1 transition">→</span>
              </button>

            </div>
          ) : (
            <form
              onSubmit={authMode === 'update_password' ? handleNewPasswordSubmit : handleAuthSubmit}
              className="p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={authSubmitting}
                  onClick={async () => { if(authMode==='update_password'){await supabase.auth.signOut();window.location.replace(REDIRECT_URL);return;} setAuthPortal(null); setAuthFeedback(''); }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  ← Seçime Dön
                </button>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${authPortal === 'conductor' ? 'bg-red-100 text-red-800' : 'bg-slate-200 text-slate-800'}`}>
                  {authMode === 'update_password'
                    ? 'Yeni Şifre Belirle'
                    : authMode === 'resend' ? 'E-posta Doğrulama'
                    : authPortal === 'conductor'
                    ? 'Şef Paneli'
                    : 'Korist Paneli'}
                </span>
              </div>

              {authMode === 'update_password' ? (
                <>
                  <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    {recoveryToken === 'active' ? 'Sıfırlama bağlantınız doğrulandı. Yeni şifrenizi belirleyin.' : 'Geçerli bir sıfırlama bağlantısı gerekli. Seçime dönerek yeni bağlantı isteyebilirsiniz.'}
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Yeni Şifre</label>
                    <PasswordInput
                      
                      required
                      minLength={8}
                      value={newPasswordForm.password}
                      onChange={(e) => setNewPasswordForm({ ...newPasswordForm, password: e.target.value })}
                      placeholder="En az 8 karakter"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Yeni Şifre (Tekrar)</label>
                    <PasswordInput
                      
                      required
                      minLength={8}
                      value={newPasswordForm.confirmPassword}
                      onChange={(e) => setNewPasswordForm({ ...newPasswordForm, confirmPassword: e.target.value })}
                      placeholder="Yeni şifrenizi tekrar girin"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>
                </>
              ) : (
                <>
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Ad Soyad</label>
                      <input
                        type="text"
                        required
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                        placeholder="Örn: O. Erdem"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-600 mb-1">E-posta</label>
                    <input
                      id="auth-email"
                      name="email"
                      autoComplete={authMode==='login'?'username':'email'}
                      type="email"
                      required
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="ornek@reduvar.app"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  {!['reset','resend'].includes(authMode) ? (
                    <div>
                      <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-600 mb-1">Şifre</label>
                      <PasswordInput
                        id="auth-password"
                        name="password"
                        autoComplete={authMode==='login'?'current-password':'new-password'}
                        required
                        value={authForm.password}
                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      {authMode==='resend'?'Kayıt olduğunuz e-posta adresini girin. Şifre girmenize gerek yok.':'Kayıtlı e-posta adresinize şifre sıfırlama bağlantısı gönderilir.'}
                    </p>
                  )}
                </>
              )}

              {authMode==='login'&&<label className="flex items-center gap-2.5 cursor-pointer text-sm text-slate-700">
                <input type="checkbox" checked={rememberSession} onChange={e=>setRememberSessionOption(e.target.checked)} disabled={authSubmitting} className="h-4 w-4 shrink-0 accent-red-700"/>
                <span><span className="font-semibold">Şifremi hatırla</span><span className="block text-[11px] text-slate-500">Bu cihazda oturumumu açık tut.</span></span>
              </label>}

              {authFeedback && (
                <div role="status" aria-live="polite" className="p-3 rounded-xl bg-red-50 text-red-800 text-xs font-medium">
                  {authFeedback}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting || (authMode==='update_password' && recoveryToken!=='active') || (authMode==='resend' && resendSeconds>0)}
                className="w-full py-3 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold text-sm shadow-sm transition"
              >
                {authSubmitting
                  ? 'Gönderiliyor...'
                  : authMode === 'update_password'
                  ? 'Yeni Şifreyi Kaydet'
                  : authMode === 'login'
                  ? 'Giriş Yap'
                  : authMode === 'register'
                  ? 'Hesap Oluştur'
                  : authMode === 'resend'
                  ? (resendSeconds>0 ? `Tekrar göndermek için ${resendSeconds} sn bekleyin` : 'Doğrulama E-postasını Gönder')
                  : 'Sıfırlama Bağlantısı Gönder'}
              </button>

              {['login','register'].includes(authMode)&&<button type="button" disabled={authSubmitting} onClick={()=>{setAuthMode('resend');setAuthFeedback('');setAuthForm(form=>({...form,password:''}));}} className="block w-full text-center text-xs font-semibold text-red-800 hover:underline py-2 disabled:opacity-50">Doğrulama e-postasını tekrar gönder</button>}
              {authMode==='resend'&&<button type="button" disabled={authSubmitting} onClick={()=>{setAuthMode('login');setAuthFeedback('');}} className="block w-full text-center text-xs text-slate-600 font-semibold hover:text-red-800 py-2">Giriş Yapmaya Dön</button>}
              {!['update_password','resend'].includes(authMode) && <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                {authMode !== 'register' ? (
                  <button type="button" disabled={authSubmitting} onClick={() => { setAuthMode('register'); setAuthFeedback(''); }} className="hover:text-red-700 font-semibold">
                    Yeni Hesap Oluştur
                  </button>
                ) : (
                  <button type="button" disabled={authSubmitting} onClick={() => { setAuthMode('login'); setAuthFeedback(''); }} className="hover:text-red-700 font-semibold">
                    Zaten Hesabım Var
                  </button>
                )}
                {authMode !== 'reset' ? (
                  <button type="button" disabled={authSubmitting} onClick={() => { setAuthMode('reset'); setAuthFeedback(''); }} className="hover:text-slate-800">
                    Şifremi Unuttum
                  </button>
                ) : (
                  <button type="button" disabled={authSubmitting} onClick={() => { setAuthMode('login'); setAuthFeedback(''); }} className="hover:text-slate-800 font-semibold">
                    Giriş Yapmaya Dön
                  </button>
                )}
              </div>}
            </form>
          )}
        </div>
        <nav aria-label="Yasal bilgilendirmeler" className="w-full max-w-md mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 pt-3 text-xs text-slate-500">
          <a className="py-2 hover:text-slate-800 hover:underline" href="/gizlilik.html" target="_blank" rel="noopener noreferrer">Gizlilik</a>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <a className="py-2 hover:text-slate-800 hover:underline" href="/kvkk.html" target="_blank" rel="noopener noreferrer">KVKK</a>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <a className="py-2 hover:text-slate-800 hover:underline" href="/kosullar.html" target="_blank" rel="noopener noreferrer">Kullanım Koşulları</a>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <a className="py-2 hover:text-slate-800 hover:underline" href="mailto:burakyol61@gmail.com">Destek</a>
        </nav>
        <DeveloperSignature />
      </div>
    );
  }


  const navItems = isConductor
    ? [
        { id: 'wall', label: 'Duvar', icon: Home },
        { id: 'members', label: 'Korolar', icon: Users, badge: accessibleChoirs.reduce((n,c)=>n+c.pendingRequests.length,0)+transfers.rows.filter(r=>r.status==='pending'&&r.to_user_id===currentUser.id).length },
        { id: 'archive', label: 'Eser Arşivi', icon: Folder },
        { id: 'apps', label: 'Uygulamalar', icon: CheckCircle2 }
      ]
    : [
        { id: 'wall', label: 'Duvar', icon: Home },
        { id: 'choirs', label: 'Korolarım', icon: Users, badge:accessibleChoirs.filter(c=>isChoirAssistant(c,currentUser)).reduce((n,c)=>n+c.pendingRequests.length,0) },
        ...(hasAssistantChoirs?[{id:'archive',label:'Eser Arşivi',icon:Folder}]:[]),
        { id: 'apps', label: 'Uygulamalar', icon: CheckCircle2 }
      ];

  return (
    <div style={STAFF_BG_STYLE} className="app-shell min-h-screen pb-24">
      {/* ÜST BAŞLIK ÇUBUĞU */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-2 sm:px-4 py-1 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-2">
          <div className="relative isolate flex flex-row items-center justify-center sm:justify-start gap-3 sm:gap-2.5 shrink-0 w-full sm:w-auto">
            <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none -z-10 sm:hidden" viewBox="0 0 360 78" preserveAspectRatio="none" fill="none">
              <g stroke="#9f1239" strokeWidth="0.8" opacity="0.10">{[0,1,2,3,4].map(i=><path key={i} d={`M0 ${22+i*6} Q75 ${4+i*6} 180 ${29+i*6} T360 ${22+i*6}`}/>)}</g>
              <g fill="#9f1239" opacity="0.12"><text x="8" y="70" fontSize="53" fontFamily="serif">𝄞</text><text x="113" y="30" fontSize="23">♪</text><text x="285" y="45" fontSize="29">♫</text><text x="338" y="67" fontSize="20">♪</text></g>
            </svg>
            <button type="button" onClick={() => window.location.reload()} title="Sayfayı Yenile" aria-label="Sayfayı Yenile" className="w-[74px] h-[74px] sm:w-14 sm:h-14 rounded-full border-2 border-slate-200 overflow-hidden shadow-xs bg-white shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700">
              <img
                src="/icons/icon-192.png"
                alt="REduvar"
                className="w-full h-full object-cover scale-115"
              />
            </button>
            <div className="flex-none min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <span className="text-[28px] min-[390px]:text-[30px] leading-tight sm:text-xl tracking-tight text-slate-900 whitespace-nowrap" aria-label="RE.duvar"><span className="font-extrabold">RE</span><span className="text-red-700 font-extrabold">.</span><span className="font-medium">duvar</span></span>
              </div>
              <div className="text-[12px] sm:text-[11px] text-slate-500 flex items-center justify-center sm:justify-start gap-1 whitespace-nowrap">
                {isOnline ? <Wifi className="w-3 h-3 text-emerald-600" /> : <WifiOff className="w-3 h-3 text-amber-600" />}
                <span>{isOnline ? 'Çevrimiçi Stüdyo' : 'Çevrimdışı'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-0.5 sm:gap-2 min-w-0 w-full max-w-full sm:w-auto sm:flex-1 rounded-2xl border border-slate-200 bg-white shadow-sm px-2 py-1 sm:border-0 sm:shadow-none sm:bg-transparent sm:p-0">
            <button type="button" onClick={handleInstallPwa} title="Uygulamayı Yükle" aria-label="Uygulamayı Yükle" className="p-1 min-[360px]:p-1.5 sm:p-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0"><Download className="w-5 h-5 min-[360px]:w-[22px] min-[360px]:h-[22px] sm:w-5 sm:h-5" /></button>
            {currentUser.isAdmin && <button type="button" onClick={() => setShowAdminPanel(true)} title="Yönetim Paneli" aria-label="Yönetim Paneli" className="p-1 min-[360px]:p-1.5 sm:p-2 rounded-xl text-red-700 hover:bg-red-50 shrink-0"><ShieldCheck className="w-5 h-5 min-[360px]:w-[22px] min-[360px]:h-[22px] sm:w-5 sm:h-5" /></button>}
            <button type="button" title="Hesabım" aria-label="Hesabım" className="order-first sm:order-none flex flex-1 sm:flex-initial items-center gap-1.5 sm:gap-2 min-w-0 border-r border-slate-200 pr-1.5 sm:pr-0 mr-0.5 sm:mr-0 sm:border-0" onClick={()=>setActiveTab('account')}>
              <span className="sm:hidden shrink-0"><Avatar id={currentUser.id} name={currentUser.name} size={54} version={avatarVersion}/></span><span className="hidden sm:inline-flex shrink-0"><Avatar id={currentUser.id} name={currentUser.name} size={48} version={avatarVersion}/></span>
              <span data-revision="sef-yardimcisi-v1" className="flex flex-col items-start gap-0.5 text-left min-w-0 max-w-full leading-tight">
                {headerIdentity(currentUser).map(item=><span key={item.kind} className={'block w-full truncate max-w-[160px] '+(item.kind==='email'?'text-[11px] sm:text-xs font-semibold text-slate-700':item.kind==='name'?'text-xs sm:text-sm font-normal text-slate-600':'text-[11px] sm:text-xs font-normal text-slate-500')} title={item.label}>{item.label}</span>)}
                {assistsActiveChoir&&<span className="text-[9px] sm:text-[10px] text-red-900 font-bold truncate max-w-full">ŞEF YARDIMCISI</span>}
              </span>
            </button>
            <button type="button" onClick={()=>{if(!isConductor){const next=accessibleChoirs.find(c=>store.announcements.some(a=>a.choirId===c.id&&(!a.expires_at||Date.parse(a.expires_at)>Date.now())&&!a.readBy?.includes(currentUser.id)));if(next)setSelectedChoirId(next.id);}setActiveTab('announcements');}} title="Duyurular" aria-label={unreadCount ? `Duyurular, ${unreadCount} okunmamış` : 'Duyurular'} aria-pressed={activeTab==='announcements'} className={`relative p-1 min-[360px]:p-1.5 sm:p-2 rounded-xl shrink-0 ${activeTab==='announcements'?'bg-red-50 text-[#a43b43]':'text-slate-600 hover:bg-slate-100'}`}><Bell className="w-5 h-5 min-[360px]:w-[22px] min-[360px]:h-[22px] sm:w-5 sm:h-5"/>{!isConductor&&unreadCount>0&&<span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#a43b43] text-white text-[10px] font-bold flex items-center justify-center">{unreadCount>99?'99+':unreadCount}</span>}</button>
            <button type="button" onClick={()=>setActiveTab('settings')} title="Ayarlar" aria-label="Ayarlar" aria-pressed={activeTab==='settings'} className={`p-1 min-[360px]:p-1.5 sm:p-2 rounded-xl shrink-0 ${activeTab==='settings'?'bg-red-50 text-red-700':'text-slate-600 hover:bg-slate-100'}`}><Settings className="w-5 h-5 min-[360px]:w-[22px] min-[360px]:h-[22px] sm:w-5 sm:h-5" /></button>
            <button type="button" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) showToast(error.message); else setCurrentUser(null); }} title="Çıkış Yap" aria-label="Çıkış Yap" className="p-1 min-[360px]:p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition shrink-0"><LogOut className="w-5 h-5 min-[360px]:w-[22px] min-[360px]:h-[22px] sm:w-5 sm:h-5" /></button>
          </div>
        </div>

      <nav key="static-navigation-v3" translate="no" className="bg-white/95 border-t border-slate-200">
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@800;900&display=swap');
`}</style>
        <div className={`max-w-3xl mx-auto py-1 sm:py-2 px-2 grid ${navItems.length===4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {navItems.map((item) => {
            const paths = {wall:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',members:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-4',archive:'M3 6h7l2 3h9v11H3z',announcements:'M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9 M10 21h4',apps:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M8 12l3 3 5-6'};
            paths.choirs=paths.members;
            const active = activeTab === item.id || (item.id==='choirs'&&activeTab==='members');
            return (
              <button
                key={item.id}
                type="button" aria-current={active ? "page" : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-1 min-w-0 h-12 sm:h-14 flex-col items-center justify-center pt-0.5 sm:pt-1 pb-1 sm:pb-2 rounded-none transition border-r border-slate-200 last:border-r-0 sm:border-r-0 ${
                  active ? 'text-[#a43b43]' : 'text-[#526174] hover:text-[#435267]'
                }`}
              >
                <div className="relative flex items-center justify-center h-5 w-6 shrink-0">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 block shrink-0"><path d={paths[item.id]}/></svg>
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#a43b43] text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span style={{fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif", fontStyle: "normal", fontWeight: 900}} className="mt-0.5 sm:mt-1 text-[13px] min-[390px]:text-[14px] sm:text-[15px] leading-tight text-center whitespace-nowrap"><span className="sm:hidden">{(({add:"Ekle",archive:"Arşiv",apps:"Araçlar",choirs:"Korolar"})[item.id] || item.label).toLocaleUpperCase('tr-TR')}</span><span className="hidden sm:inline">{item.label.toLocaleUpperCase('tr-TR')}</span></span>
                <span aria-hidden="true" className={`absolute bottom-0 inset-x-1 h-[3px] rounded-full ${active ? "bg-[#a43b43]" : "bg-transparent"}`} />
              </button>
            );
          })}
        </div>
      </nav>
      </header>

      {/* YENİ SÜRÜM GÜNCELLEME UYARISI */}
      {waitingWorker && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-red-700 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-3">
          <span>Uygulamanın yeni sürümü hazır!</span>
          <button
            type="button"
            onClick={handleApplySwUpdate}
            className="px-2.5 py-1 rounded-full bg-white text-red-700 font-extrabold hover:bg-red-50 transition"
          >
            Güncelle
          </button>
        </div>
      )}

      {/* BİLDİRİM TOAST */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <TrebleClef className="w-3.5 h-3.5 text-red-400" />
          <span>{toast}</span>
        </div>
      )}

      {fileWarnings.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 flex items-center justify-center p-4">
          <section role="alertdialog" aria-modal="true" aria-labelledby="file-warning-title" className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-6 space-y-4 max-h-[85dvh] overflow-y-auto">
            <div className="mx-auto w-14 h-14 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-3xl font-bold">!</div>
            <h2 id="file-warning-title" className="text-center font-extrabold text-xl text-red-700">{fileWarnings.length===1?fileWarnings[0].title:'Dosya Yükleme Uyarıları'}</h2>
            {fileWarnings.map((w,i)=><div key={i} className="bg-slate-50 rounded-xl p-3 space-y-2 text-sm break-words">
              {fileWarnings.length>1&&<p className="font-bold text-red-700">{w.title}</p>}
              {w.name&&<p className="font-semibold">{w.name}</p>}
              {typeof w.size==='number'&&<><p>Dosya boyutu: <strong>{formatSize(w.size)}</strong></p><p>Maksimum dosya boyutu: <strong>50 MB</strong></p></>}
              <p className="text-slate-600">{w.message}</p>
            </div>)}
            <button autoFocus type="button" onClick={()=>setFileWarnings([])} className="w-full py-3 rounded-xl bg-red-700 text-white font-bold">TAMAM</button>
          </section>
        </div>
      )}
      {/* ANA İÇERİK ALANI */}
      <main className="max-w-2xl mx-auto p-4 space-y-4">
        {activeTab !== 'wall' && activeTab !== 'account' && accessibleChoirs.length > 0 && (
          <div className="relative flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm focus-within:ring-2 focus-within:ring-red-700">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700"><Users className="w-5 h-5" /></div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-slate-500">Seçili koro</div>
              <div className="text-sm font-bold text-red-800 break-words">{activeChoir?.name || 'Koro seçin'}</div>
              {!isConductor && activeChoir && <div className="mt-1 text-xs text-slate-600 break-words">Şef: {activeChoir.conductorName}</div>}{assistsActiveChoir&&<div className="mt-1"><AssistantBadge/></div>}
            </div>
            <ChevronDown className="w-5 h-5 shrink-0 text-slate-500" />
            <select aria-label="Seçili koro" value={selectedChoirId} onChange={e=>setSelectedChoirId(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" style={{fontSize:16}}>
              {accessibleChoirs.map(c=><option key={c.id} value={c.id}>{c.name}{!isConductor ? ` (Şef: ${c.conductorName})` : ''}</option>)}
            </select>
          </div>
        )}

        {/* 1. DUVAR / REPERTUVAR */}
        {activeTab === 'wall' && (
          <>
            {!activeChoir ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-xs space-y-3">
                <TrebleClef className="w-10 h-10 text-red-700 mx-auto" />
                <h2 className="font-bold text-slate-900">Henüz Aktif Bir Koronuz Yok</h2>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  {isConductor
                    ? 'Korolar bölümünden ilk koronuzu oluşturarak eser ve kayıt eklemeye başlayabilirsiniz.'
                    : 'Korolarım sekmesinden şeflerin korolarını listeleyip katılım talebi gönderebilirsiniz.'}
                </p>
                <button
                  onClick={() => setActiveTab(isConductor ? 'members' : 'choirs')}
                  className="px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-bold"
                >
                  {isConductor ? 'Koro Oluştur' : 'Korolara Göz At'}
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                {accessibleChoirs.map(c => {
                  const expanded = choirOpen && activeChoir?.id === c.id;
                  return <section key={c.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <button type="button" aria-expanded={expanded} onClick={()=>{setSelectedChoirId(c.id);setChoirOpen(!expanded);setSortChoir(null);setOpenSong(null);setSearchQuery('');setStatusFilter('Tümü');}} className="w-full flex items-center gap-3 p-4 text-left">
                      <span className="w-11 h-11 rounded-xl bg-red-700 text-white shrink-0 flex items-center justify-center">{expanded ? <FolderOpen className="w-5 h-5"/> : <Folder className="w-5 h-5"/>}</span>
                      <span className="flex-1 min-w-0"><span className="block font-bold text-red-800 break-words">{c.name}</span>{isChoirAssistant(c,currentUser)&&<span className="block mt-1"><AssistantBadge/></span>}<span className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-slate-500"><Music className="w-3 h-3"/>{store.songs.filter(s=>s.choirId===c.id&&!s.archived_at).length} eser <span>·</span><Users className="w-3 h-3"/>{c.approvedCount ?? '—'} korist</span></span>
                      <ChevronDown className={`w-4 h-4 text-red-700 ${expanded?'rotate-180':'-rotate-90'}`}/>
                    </button>
                    {expanded && <div className="re-folder-enter mx-2 sm:mx-4 mb-3 divide-y divide-slate-100">

                {/* Eser Kartları */}
                {choirSongs.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-xs text-slate-500">
                    Bu filtreye uygun eser bulunamadı.
                  </div>
                ) : (
                  choirSongs.map((song,index) => {
                    const filteredVocals = song.vocalRecords;
                    const canEdit=canManageChoir(c,currentUser);const canDelete=isChoirOwner(c,currentUser);
                    const uploadControl=(category,accept)=>canEdit&&<label className="text-xs font-bold text-red-700 cursor-pointer ml-2">+ Ekle<input type="file" className="sr-only" disabled={busy} accept={accept} onChange={e=>appendSongFile(song,category,e)}/></label>;
                    return (
                      <article key={song.id} data-song-order={song.id} className={dragTarget===song.id&&dragging!==song.id?'bg-red-50 ring-2 ring-inset ring-red-300':dragging===song.id?'opacity-50':''}>
                        <div className="flex items-center gap-1">
                        {canEdit&&sortChoir===c.id&&<button type="button" disabled={busy||!!searchQuery||statusFilter!=='Tümü'} aria-label={`${song.title}: sürükle veya ok tuşlarıyla sırala`} title="Sürükleyerek sırala" className="shrink-0 p-2 text-slate-500 cursor-grab disabled:opacity-30" style={{touchAction:'none',userSelect:'none',WebkitUserSelect:'none',WebkitTouchCallout:'none'}} onPointerDown={e=>{if((e.pointerType==='mouse'&&e.button!==0)||dragSong.current)return;e.preventDefault();dragSong.current={id:song.id,pointer:e.pointerId,target:null};try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}setDragging(song.id);}} onPointerMove={moveSongDrag} onPointerUp={e=>finishSongDrag(e)} onPointerCancel={e=>finishSongDrag(e,true)} onLostPointerCapture={e=>finishSongDrag(e,true)} onKeyDown={e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const target=orderedSongs[index+(e.key==='ArrowUp'?-1:1)];if(target)saveSongOrder(song.id,target.id);}}}><span aria-hidden="true" className="text-xl leading-none">⠿</span></button>}
                        <button type="button" aria-expanded={openSong===song.id} onClick={e=>{const opening=openSong!==song.id;const button=e.currentTarget;setOpenSong(opening?song.id:null);if(opening)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!button.isConnected||button.getAttribute('aria-expanded')!=='true')return;const header=document.querySelector('header');const offset=(header?.getBoundingClientRect().bottom||0)+12;window.scrollBy({top:button.getBoundingClientRect().top-offset,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));}} className="flex-1 min-w-0 text-left py-3 flex items-center gap-2">
                          <span className="w-7 h-7 shrink-0 rounded-md bg-slate-100 text-slate-500 text-xs flex items-center justify-center tabular-nums">{String(index+1).padStart(2,'0')}</span>
                          <span className="flex-1 min-w-0 font-medium text-sm text-slate-800 break-words">{song.title}</span>
                          <ChevronDown className={`w-4 h-4 text-red-700 ${openSong===song.id?'rotate-180':'-rotate-90'}`}/>
                        </button>
                        {canEdit&&sortChoir===c.id&&<div className="flex shrink-0 gap-1"><button type="button" className="p-2 text-slate-600 disabled:opacity-30" aria-label="Eseri yukarı taşı" disabled={busy||!!searchQuery||statusFilter!=='Tümü'||index===0} onClick={()=>saveSongOrder(song.id,orderedSongs[index-1]?.id)}>↑</button><button type="button" className="p-2 text-slate-600 disabled:opacity-30" aria-label="Eseri aşağı taşı" disabled={busy||!!searchQuery||statusFilter!=='Tümü'||index===orderedSongs.length-1} onClick={()=>saveSongOrder(song.id,orderedSongs[index+1]?.id)}>↓</button></div>}
                        </div>
                        {openSong===song.id && <div className="re-folder-enter ml-3 border-l border-slate-200 bg-slate-50/40">

                        <div className="p-4 border-b border-slate-100">
                          <div className="flex justify-between text-xs font-bold mb-2"><span>NOTA ({song.sheets.length})</span>{uploadControl('sheet','.pdf,.jpg,.jpeg,.png,.webp,.gif')}</div>
                          {!song.sheets.length&&<p className="text-xs text-slate-400">Henüz nota eklenmedi.</p>}
                            {!!song.sheets.length && <SheetBook sheets={song.sheets} canEdit={canEdit} canDelete={canDelete} onDownload={downloadSheet} onDelete={sh=>handleDeleteSheet(song,sh)} onReorder={ordered=>handleReorderSheets(song,ordered)} />}

                          </div>

                        <div className="p-4 border-b border-slate-100">
                          <div className="flex justify-between text-xs font-bold mb-2"><span>ŞEFİN NOTLARI</span>{canEdit&&<button onClick={()=>editSongField(song,'note',song.note)}>+ Düzenle</button>}</div>
                          <p className="text-xs text-slate-600 whitespace-pre-wrap">{song.note||'Henüz not eklenmedi.'}</p>
                        </div>

                        {/* İki Bağımsız Kategori: SES KAYDI ve SAZ KAYDI */}
                        <div className="p-4 space-y-4">
                          {/* SES KAYDI */}
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-extrabold text-red-700 flex items-center gap-1.5">
                                <Mic className="w-3.5 h-3.5" /> SES KAYDI ({filteredVocals.length})
                              </span>{uploadControl('vocal','audio/*,.mp3,.wav,.m4a,.aac')}
                              {canEdit&&<VoiceRecorder busy={busy} save={file=>saveVoice(song,file)}/>} 

                            </div>
                            <div className="space-y-2">
                              {filteredVocals.length === 0 ? (
                                <p className="text-[11px] text-slate-400 italic">Bu bölüm için ses kaydı henüz eklenmedi.</p>
                              ) : (
                                filteredVocals.map((rec) => (
                                  <div key={rec.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">

                                        <span className="text-xs font-bold text-slate-800 truncate">{rec.title}</span>
                                      </div>
                                      {rec.url ? (
                                        <StableAudioPlayer key={rec.path||rec.id} rec={rec}/>
                                      ) : (
                                        <div className="text-[11px] text-slate-400 mt-0.5">{rec.duration} • Örnek Stüdyo Kaydı</div>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      {rec.url && (
                                        <a
                                          href={rec.url}
                                          download={`${rec.title}.mp3`}
                                          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
                                          title="İndir"
                                        >
                                          <Download className="w-4 h-4" />
                                        </a>
                                      )}
                                      {canDelete && (
                                        <button
                                          onClick={() => handleDeleteSongRecord(song.id, 'vocal', rec.id)}
                                          className="p-1.5 rounded-lg hover:bg-red-100 text-red-700"
                                          title="Sil"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>

                          {/* SAZ KAYDI */}
                          <div className="pt-3 border-t border-slate-100">
                            <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mb-2">
                              <Guitar className="w-3.5 h-3.5 text-red-700" /> SAZ KAYDI ({song.instrumentRecords.filter(r=>r.mediaType!=='external').length}) {uploadControl('instrument','audio/*,video/*,.mp3,.wav,.m4a,.aac,.mp4')}
                            </span>
                            <div className="space-y-2">
                              {song.instrumentRecords.filter(r=>r.mediaType!=='external').length === 0 ? (
                                <p className="text-[11px] text-slate-400 italic">Saz eşlik kaydı henüz eklenmedi.</p>
                              ) : (
                                song.instrumentRecords.filter(r=>r.mediaType!=='external').map((rec) => {
                                  const isVid = rec.mediaType === 'video';
                                  const link = rec.mediaType === 'external' ? parseVideoLink(rec.externalUrl || '') : null;
                                  return (
                                    <div key={rec.id} className={`p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex gap-2 ${isVid ? "flex-col" : "items-start justify-between"}`}>
                                      <div className="min-w-0 flex-1">
                                        {!isVid && <div className="flex items-center gap-1.5"><span className="text-xs font-bold text-slate-800 truncate">{rec.title}</span></div>}
                                        {link ? (
                                          <div className="mt-2 space-y-2">
                                            {link.provider==='youtube' && <iframe title={rec.title} src={`https://www.youtube-nocookie.com/embed/${link.videoId}`} className="w-full aspect-video rounded-lg" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
                                            <a href={link.externalUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-bold text-red-700 underline">{link.provider==='youtube'?"YouTube'da Aç":"Instagram'da Aç"}</a>
                                          </div>
                                        ) : rec.url ? (
                                          isVid ? (
                                            <video
                                              controls
                                              playsInline
                                              preload="metadata"
                                              src={rec.url}
                                              className="block w-full max-h-96 rounded-lg bg-black"
                                            />
                                          ) : (
                                            <SazPlayer rec={rec}/>
                                          )
                                        ) : (
                                          <div className="text-[11px] text-slate-400 mt-0.5">{rec.duration} • Enstrüman Eşlik</div>
                                        )}
                                      </div>
                                      <div className={`flex items-center gap-1 ${isVid ? "justify-end" : ""}`}>
                                        {rec.url && (
                                          <a
                                            href={rec.url}
                                            download={`${rec.title}.${rec.ext || (isVid ? 'mp4' : 'mp3')}`}
                                            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
                                            title="İndir"
                                          >
                                            <Download className="w-4 h-4" />
                                          </a>
                                        )}
                                        {canDelete && (
                                          <button
                                            onClick={() => handleDeleteSongRecord(song.id, 'instrument', rec.id)}
                                            className="p-1.5 rounded-lg hover:bg-red-100 text-red-700"
                                            title="Sil"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        <div className="border-t pt-3 space-y-2"><div className="flex justify-between text-xs font-bold"><span>VİDEO BAĞLANTILARI</span>{canEdit&&<button onClick={()=>addExistingVideo(song)}>+ Ekle</button>}</div>
                        {!song.instrumentRecords.some(r=>r.mediaType==='external')&&<p className="text-xs text-slate-400">Henüz bağlantı eklenmedi.</p>}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{song.instrumentRecords.filter(r=>r.mediaType==='external').map(r=><VideoPreview key={`${r.id}-${r.externalUrl}`} record={r} onDelete={canDelete?()=>handleDeleteSongRecord(song.id,'instrument',r.id):undefined}/>)}</div></div>
                        <ReportContent choirId={c.id} targetId={song.id} targetType="song"/>
                        {canEdit&&<div className="flex justify-end gap-4 border-t pt-3 text-xs font-bold"><button onClick={()=>editSongField(song,'title',song.title)}>Düzenle</button><button disabled={busy} onClick={()=>archiveSong(song)}>Arşivle</button>{canDelete&&<button className="text-red-700" onClick={()=>deleteExistingSong(song)}>Eseri sil</button>}</div>}
                        </div>
                        </div>}
                      </article>
                    );
                  })
                )}
                    {canManageChoir(c,currentUser)&&<div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2"><button className="flex items-center gap-1 text-red-700 p-2 text-sm" style={{fontFamily:'Georgia, serif',fontStyle:'italic'}} onClick={()=>{setSelectedChoirId(c.id);setActiveTab('add');}}><Plus className="w-4 h-4"/>Yeni Eser Ekle</button><button type="button" aria-pressed={sortChoir===c.id} disabled={busy||!!dragging} className={`px-3 py-2 rounded-lg text-xs ${sortChoir===c.id?'bg-red-50 text-red-800':'text-slate-600'}`} onClick={()=>{setSortChoir(sortChoir===c.id?null:c.id);setOpenSong(null);}}>↕ {sortChoir===c.id?'Bitir':'Sırala'}</button></div>}
                    </div>}
                  </section>;
                })}
                </div>
              </>
            )}
          </>
        )}

        {/* 2. YENİ ESER EKLE (ŞEF) */}
        {activeTab==='archive' && hasManagementAccess && <section className="bg-white rounded-2xl border p-4 space-y-3"><h2 className="font-bold text-red-800">Eser Arşivi</h2><input className="w-full border rounded-xl p-3 text-sm" placeholder="Eser veya yöre ara…" value={archiveSearch} onChange={e=>setArchiveSearch(e.target.value)}/>{store.songs.filter(s=>s.archived_at&&accessibleChoirs.some(c=>c.id===s.choirId&&canManageChoir(c,currentUser))&&`${s.title} ${s.region}`.toLocaleLowerCase('tr').includes(archiveSearch.toLocaleLowerCase('tr'))).map(song=><article key={song.id} className="border rounded-xl p-3 space-y-2"><h3 className="font-bold">{song.title}</h3><p className="text-xs text-slate-500">{accessibleChoirs.find(c=>c.id===song.choirId)?.name} · {song.region}</p><p className="text-xs">{song.sheets.length} nota · {song.vocalRecords.length} ses · {song.instrumentRecords.length} saz/video</p><div className="flex flex-wrap gap-2"><button disabled={busy} className={toolButton} onClick={()=>archiveSong(song,true)}>Arşivden Getir</button>{isChoirOwner(accessibleChoirs.find(c=>c.id===song.choirId),currentUser)&&<button disabled={busy} className={toolButton} onClick={()=>deleteExistingSong(song)}>Arşivden Sil</button>}</div>{isChoirOwner(accessibleChoirs.find(c=>c.id===song.choirId),currentUser)&&<><select className="w-full border rounded p-2 text-sm" value={archiveTargets[song.id]||''} onChange={e=>setArchiveTargets(v=>({...v,[song.id]:e.target.value}))}><option value="">Başka koro seç</option>{accessibleChoirs.filter(c=>c.conductorId===currentUser.id&&c.id!==song.choirId).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button className={toolButton} disabled={busy||!archiveTargets[song.id]} onClick={()=>copyArchivedSong(song,archiveTargets[song.id])}>Koroya Aktar</button></>}</article>)}{!store.songs.some(s=>s.archived_at&&accessibleChoirs.some(c=>c.id===s.choirId&&canManageChoir(c,currentUser)))&&<p className="text-sm text-slate-500">Henüz arşivlenmiş eser yok.</p>}</section>}
        {activeTab === 'apps' && (activeChoir ? <Attendance key={currentUser.id+activeChoir.id} choir={activeChoir} user={currentUser} users={store.users}/> : <p>Önce bir koroya katılın.</p>)}
        {activeTab === 'add' && managesActiveChoir && (
          <form onSubmit={handlePublishSong} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
            <fieldset disabled={publishing} className="space-y-4 min-w-0">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <TrebleClef className="w-5 h-5 text-red-700" />
              <h2 className="font-extrabold text-base text-slate-900">Yeni Eser & Kayıt Ekle</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Eser Adı *</label>
                <input
                  required
                  value={newSong.title}
                  onChange={(e) => setNewSong({ ...newSong, title: e.target.value })}
                  placeholder="Örn: Sivas Halayı"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  disabled={!newSong.title.trim()}
                  onClick={() => window.open('https://www.google.com/search?q=' + encodeURIComponent('site:repertukul.com ' + newSong.title.trim() + ' nota'), '_blank', 'noopener,noreferrer')}
                  className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Search className="w-4 h-4" /> Repertükül'de Bul
                </button>
                <p className="mt-1 text-xs text-slate-500">Arama yeni sekmede açılır. Kullanım izniniz olan notayı indirip aşağıdan yükleyebilirsiniz.</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Yöre</label>
                <input
                  value={newSong.region}
                  onChange={(e) => setNewSong({ ...newSong, region: e.target.value })}
                  placeholder="Örn: Sivas"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Ton / Tempo</label>
                <input
                  value={newSong.toneTempo}
                  onChange={(e) => setNewSong({ ...newSong, toneTempo: e.target.value })}
                  placeholder="La Minör • 104 BPM"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Durum</label>
                <select
                  value={newSong.status}
                  onChange={(e) => setNewSong({ ...newSong, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Bu Hafta Çalışılacaklar</option>
                  <option>Konser Repertuvarı</option>
                  <option>Arşiv</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Şef Notu</label>
              <textarea
                rows={2}
                value={newSong.note}
                onChange={(e) => setNewSong({ ...newSong, note: e.target.value })}
                placeholder="Ölçü, nüans ve tempo uyarıları..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <p className="text-xs text-slate-500">Her dosya için en fazla 50 MB yükleyebilirsiniz.</p>
            {/* Nota Görselleri */}
            <div className="p-3.5 rounded-2xl bg-red-50/50 border border-red-100 space-y-2">
              <div className="text-xs font-extrabold text-red-800">NOTA DOSYALARI ({newSong.sheets.length} Dosya)</div>
              <label className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-red-200 text-red-700 text-xs font-bold cursor-pointer hover:bg-red-50">
                <Upload className="w-4 h-4" />
                <span>Nota Görseli / PDF Seç</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,application/pdf" multiple onChange={handleSheetUpload} className="hidden" />
              </label>
              {newSong.sheets.map(sh=><div key={sh.id} className="flex items-center gap-2 text-xs"><span className="flex-1 break-all">{isPdfSheet(sh)?'PDF · ':''}{sh.name}</span><a href={sh.url} target="_blank" rel="noopener noreferrer">Aç</a><button type="button" title="Dosyayı kaldır" onClick={()=>{URL.revokeObjectURL(sh.url);setNewSong(p=>({...p,sheets:p.sheets.filter(r=>r.id!==sh.id)}));}}><Trash2 className="w-4 h-4 text-red-700" /></button></div>)}
            </div>

            {/* Bağımsız SES KAYDI ve SAZ KAYDI Yükleme */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-red-700 flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5" /> SES KAYDI ({newSong.vocalRecords.length})
                </div>

                <label className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-red-700 text-white text-xs font-bold cursor-pointer">
                  <FileAudio className="w-3.5 h-3.5" />
                  <span>Ses Kaydı Yükle</span>
                  <input type="file" accept="audio/*,.aac" onChange={(e) => handleAudioUpload(e, 'vocal')} className="hidden" />
                </label>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-slate-800 flex items-center gap-1">
                  <Guitar className="w-3.5 h-3.5 text-red-700" /> SAZ KAYDI ({newSong.instrumentRecords.length})
                </div>
                <p className="text-[11px] text-slate-500">Bağlama, ritim ses veya video eşlik kaydı</p>
                <label className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                  <Video className="w-3.5 h-3.5" />
                  <span>Ses / Video Kaydı Yükle</span>
                  <input type="file" accept="audio/*,video/*,.aac" onChange={(e) => handleAudioUpload(e, 'instrument')} className="hidden" />
                </label>
                <div className="border-t border-slate-200 pt-2 space-y-2">
                  <label className="text-xs font-bold text-slate-700" htmlFor="external-video">YouTube / Instagram Link Ekle</label>
                  <input id="external-video" type="text" inputMode="url" value={videoLink} onChange={e=>setVideoLink(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addVideoLink();}}} placeholder="https://..." className="w-full rounded-lg border border-slate-200 p-2 text-xs" />
                  <button type="button" onClick={addVideoLink} disabled={!videoLink.trim() || busy || publishing} className="w-full rounded-lg bg-red-700 text-white p-2 text-xs font-bold disabled:opacity-50">+ Bağlantı Ekle</button>
                  <p className="text-[11px] text-slate-500">Bağlantılarda 50 MB sınırı yoktur. Videonun erişim izinleri geçerlidir.</p>
                  {newSong.instrumentRecords.filter(r=>r.mediaType==='external').map(r=><div key={r.id} className="flex items-center gap-2 text-xs"><a href={r.externalUrl} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-red-700 underline">{r.title}</a><button type="button" aria-label="Bağlantıyı kaldır" onClick={()=>setNewSong(p=>({...p,instrumentRecords:p.instrumentRecords.filter(x=>x.id!==r.id)}))}><Trash2 className="w-4 h-4 text-red-700" /></button></div>)}
                </div>
              </div>
            </div>

            {publishing && <p role="status" className="text-sm text-center text-red-700 font-semibold break-all">{uploadProgress}</p>}
            <button
              type="submit"
              disabled={busy || publishing}
              className="disabled:opacity-60 w-full py-3 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm shadow-sm transition"
            >
              {publishing ? 'YÜKLENİYOR…' : 'ESERİ YAYINLA'}
            </button>
            </fieldset>
          </form>
        )}

        {activeTab === 'members' && (isConductor||assistsActiveChoir) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2"><h2 className="font-bold text-lg text-red-800">{isConductor?'Korolarım':'Koro yönetimi'}</h2>{isConductor&&<button type="button" onClick={()=>setShowCreateChoir(v=>!v)} aria-expanded={showCreateChoir} className="rounded-xl bg-red-700 text-white px-3 py-2 text-sm font-bold">{showCreateChoir?'Vazgeç':'+ Yeni Koro Kur'}</button>}{!isConductor&&<button className={toolButton} onClick={()=>setActiveTab('choirs')}>Korolarıma dön</button>}</div>
            {isConductor&&showCreateChoir && <div className="bg-white border border-slate-200 rounded-2xl p-4 re-folder-enter"><form onSubmit={handleCreateChoir} className="space-y-2">
                  <input
                    required
                    value={newChoirName}
                    onChange={(e) => setNewChoirName(e.target.value)}
                    placeholder="Yeni koro adı..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    value={newChoirDesc}
                    onChange={(e) => setNewChoirDesc(e.target.value)}
                    placeholder="Kısa açıklama..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button type="submit" disabled={busy} className="w-full py-2 rounded-xl bg-red-700 text-white text-xs font-bold">
                    Yeni Koro Kur
                  </button>
                </form></div>}
            {isConductor&&<ChoirTransferInbox key={currentUser.id} rows={transfers.rows} userId={currentUser.id} error={!activeChoir||transfers.rows.some(r=>r.status==='pending'&&r.to_user_id===currentUser.id)?transfers.error:''} disabled={busy||transferBusy} onDecision={decideTransfer} onRefresh={transfers.reload}/>}
            {!activeChoir && <p className="bg-white rounded-xl p-4 text-sm text-slate-600">Henüz koronuz yok. Yeni Koro Kur ile başlayabilirsiniz.</p>}
            {managesActiveChoir && <div key={activeChoir.id} className="space-y-3">
              <div className="bg-white rounded-2xl border border-slate-200 p-3 text-sm text-slate-600">{store.songs.filter(s=>s.choirId===activeChoir.id&&!s.archived_at).length} eser · {activeChoir.memberIds.length} korist</div>
<SettingsAccordion id="members-list" title="Koro Üyeleri" Icon={Users} open={openChoirTool} setOpen={setOpenChoirTool}>            <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Aktif Koro Üyeleri ({activeChoir.memberIds.length})
              </h3>
              {activeChoir.memberIds.map((mId) => {
                const u = store.users.find((usr) => usr.id === mId);
                return (
                  <div key={mId} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 break-words flex-1">
                      <div className="text-xs font-bold text-slate-900"><Avatar id={mId} name={u?.name}/> {u?.name || mId}</div>
                      <div className="text-[11px] text-slate-500">{u?.username?'@'+u.username:'Koro Üyesi'}</div>{activeChoir.assistantIds?.includes(mId)&&<div className="mt-1"><AssistantBadge/></div>}
                    </div>
                    {ownsActiveChoir&&<div className="flex flex-col items-end gap-2 shrink-0 ml-2">
                      {(u?.role==='chorister'||activeChoir.assistantIds?.includes(mId))&&<button type="button" disabled={busy} className={toolButton} onClick={()=>handleAssistant(activeChoir,mId,!activeChoir.assistantIds?.includes(mId))}>{activeChoir.assistantIds?.includes(mId)?'Yardımcılığı kaldır':'Şef yardımcısı ata'}</button>}
                      <button type="button" disabled={busy} onClick={() => handleRemoveMember(activeChoir.id, mId)} className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold">Çıkar</button>
                    </div>}
                  </div>
                );
              })}
            </div>
{ownsActiveChoir&&<div className="border-t border-slate-200 pt-4 mt-3"><h3 className="font-bold text-red-800 flex items-center gap-2"><UserPlus className="w-5 h-5"/> Korist Ekle</h3><p className="text-xs text-slate-600 mt-1 mb-3">Eklenecek koro: <strong>{activeChoir.name}</strong></p><form key={activeChoir.id} className="space-y-2" onSubmit={e=>{e.preventDefault();const uid=new FormData(e.currentTarget).get('member');const candidate=store.users.find(u=>u.id===uid&&u.role==='chorister'&&!activeChoir.memberIds.includes(u.id)&&!activeChoir.pendingRequests.some(r=>r.userId===u.id));if(!candidate||busy)return;if(!window.confirm(`${candidate.name} adlı korist ${activeChoir.name} korosuna eklensin mi?`))return;mutate(async()=>{checked(await supabase.from('choir_members').insert({choir_id:activeChoir.id,user_id:uid,status:'approved'}));return await notifyChoir({type:'membership_approved',choir_id:activeChoir.id,target_user_id:uid});},'Korist eklendi.');}}><select name="member" required defaultValue="" className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"><option value="">Korist seçin</option>{store.users.filter(u=>u.role==='chorister'&&!activeChoir.memberIds.includes(u.id)&&!activeChoir.pendingRequests.some(r=>r.userId===u.id)).map(u=><option key={u.id} value={u.id}>{u.name}{u.username?' (@'+u.username+')':''}</option>)}</select><button type="submit" disabled={busy} className="w-full rounded-xl bg-red-700 text-white p-3 text-sm font-bold disabled:opacity-50">Seçili Koroya Ekle</button><p className="text-xs text-slate-500">Yalnızca kayıtlı, bu koroya üye olmayan koristler listelenir. Bekleyen başvurular ayrı bölümden onaylanır.</p></form></div>}
</SettingsAccordion><SettingsAccordion id="members-requests" title={`Katılım Başvuruları (${activeChoir.pendingRequests.length})`} Icon={UserPlus} open={openChoirTool} setOpen={setOpenChoirTool}>
            <div className="space-y-2">
              {activeChoir.pendingRequests.length === 0 ? (
                <p className="text-xs text-slate-400">Bekleyen üyelik talebi bulunmuyor.</p>
              ) : (
                activeChoir.pendingRequests.map((req) => (
                  <div key={req.userId} className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900"><Avatar id={req.userId} name={req.userName}/> {req.userName}</div>
                      <div className="text-[11px] text-slate-500">Talep Tarihi: {req.date}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleRequestDecision(activeChoir.id, req.userId, true)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Onayla
                      </button>
                      {ownsActiveChoir&&<button
                        onClick={() => handleRequestDecision(activeChoir.id, req.userId, false)}
                        className="px-3 py-1.5 rounded-xl bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reddet
                      </button>}
                    </div>
                  </div>
                ))
              )}
            </div>

</SettingsAccordion>{ownsActiveChoir&&<SettingsAccordion id="choir-edit" title="Koro Ayarları" Icon={Folder} open={openChoirTool} setOpen={setOpenChoirTool}><form key={activeChoir.id} onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);const name=String(data.get('name')||'').trim();if(!name)return;mutate(async()=>checked(await supabase.from('choirs').update({name,description:String(data.get('description')||'').trim()}).eq('id',activeChoir.id).eq('conductor_id',currentUser.id).select().single()),'Koro güncellendi.');}} className="space-y-3"><label className="block text-sm">Koro adı<input name="name" required defaultValue={activeChoir.name} className="w-full border border-slate-200 rounded-xl p-3"/></label><label className="block text-sm">Açıklama<textarea name="description" defaultValue={activeChoir.description||''} className="w-full border border-slate-200 rounded-xl p-3"/></label><button disabled={busy} className="w-full bg-red-700 text-white rounded-xl p-3 font-bold">Kaydet</button></form>
<ChoirTransferForm key={activeChoir.id} choirId={activeChoir.id} choirName={activeChoir.name} pending={transfers.rows.find(r=>r.choir_id===activeChoir.id&&r.status==='pending'&&r.from_user_id===currentUser.id)} disabled={busy||transferBusy||transfers.loading||!!transfers.error} listError={transfers.error} onRefresh={transfers.reload} onRequest={requestTransfer} onDecision={decideTransfer}/>
</SettingsAccordion>}{ownsActiveChoir&&accessibleChoirs.length>1 && <button disabled={busy} onClick={()=>handleDeleteChoir(activeChoir.id)} className="w-full rounded-xl border border-red-200 bg-white text-red-700 p-3 text-sm font-bold">Koroyu Sil</button>}
            </div>}
          </div>
        )}

        {/* 3B. KOROLARIM (KORİST) */}
        {activeTab === 'choirs' && !isConductor && (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-4 border border-slate-200">
              <h2 className="font-extrabold text-sm text-slate-900">Şefler ve Korolar</h2>
              <p className="text-xs text-slate-500">Katılmak istediğiniz koroya talep gönderebilirsiniz.</p>
            </div>
            {store.choirs.map((choir) => {
              const isMember = choir.memberIds.includes(currentUser.id);
              const isPending = choir.pendingRequests.some((r) => r.userId === currentUser.id);
              return (
                <div key={choir.id} className="bg-white rounded-3xl p-4 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-red-700"><Avatar id={choir.conductorId} name={choir.conductorName}/> Şef: {choir.conductorName}</div>
                    <h3 className="font-extrabold text-sm text-slate-900">{choir.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{choir.description}</p>
                  </div>
                  {isMember ? (
                    <div className="shrink-0 space-y-2"><span className="text-emerald-700 text-xs font-bold">Üyesiniz</span>{isChoirAssistant(choir,currentUser)&&<><div><AssistantBadge/></div><button type="button" className={toolButton} onClick={()=>{setSelectedChoirId(choir.id);setActiveTab('members');setOpenChoirTool('members-requests');}}>Koroyu Yönet</button></>}<button disabled={busy} onClick={()=>{if(window.confirm("Bu korodan ayrılmak istediğinize emin misiniz?"))handleRemoveMember(choir.id,currentUser.id);}} className="block text-xs text-red-700 border border-red-200 rounded-lg p-2">Korodan Ayrıl</button></div>
                  ) : isPending ? (
                    <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold flex items-center gap-1 shrink-0">
                      <Clock className="w-3.5 h-3.5" /> Onay Bekliyor
                    </span>
                  ) : (
                    <button
                      onClick={() => handleJoinRequest(choir.id)}
                      className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold shrink-0"
                    >
                      Korosuna Katıl
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 4. DUYURULAR & BİLDİRİMLER */}
        {activeTab === 'announcements' && (
          <div className="space-y-4">
            {managesActiveChoir && (
              <form onSubmit={handlePublishAnnouncement} className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-red-700" /> Yeni Duyuru Yayınla
                </h3>
                <input
                  required
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  placeholder="Duyuru başlığı (Örn: Prova Saati Değişikliği)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <textarea
                  required
                  rows={2}
                  value={annForm.body}
                  onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
                  placeholder="Duyuru mesajınız..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <label className="block text-xs font-semibold text-slate-600">Bitiş tarihi ve saati (isteğe bağlı · Türkiye saati)
                  <input type="datetime-local" value={annForm.expires} onChange={e=>setAnnForm({...annForm,expires:e.target.value})} className="mt-1 w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs"/>
                  <span className="block mt-1 font-normal text-slate-500">Boş bırakılırsa duyuru silinene kadar kalır.</span>
                </label>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annForm.pinned}
                      onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                    />
                    Üste Sabitle
                  </label>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-bold">
                    Yayınla & Bildir
                  </button>
                </div>
              </form>
            )}

            {choirAnnouncements.map((ann) => {
              const isRead = ann.readBy?.includes(currentUser.id);
              return (
                <div key={ann.id} className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {ann.pinned && <Pin className="w-3.5 h-3.5 text-red-700" />}
                      <h4 className="font-extrabold text-sm text-slate-900">{ann.title}</h4>
                    </div>
                    <div className="flex items-center gap-2 shrink-0"><span className="text-[11px] text-slate-400">{ann.createdAt}</span>{isConductor && activeChoir?.conductorId===currentUser.id && <button type="button" disabled={busy} aria-label="Duyuruyu sil" title="Duyuruyu sil" onClick={()=>handleDeleteAnnouncement(ann)} className="p-2 rounded-lg bg-red-50 text-red-700"><Trash2 className="w-4 h-4"/></button>}</div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.body}</p>{ann.expires_at && <p className="text-xs text-red-700">Bitiş: {new Date(ann.expires_at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})}</p>}<ReportContent choirId={activeChoir.id} targetId={ann.id} targetType="announcement"/>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {ann.readBy?.length || 0} korist gördü
                    </span>
                    {!isConductor && !isRead && (
                      <button
                        onClick={() => handleMarkAnnRead(ann.id)}
                        className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold"
                      >
                        Okundu İşaretle
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 5. AYARLAR & ÇOKLU KORO & PWA */}
        {activeTab === 'account' && <div className="space-y-4"><h2 className="font-bold text-lg">Hesabım</h2>            <ProfilePhoto key={currentUser.id} user={currentUser} version={avatarVersion} onChange={()=>setAvatarVersion(v=>v+1)}/><AccountDetails key={currentUser.id} user={currentUser} onSaved={values=>setCurrentUser(u=>({...u,...values}))}/></div>}
        {activeTab === 'settings' && (<div className="space-y-3"><h2 className="font-bold text-lg text-slate-900">Ayarlar</h2>
<SettingsAccordion id="profile" title="Profil" Icon={Users} open={openSetting} setOpen={setOpenSetting}><ProfilePhoto key={currentUser.id} user={currentUser} version={avatarVersion} onChange={()=>setAvatarVersion(v=>v+1)}/><AccountDetails section="profile" user={currentUser} onSaved={values=>setCurrentUser(u=>({...u,...values}))}/></SettingsAccordion>
{!isConductor && <SettingsAccordion id="notifications" title="Bildirimler" Icon={Bell} open={openSetting} setOpen={setOpenSetting}>                <p className="text-xs text-slate-600">{activeChoir?.name || 'Koro seçilmedi'} · {pushStatus}</p>
                <button disabled={pushBusy || !activeChoir} onClick={()=>handlePush('enable')} className="w-full py-2.5 rounded-xl bg-red-700 text-white text-xs font-bold disabled:opacity-50">Bildirimleri Etkinleştir</button>
                <button disabled={pushBusy || pushStatus !== 'Etkin'} onClick={()=>handlePush('test')} className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold disabled:opacity-50">Test Bildirimi Gönder</button>
                <button disabled={pushBusy || !activeChoir} onClick={()=>handlePush('disable')} className="w-full py-2.5 rounded-xl border border-red-200 text-red-700 text-xs font-bold disabled:opacity-50">Bu Koro İçin Bildirimleri Kapat</button>
                {pushBusy && <p className="text-xs">İşlem sürüyor…</p>}
                {pushMessage && <p role="status" className="text-xs text-slate-700">{pushMessage}</p>}
</SettingsAccordion>}
<SettingsAccordion id="security" title="Güvenlik" Icon={ShieldCheck} open={openSetting} setOpen={setOpenSetting}><AccountDetails section="security" user={currentUser} onSaved={values=>setCurrentUser(u=>({...u,...values}))}/></SettingsAccordion>
{currentUser.isAdmin && <SettingsAccordion id="reports" title="Şikayet Yönetimi" Icon={ShieldCheck} open={openSetting} setOpen={setOpenSetting}><ReportAdmin/></SettingsAccordion>}
<SettingsAccordion id="legal" title="Gizlilik ve Yasal Bilgiler" Icon={ShieldCheck} open={openSetting} setOpen={setOpenSetting}><LegalLinks/></SettingsAccordion>
<SettingsAccordion id="about" title="Hakkında" Icon={Music} open={openSetting} setOpen={setOpenSetting}><p className="font-bold text-slate-900">RE.duvar</p><p className="text-sm text-slate-600">Çevrimiçi Koro Stüdyosu</p>              <button
                onClick={handleInstallPwa}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Ana Ekrana / Masaüstüne Uygulama Olarak Kur
              </button>
</SettingsAccordion>
<SettingsAccordion id="delete" title="Hesabı Sil" Icon={Trash2} open={openSetting} setOpen={setOpenSetting} danger><DeleteAccount key={currentUser.id} onDeleted={()=>{setCurrentUser(null);setActiveTab('wall');}}/></SettingsAccordion>
</div>)}

      </main>

      {/* NOTA TAM EKRAN YAKINLAŞTIRMA PENCERESİ */}
      {zoomImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex flex-col">
          <div className="p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <button onClick={() => setZoomLevel((z) => Math.max(.5, z - .25))} className="p-2 rounded-xl bg-white/10">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button onClick={()=>setZoomLevel(1)} className="text-xs font-bold p-2">%{Math.round(zoomLevel * 100)}</button>
              <button onClick={() => setZoomLevel((z) => Math.min(3, z + .25))} className="p-2 rounded-xl bg-white/10">
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => setZoomImage(null)} className="p-2 rounded-xl bg-red-700">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-auto bg-white">
            {isPdfSheet(zoomImage) ? <><a className="block p-2 text-sm text-red-700" href={zoomImage.url} target="_blank" rel="noopener noreferrer">PDF ayrı aç</a><iframe title={zoomImage.name} src={zoomImage.url} style={{width:`${zoomLevel*100}%`,height:'95%',border:0}} /></> : <img src={zoomImage.url} alt={zoomImage.name} style={{width:`${zoomLevel*100}%`,maxWidth:'none',height:'auto'}} />}
          </div>
        </div>
      )}

      {/* ALT MENÜ (AKTİF SEKMEDE SOL ANAHTARI ANİMASYONU) */}

    </div>
  );
}
