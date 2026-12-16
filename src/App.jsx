import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabase';
import AdminPanel from './components/AdminPanel';
import {
  Music, Users, Bell, Settings, Plus, Home, LogOut, Check, X,
  Download, Trash2, Search, ZoomIn, ZoomOut,
  Upload, Pin, Wifi, WifiOff, Smartphone, ShieldCheck, ChevronDown,
  Folder, FolderOpen, FileAudio, Mic, Guitar, UserPlus, Clock, CheckCircle2, Eye, EyeOff, Video
} from 'lucide-react';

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
const suspendedMessage = 'Hesabınız askıya alınmıştır. Şifre yenileme ve giriş işlemleri için sistem yöneticisiyle iletişime geçiniz. Destek: burakyol61@gmail.com';
const isSuspendedError = (error) => error?.code === 'user_banned' || /\buser is banned\b|\buser has been banned\b/i.test(error?.message || '');
const authErrorMessage = (error, fallback) => isSuspendedError(error) ? suspendedMessage : (fallback || error?.message || 'İşlem başarısız.');
const recoveryRedirectError = {code: recoveryParams.get('error_code') || recoveryQuery.get('error_code'), message: recoveryParams.get('error_description') || recoveryQuery.get('error_description')};
const checked = ({data,error}) => { if(error) throw error; return data; };
const toUser = async (user) => {
  const p = checked(await supabase.from('profiles').select('id,full_name,role,is_admin,conductor_request,username').eq('id',user.id).single());
  return {id:p.id,name:p.full_name,username:p.username,email:user.email,role:p.role,isAdmin:p.is_admin,conductorRequest:p.conductor_request};
};
const mediaUrl = async (r,bucket) => r.path ? {...r,url:checked(await supabase.storage.from(bucket).createSignedUrl(r.path,3600)).signedUrl} : r;
async function loadStore(){
 const [users,choirs,members,songs,anns] = (await Promise.all([
 supabase.from('profiles').select('id,full_name,role,is_admin'),supabase.from('choirs').select('*'),supabase.from('choir_members').select('*'),supabase.from('songs').select('*').order('created_at',{ascending:false}),supabase.from('announcements').select('*').order('created_at',{ascending:false}) ])).map(checked);
 const {data:counts}=await supabase.rpc('approved_choir_counts');
 const countMap=new Map((counts||[]).map(r=>[r.choir_id,Number(r.member_count)]));
 const name=id=>users.find(u=>u.id===id)?.full_name||'Kullanıcı';
 return {users:users.map(u=>({...u,name:u.full_name})),choirs:choirs.map(c=>({...c,approvedCount:countMap.get(c.id),conductorId:c.conductor_id,conductorName:name(c.conductor_id),memberIds:members.filter(m=>m.choir_id===c.id&&m.status==='approved').map(m=>m.user_id),pendingRequests:members.filter(m=>m.choir_id===c.id&&m.status==='pending').map(m=>({userId:m.user_id,userName:name(m.user_id),date:new Date(m.created_at).toLocaleDateString('tr-TR')}))})),songs:await Promise.all(songs.map(async r=>({...r,choirId:r.choir_id,toneTempo:r.tone_tempo||'',region:r.region||'',sheets:await Promise.all((r.sheets||[]).map(x=>mediaUrl(x,'choir-sheets'))),vocalRecords:await Promise.all((r.vocal_records||[]).map(x=>mediaUrl(x,'choir-media'))),instrumentRecords:await Promise.all((r.instrument_records||[]).map(x=>mediaUrl(x,'choir-media')))}))),announcements:anns.map(a=>({...a,choirId:a.choir_id,readBy:a.read_by||[],createdAt:new Date(a.created_at).toLocaleString('tr-TR')}))};
}

const toolButton = 'px-3 py-2 rounded-lg bg-red-50 text-red-800 text-xs font-bold disabled:opacity-40';
function SazPlayer({rec}) {
  const ref=React.useRef(null); const [rate,setRate]=useState(1);
  return <div><audio ref={ref} controls src={rec.url} className="w-full h-8 mt-1.5" onLoadedMetadata={()=>{if(ref.current)ref.current.playbackRate=rate;}}/><div className="flex gap-2 mt-2">{[0.75,1,1.25].map(r=><button key={r} type="button" aria-pressed={rate===r} className={toolButton+(rate===r?' ring-2 ring-red-700':'')} onClick={()=>{setRate(r);if(ref.current){ref.current.preservesPitch=true;ref.current.playbackRate=r;}}}>{r}×</button>)}</div></div>;
}
function VoiceRecorder({save,busy}) {
  const ref=React.useRef(null), stream=React.useRef(null), alive=React.useRef(true);
  const [state,setState]=useState('idle'),[file,setFile]=useState(null),[url,setUrl]=useState(''),[error,setError]=useState('');
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;if(ref.current?.state==='recording')ref.current.stop();stream.current?.getTracks().forEach(t=>t.stop());};},[]);
  useEffect(()=>{if(!file){setUrl('');return;}const u=URL.createObjectURL(file);setUrl(u);return()=>URL.revokeObjectURL(u);},[file]);
  const start=async()=>{setError('');setState('waiting');try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Bu tarayıcı ses kaydını desteklemiyor.');const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive.current){s.getTracks().forEach(t=>t.stop());return;}stream.current=s;const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));const r=new MediaRecorder(s,mime?{mimeType:mime}:undefined);ref.current=r;const chunks=[];r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(!alive.current)return;const type=r.mimeType||chunks[0]?.type||'audio/webm';const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';setFile(new File(chunks,`Ses-kaydi-${Date.now()}.${ext}`,{type}));setState('preview');};r.onerror=()=>{s.getTracks().forEach(t=>t.stop());if(alive.current){setError('Kayıt hatası.');setState('idle');}};r.start();setState('recording');}catch(e){stream.current?.getTracks().forEach(t=>t.stop());if(alive.current){setError(e.message);setState('idle');}}};
  return <div className="my-2 space-y-2">{state==='idle'&&<button className={toolButton} disabled={busy} onClick={start}>● Ses Kaydet</button>}{state==='waiting'&&<p>Mikrofon izni bekleniyor…</p>}{state==='recording'&&<button className={toolButton} onClick={()=>{if(ref.current?.state==='recording'){ref.current.stop();setState('waiting');}}}>■ Kaydı Durdur</button>}{state==='preview'&&<><audio controls src={url} className="w-full"/><button className={toolButton} disabled={busy} onClick={async()=>{setState('saving');try{await save(file);if(alive.current){setFile(null);setState('idle');}}catch(e){if(alive.current){setError(e.message);setState('preview');}}}}>Kaydet</button> <button className={toolButton} onClick={()=>{setFile(null);setState('idle');}}>Vazgeç</button></>}{state==='saving'&&<p>Kaydediliyor…</p>}{error&&<p className="text-xs text-red-700">{error}</p>}</div>;
}
function NotaStudio({choir,songs,editable}) {
 const [ids,setIds]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[open,setOpen]=useState(false),[page,setPage]=useState(0),[zoom,setZoom]=useState(1);
 useEffect(()=>{let alive=true;supabase.from('choir_concert_orders').select('song_ids').eq('choir_id',choir.id).maybeSingle().then(({data,error})=>{if(alive){if(error)setError(error.message);else setIds(data?.song_ids||[]);}});return()=>{alive=false;};},[choir.id]);
 const [pageView,setPageView]=useState(false);
 const ordered=(ids||[]).map(id=>songs.find(s=>s.id===id)).filter(Boolean);const pages=ordered.flatMap(s=>s.sheets.map(sh=>({s,sh})));const item=pages[page];
 const move=(i,d)=>setIds(old=>{const a=old.filter(id=>songs.some(s=>s.id===id));[a[i],a[i+d]]=[a[i+d],a[i]];return a;});
 return <section className="p-3 space-y-2"><button type="button" aria-expanded={open} className="w-full flex items-center gap-3 rounded-xl bg-red-50 text-red-800 px-3 py-3 text-left" onClick={()=>setOpen(!open)}><Music className="w-5 h-5 shrink-0"/><span className="flex-1 text-lg" style={{fontFamily:'Georgia, serif',fontStyle:'italic'}}>Eser Stüdyosu</span><ChevronDown className={`w-4 h-4 ${open?'rotate-180':'-rotate-90'}`}/></button>{open&&<div className="space-y-2">{error&&<p className="text-red-700 text-xs">{error}</p>}{ids===null?<p>Liste yükleniyor…</p>:<>{ordered.map((s,i)=><div key={s.id} className="flex items-center gap-2 text-sm"><span className="flex-1">{i+1}. {s.title}</span>{editable&&<><button disabled={i===0||busy} onClick={()=>move(i,-1)}>↑</button><button disabled={i===ordered.length-1||busy} onClick={()=>move(i,1)}>↓</button><button disabled={busy} onClick={()=>setIds(ids.filter(id=>id!==s.id))}>✕</button></>}</div>)}{editable&&<><select className="w-full border rounded p-2" value="" disabled={busy} onChange={e=>{if(e.target.value)setIds([...ids,e.target.value]);}}><option value="">Konser listesine eser ekle</option>{songs.filter(s=>!ids.includes(s.id)).map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select><button className={toolButton} disabled={busy} onClick={async()=>{setBusy(true);try{checked(await supabase.from('choir_concert_orders').upsert({choir_id:choir.id,song_ids:ordered.map(s=>s.id)}));setError('Sıralama kaydedildi.');}catch(e){setError(e.message);}finally{setBusy(false);}}}>Sıralamayı Kaydet</button></>} <button className={toolButton} disabled={!pages.length} onClick={()=>{setPage(0);setZoom(1);setPageView(true);}}>Notaları Aç</button></>}</div>}{pageView&&item&&<div className="fixed inset-0 z-[90] bg-white flex flex-col"><div className="flex flex-wrap gap-2 p-3 items-center"><strong className="flex-1">{item.s.title} · {page+1}/{pages.length}</strong><button onClick={()=>setPageView(false)}>Kapat ✕</button><button disabled={!page} onClick={()=>setPage(page-1)}>Önceki</button><button disabled={page>=pages.length-1} onClick={()=>setPage(page+1)}>Sonraki</button><button onClick={()=>setZoom(Math.max(.5,zoom-.25))}>−</button><button onClick={()=>setZoom(1)}>{Math.round(zoom*100)}%</button><button onClick={()=>setZoom(Math.min(3,zoom+.25))}>+</button></div><div className="flex-1 overflow-auto">{isPdfSheet(item.sh)?<iframe title={item.sh.name} src={item.sh.url} style={{width:`${zoom*100}%`,height:'100%'}}/>:<img src={item.sh.url} alt={item.sh.name} style={{width:`${zoom*100}%`,maxWidth:'none'}}/>}</div></div>}</section>;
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
function ProfilePhoto({user,onChange,version}) {
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const change=async(file)=>{if(!file||busy)return;setBusy(true);setMessage('');let objectUrl;try{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024)throw new Error('JPG, PNG veya WebP seçin (en fazla 15 MB).');objectUrl=URL.createObjectURL(file);const img=new Image();img.src=objectUrl;await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const side=Math.min(img.width,img.height);canvas.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,512,512);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.85));if(!blob)throw new Error('Fotoğraf işlenemedi.');checked(await supabase.storage.from('profile-photos').upload(`${user.id}/avatar.jpg`,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'0'}));onChange();setMessage('Profil fotoğrafı kaydedildi.');}catch(e){setMessage(e.message);}finally{if(objectUrl)URL.revokeObjectURL(objectUrl);setBusy(false);}};
 const remove=async()=>{if(busy||!window.confirm('Profil fotoğrafı kaldırılsın mı?'))return;setBusy(true);try{checked(await supabase.storage.from('profile-photos').remove([`${user.id}/avatar.jpg`]));onChange();setMessage('Fotoğraf kaldırıldı.');}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 return <section className="bg-white rounded-3xl p-4 border space-y-3 text-center"><h3 className="font-bold">Profil</h3><Avatar id={user.id} name={user.name} size={100} version={version}/><p className="font-bold">{user.name}</p>{user.username&&<p className="text-xs text-slate-500">@{user.username}</p>}<label className="block bg-red-700 text-white rounded-xl p-3 cursor-pointer">{busy?'İşleniyor…':'Profil Fotoğrafı Yükle / Değiştir'}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';change(file);}}/></label><button disabled={busy} onClick={remove} className="text-sm text-red-700">Fotoğrafı Kaldır</button>{message&&<p role="status" className="text-sm">{message}</p>}</section>;
}
function Attendance({choir,user,users}) {
 const [date,setDate]=useState(()=>new Date().toLocaleDateString('sv-SE')),[rows,setRows]=useState(null),[draft,setDraft]=useState({}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);const edit=choir.conductorId===user.id;
 const load=async()=>checked(await supabase.from('choir_attendance').select('*').eq('choir_id',choir.id).order('rehearsal_date',{ascending:false}));
 useEffect(()=>{let alive=true;load().then(r=>{if(alive)setRows(r);}).catch(e=>{if(alive)setMessage(e.message);});return()=>{alive=false;};},[choir.id]);
 useEffect(()=>{setDraft(Object.fromEntries((rows||[]).filter(r=>r.rehearsal_date===date).map(r=>[r.user_id,r.status])));},[rows,date]);
 const name=id=>users.find(u=>u.id===id)?.name||'Korist';const absence=id=>new Set((rows||[]).filter(r=>r.user_id===id&&r.status==='Yok').map(r=>r.rehearsal_date)).size;
 return <section className="bg-white rounded-2xl p-4 space-y-3"><h2 className="font-bold">Yoklama · {choir.name}</h2>{message&&<p className="text-xs">{message}</p>}{rows===null?<p>Yükleniyor…</p>:<>{edit?<><input type="date" value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/>{choir.memberIds.map(id=><div key={id} className="rounded-xl border border-slate-200 p-3 space-y-2"><div className="flex items-center gap-2"><Avatar id={id} name={name(id)} size={32}/><span className="flex-1 min-w-0 font-semibold text-slate-900 break-words">{name(id)}</span><span className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-red-800 text-sm font-bold">{absence(id)} gün<div className="text-[10px] font-medium">Devamsızlık</div></span></div><div className="grid grid-cols-3 gap-2">{['Var','Yok','İzinli'].map(s=><button key={s} disabled={busy} aria-pressed={draft[id]===s} className={toolButton+(draft[id]===s?' ring-2 ring-red-700':'')} onClick={()=>setDraft({...draft,[id]:s})}>{s}</button>)}</div></div>)}<button className={toolButton} disabled={busy||!date||!choir.memberIds.length||choir.memberIds.some(id=>!draft[id])} onClick={async()=>{setBusy(true);try{checked(await supabase.from('choir_attendance').upsert(choir.memberIds.map(id=>({choir_id:choir.id,user_id:id,rehearsal_date:date,status:draft[id]})),{onConflict:'choir_id,rehearsal_date,user_id'}));setRows(await load());setMessage('Yoklama kaydedildi.');}catch(e){setMessage(e.message);}finally{setBusy(false);}}}>Yoklamayı Kaydet</button></>:<p>Toplam devamsızlığım: {absence(user.id)} gün</p>}</>}</section>;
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
  return <footer className="w-full text-center py-4 text-xs text-slate-500">built <span className="italic font-medium text-slate-700">b<span className="text-red-700">.</span>yolcu</span></footer>;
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


const MUSIC_FACTS = [["Türk halk müziği", "Türkü, sözlü halk müziğinin temel biçimlerinden biridir."], ["Türk halk müziği", "Uzun havalarda düzenli bir ölçü zorunlu değildir."], ["Türk halk müziği", "Kırık havalar belirli ritmik kalıplarla seslendirilir."], ["Türk halk müziği", "Bozlak, özellikle Orta Anadolu ile ilişkilendirilen bir uzun hava türüdür."], ["Türk halk müziği", "Barak havaları Güneydoğu Anadolu müzik kültüründe önemli yer tutar."], ["Türk halk müziği", "Hoyrat, özellikle Kerkük ve çevresinde yaygın bir uzun hava geleneğidir."], ["Türk halk müziği", "Maya, Doğu Anadolu halk müziğinde karşılaşılan uzun hava türlerindendir."], ["Türk halk müziği", "Zeybek ezgilerinde dokuz zamanlı ölçüler yaygındır."], ["Türk halk müziği", "Horon geleneği Doğu Karadeniz ile güçlü biçimde ilişkilidir."], ["Türk halk müziği", "Teke yöresinde dokuz zamanlı kıvrak ezgiler bulunur."], ["Türk halk müziği", "Semah, Alevi-Bektaşi inanç ve müzik geleneğinin önemli bir parçasıdır."], ["Türk halk müziği", "Deyişlerde şiir ve ezgi iç içe geçer."], ["Türk halk müziği", "Nefes, Bektaşi müzik ve şiir geleneğinde kullanılan bir türdür."], ["Türk halk müziği", "Ağıtlar kayıp ve acıyı dile getiren sözlü müzik örnekleridir."], ["Türk halk müziği", "Ninniler çoğu zaman bebeği sakinleştirmek amacıyla söylenir."], ["Türk halk müziği", "Maniler genellikle dört dizeli halk şiiri biçimidir."], ["Türk halk müziği", "Türküler farklı yörelerde farklı sözlerle söylenebilir."], ["Türk halk müziği", "Anonim bir türkünün ilk yaratıcısı bilinmeyebilir."], ["Türk halk müziği", "Âşıklık geleneğinde saz ve şiir birlikte önemli rol oynar."], ["Türk halk müziği", "Atışma, âşıkların karşılıklı şiir söylemesi geleneğidir."], ["Türk halk müziği", "Bağlama düzeni, bağlamadaki tel gruplarının akort ilişkilerinden biridir."], ["Türk halk müziği", "Tezene, bağlama çalmak için kullanılan mızraptır."], ["Türk halk müziği", "Şelpe tekniğinde tellere doğrudan parmaklarla vurulabilir."], ["Türk halk müziği", "Cura, bağlama ailesinin küçük boyutlu üyelerindendir."], ["Türk halk müziği", "Divan sazı, bağlama ailesinin büyük boyutlu üyelerindendir."], ["Türk halk müziği", "Kaval, Anadolu halk müziğinde kullanılan nefesli çalgılardandır."], ["Türk halk müziği", "Mey, çift kamışlı bir nefesli çalgıdır."], ["Türk halk müziği", "Davul ve zurna açık hava düğünlerinde sıkça birlikte kullanılır."], ["Türk halk müziği", "Karadeniz kemençesi geleneksel olarak üç tellidir."], ["Türk halk müziği", "Tulum, hava deposu olarak kullanılan bir torbaya sahiptir."], ["Türk halk müziği", "Kaşık oyunlarında tahta kaşıklar ritim çalgısı olarak kullanılır."], ["Türk halk müziği", "Trakya müziğinde aksak dokuz zamanlı ritimler yaygındır."], ["Türk halk müziği", "Derleme çalışmaları sözlü müzik mirasının belgelenmesini sağlar."], ["Türk halk müziği", "Yöresel ağız, türkülerin söyleyiş özelliklerini etkiler."], ["Türk halk müziği", "Bir türkünün farklı icraları ezgisel süslemeler bakımından ayrılabilir."], ["Türk sanat müziği", "Fasıl, belirli bir düzen içinde sunulan eserler topluluğudur."], ["Türk sanat müziği", "Peşrev genellikle sazla icra edilen bir formdur."], ["Türk sanat müziği", "Saz semaisi çoğunlukla dört hane ve teslim bölümlerinden oluşur."], ["Türk sanat müziği", "Taksim, makam çerçevesinde yapılan doğaçlama icradır."], ["Türk sanat müziği", "Gazel, geleneksel müzikte doğaçlama sözlü icra biçimidir."], ["Türk sanat müziği", "Şarkı, Türk sanat müziğinin yaygın sözlü formlarındandır."], ["Türk sanat müziği", "Beste, klasik repertuvarda aynı zamanda belirli bir formun adıdır."], ["Türk sanat müziği", "Ağır semai, klasik fasıl repertuvarındaki sözlü formlardandır."], ["Türk sanat müziği", "Yürük semai, ağır semaiye göre genellikle daha hareketlidir."], ["Türk sanat müziği", "Kâr, klasik Türk müziğinin geniş ölçekli sözlü formlarındandır."], ["Türk sanat müziği", "Güfte, bir eserin sözlerini ifade eder."], ["Türk sanat müziği", "Güfte yazan kişiye güftekâr denir."], ["Türk sanat müziği", "Meşk, müziğin usta-çırak ilişkisiyle aktarılmasını sağlar."], ["Türk sanat müziği", "Tanburun uzun sapı çok sayıda perde konumuna olanak verir."], ["Türk sanat müziği", "Ud, perdesiz saplı ve mızrapla çalınan bir çalgıdır."], ["Türk sanat müziği", "Kanunda tellerin ses yüksekliği mandallarla değiştirilebilir."], ["Türk sanat müziği", "Ney, kamıştan yapılan üflemeli bir çalgıdır."], ["Türk sanat müziği", "Klasik kemençe yayla çalınır."], ["Türk sanat müziği", "Kudüm, geleneksel müzikte kullanılan çift küçük davuldur."], ["Türk sanat müziği", "Bendir, çerçeve davul ailesindendir."], ["Türk sanat müziği", "Hane, bazı saz eserlerindeki ayrı ezgisel bölümlere verilen addır."], ["Türk sanat müziği", "Teslim, saz eserlerinde tekrarlanan ortak bölümdür."], ["Türk sanat müziği", "Makam geçkisi, icra içinde başka bir makamın özelliklerine yönelmektir."], ["Türk sanat müziği", "Aranağme, sözlü bölümler arasında yer alan çalgısal ezgidir."], ["Türk sanat müziği", "Türk sanat müziğinde süslemeler icra üslubunun önemli parçasıdır."], ["Makamlar ve usuller", "Makam yalnızca bir ses dizisi değil, ezgisel hareket kuralları da içerir."], ["Makamlar ve usuller", "Seyir, makamın ezgisel gelişim yönünü ve davranışını anlatır."], ["Makamlar ve usuller", "Karar sesi, makamın tamamlanma duygusuyla ilişkili temel sestir."], ["Makamlar ve usuller", "Güçlü, makamın önemli durak noktalarından biridir."], ["Makamlar ve usuller", "Yeden, karar sesine yönelme etkisi oluşturabilir."], ["Makamlar ve usuller", "Rast makamının geleneksel karar perdesi rasttır."], ["Makamlar ve usuller", "Uşşak makamının geleneksel karar perdesi dügâhtır."], ["Makamlar ve usuller", "Hüseyni makamında hüseyni perdesi önemli bir konuma sahiptir."], ["Makamlar ve usuller", "Hicaz çeşnisinin ayırt edici aralık ilişkileri vardır."], ["Makamlar ve usuller", "Nihavend makamının dizisi Batı müziğindeki minör dizilerle benzerlik gösterebilir."], ["Makamlar ve usuller", "Kürdî makamının geleneksel karar perdesi dügâhtır."], ["Makamlar ve usuller", "Segâh makamı segâh perdesinde karar eder."], ["Makamlar ve usuller", "Saba makamı kendine özgü seyir ve aralık özelliklerine sahiptir."], ["Makamlar ve usuller", "Acemaşiran makamının geleneksel karar perdesi acemaşirandır."], ["Makamlar ve usuller", "Mahur makamı geleneksel olarak rast perdesinde karar eder."], ["Makamlar ve usuller", "Usul, vuruşların süre ve vurgu düzenidir."], ["Makamlar ve usuller", "Sofyan dört zamanlı bir usuldür."], ["Makamlar ve usuller", "Nim sofyan iki zamanlı bir usuldür."], ["Makamlar ve usuller", "Semai üç zamanlı bir usuldür."], ["Makamlar ve usuller", "Türk aksağı beş zamanlı bir usuldür."], ["Makamlar ve usuller", "Yürük semai altı zamanlı bir usuldür."], ["Makamlar ve usuller", "Devr-i hindi yedi zamanlı bir usuldür."], ["Makamlar ve usuller", "Düyek sekiz zamanlı bir usuldür."], ["Makamlar ve usuller", "Aksak dokuz zamanlı bir usuldür."], ["Makamlar ve usuller", "Aksak semai on zamanlı bir usuldür."], ["Müzik tarihi", "Antik Yunan müzik düşüncesinde ses aralıkları matematikle ilişkilendirilmiştir."], ["Müzik tarihi", "Orta Çağ Avrupa müziğinde Gregoryen ilahiler tek sesli örneklerdir."], ["Müzik tarihi", "Neumalar, Avrupa nota yazısının erken işaretlerindendir."], ["Müzik tarihi", "Guido d’Arezzo, çizgili nota yazısının gelişimine katkı sağlamıştır."], ["Müzik tarihi", "Rönesans döneminde çok sesli vokal müzik büyük gelişim göstermiştir."], ["Müzik tarihi", "Madrigal, Rönesans döneminde yaygınlaşan sözlü müzik biçimlerindendir."], ["Müzik tarihi", "Opera, yaklaşık 1600 dolaylarında İtalya’da ortaya çıkmıştır."], ["Müzik tarihi", "Barok müzikte sürekli bas uygulaması yaygındır."], ["Müzik tarihi", "Füg, temaların farklı seslerde işlendiği kontrapuntal bir yapıdır."], ["Müzik tarihi", "Klasik dönem senfonileri sıklıkla dört bölümden oluşur."], ["Müzik tarihi", "Romantik dönemde programlı müzik önemli gelişim göstermiştir."], ["Müzik tarihi", "Programlı müzik, müzik dışı bir konu veya anlatıyla ilişkilidir."], ["Müzik tarihi", "Empresyonizm, müzikte renk ve tını arayışlarıyla ilişkilendirilir."], ["Müzik tarihi", "On iki ton tekniği yirminci yüzyılda geliştirilmiştir."], ["Müzik tarihi", "Cazın gelişiminde Afro-Amerikan müzik gelenekleri temel rol oynamıştır."], ["Müzik tarihi", "Blues, caz ve rock müziğinin gelişimini etkilemiştir."], ["Müzik tarihi", "Fonograf, sesin kaydedilip yeniden dinlenmesini mümkün kılan erken aygıtlardandır."], ["Müzik tarihi", "Manyetik bant, ses kayıtlarının düzenlenmesinde yeni olanaklar sağlamıştır."], ["Müzik tarihi", "MIDI standardı 1980’lerde elektronik müzik aygıtlarının iletişimini kolaylaştırmıştır."], ["Müzik tarihi", "Osmanlı sarayında farklı müzik gelenekleri bir arada gelişmiştir."], ["Müzik tarihi", "Mehter müziği Avrupa’daki bazı bestecilerin eserlerini etkilemiştir."], ["Müzik tarihi", "Hampartsum nota yazısı Osmanlı müzik mirasının belgelenmesinde kullanılmıştır."], ["Müzik tarihi", "Darülelhan 1917’de İstanbul’da kurulmuştur."], ["Müzik tarihi", "Ankara Devlet Konservatuvarı 1936’da eğitim çalışmalarına başlamıştır."], ["Müzik tarihi", "Türkiye’de halk müziği derlemeleri yirminci yüzyılda kurumsal olarak yürütülmüştür."], ["Ses eğitimi", "Ses tellerinin titreşimi ses üretiminin temelidir."], ["Ses eğitimi", "Nefes verirken hava akışı ses üretimini destekler."], ["Ses eğitimi", "Diyafram solunumun temel kaslarından biridir."], ["Ses eğitimi", "Rahat duruş, şarkı söylemeyi kolaylaştırabilir."], ["Ses eğitimi", "Çene gerginliği artikülasyonu zorlaştırabilir."], ["Ses eğitimi", "Ses ısınmasına rahat ses bölgesinden başlamak uygundur."], ["Ses eğitimi", "Dudak trili, ses ısınmasında kullanılan egzersizlerden biridir."], ["Ses eğitimi", "Mırıldanma, hafif sesle ısınma yöntemlerinden biridir."], ["Ses eğitimi", "Rezonans, sesin akustik özelliklerinin biçimlenmesinde rol oynar."], ["Ses eğitimi", "Sesli harflerin biçimlenmesi tınıyı etkiler."], ["Ses eğitimi", "Ünsüzlerin anlaşılır söylenmesi metnin iletilmesini kolaylaştırır."], ["Ses eğitimi", "Entonasyon, ses yüksekliğinin hedeflenen perdeyle uyumudur."], ["Ses eğitimi", "Vibrato, ses yüksekliğinde düzenli küçük dalgalanmalar içerebilir."], ["Ses eğitimi", "Ses aralığı, çıkarılabilen en pes ve en tiz sesler arasındadır."], ["Ses eğitimi", "Tessitura, bir eserin ağırlıklı olarak bulunduğu ses bölgesidir."], ["Ses eğitimi", "Falsetto, bazı seslerde kullanılan bir fonasyon biçimidir."], ["Ses eğitimi", "Yeterli su tüketimi genel ses sağlığını destekler."], ["Ses eğitimi", "Ses kısıklığında sesi zorlamamak önemlidir."], ["Ses eğitimi", "Ağrı oluşturan ses egzersizlerine devam edilmemelidir."], ["Ses eğitimi", "Uzun süren ses kısıklığı uzman değerlendirmesi gerektirebilir."], ["Koro kültürü", "Koroda diğer sesleri dinlemek toplu uyumu destekler."], ["Koro kültürü", "Unison, aynı ezginin aynı ses yüksekliğinde birlikte söylenmesidir."], ["Koro kültürü", "Oktavlı söyleyişte aynı ezgi farklı oktavlarda seslendirilir."], ["Koro kültürü", "A cappella, çalgı eşliği olmadan yapılan vokal müziktir."], ["Koro kültürü", "Kanon, aynı ezginin farklı zamanlarda başlayan seslerle söylenmesidir."], ["Koro kültürü", "Homofonik dokuda sesler çoğunlukla benzer ritimlerle ilerler."], ["Koro kültürü", "Polifonik dokuda bağımsız ezgisel çizgiler bir arada bulunur."], ["Koro kültürü", "Koro şefi girişleri el hareketleriyle gösterebilir."], ["Koro kültürü", "Hazırlık vuruşu, müziğin başlayacağı anı ve karakteri bildirir."], ["Koro kültürü", "Ortak nefes noktaları müzikal cümlelerin bütünlüğünü destekler."], ["Koro kültürü", "Dengeli ses dağılımı bir ses grubunun diğerlerini örtmesini önler."], ["Koro kültürü", "Ortak ünlü söyleyişi koro tınısının bütünleşmesine yardımcı olur."], ["Koro kültürü", "Soprano genellikle en tiz koro ses grubudur."], ["Koro kültürü", "Alto genellikle soprano grubundan daha pes bir ses bölgesindedir."], ["Koro kültürü", "Tenor, geleneksel karma koroda tiz erkek ses grubudur."], ["Koro kültürü", "Bas, geleneksel karma koroda en pes ses grubudur."], ["Koro kültürü", "SATB kısaltması soprano, alto, tenor ve bası ifade eder."], ["Koro kültürü", "Divisi, bir ses grubunun birden fazla partiye ayrılmasıdır."], ["Koro kültürü", "Partisyon, farklı müzik partilerini birlikte gösterir."], ["Koro kültürü", "Prova sırasında zor bölümleri yavaş tempoda çalışmak yararlı olabilir."], ["Çalgılar", "Piyano tellerine mekanik çekiçlerle vurularak ses üretilir."], ["Çalgılar", "Klavyeli klavsende teller çekilerek titreştirilir."], ["Çalgılar", "Orgda ses üretimi borulardan geçen hava ile sağlanabilir."], ["Çalgılar", "Kemanın standart akordu sol, re, la ve mi sesleridir."], ["Çalgılar", "Viyola kemana göre daha pes bir ses bölgesindedir."], ["Çalgılar", "Viyolonsel genellikle yere dayanan bir pik ile desteklenir."], ["Çalgılar", "Kontrbas yayla veya parmakla çalınabilir."], ["Çalgılar", "Gitarın standart altı telli akordu mi, la, re, sol, si, mi şeklindedir."], ["Çalgılar", "Arp telleri parmaklarla çekilerek çalınır."], ["Çalgılar", "Flüt, metalden yapılsa da tahta üflemeliler ailesinde sınıflandırılır."], ["Çalgılar", "Klarnet tek kamışlı bir nefesli çalgıdır."], ["Çalgılar", "Obua çift kamışlıdır."], ["Çalgılar", "Fagot çift kamışlı ve pes sesli bir çalgıdır."], ["Çalgılar", "Saksofon tek kamış kullanır."], ["Çalgılar", "Trompetin sesi dudak titreşimiyle başlar."], ["Çalgılar", "Trombonun birçok türünde sürgü bulunur."], ["Çalgılar", "Korno, uzun ve kıvrımlı bir boru yapısına sahiptir."], ["Çalgılar", "Timpani belirli ses yüksekliklerine akort edilebilir."], ["Çalgılar", "Ksilofonun ses veren parçaları geleneksel olarak ahşaptır."], ["Çalgılar", "Vibrafonun metal ses çubukları ve rezonatörleri vardır."], ["Müzik teorisi ve terimleri", "Porte beş çizgi ve dört aralıktan oluşur."], ["Müzik teorisi ve terimleri", "Sol anahtarı ikinci çizginin sol olduğunu gösterir."], ["Müzik teorisi ve terimleri", "Fa anahtarı yaygın kullanımında dördüncü çizginin fa olduğunu gösterir."], ["Müzik teorisi ve terimleri", "Diyez, Batı nota yazısında sesi yarım ton yükseltir."], ["Müzik teorisi ve terimleri", "Bemol, Batı nota yazısında sesi yarım ton alçaltır."], ["Müzik teorisi ve terimleri", "Bekar işareti önceki değiştirici işaretin etkisini kaldırır."], ["Müzik teorisi ve terimleri", "Oktav, frekansların ikiye bir oranıyla ilişkili bir aralıktır."], ["Müzik teorisi ve terimleri", "Tempo, müziğin ilerleme hızıdır."], ["Müzik teorisi ve terimleri", "BPM, dakikadaki vuruş sayısını ifade eder."], ["Müzik teorisi ve terimleri", "Piano dinamik işareti hafif sesle icrayı belirtir."], ["Müzik teorisi ve terimleri", "Forte dinamik işareti güçlü sesle icrayı belirtir."], ["Müzik teorisi ve terimleri", "Crescendo ses şiddetinin giderek artmasını belirtir."], ["Müzik teorisi ve terimleri", "Decrescendo ses şiddetinin giderek azalmasını belirtir."], ["Müzik teorisi ve terimleri", "Legato seslerin bağlı biçimde icra edilmesini belirtir."], ["Müzik teorisi ve terimleri", "Staccato seslerin ayrık biçimde icra edilmesini belirtir."], ["Müzik teorisi ve terimleri", "Fermata, bir sesin veya susun olağan süresinden uzatılmasını sağlayabilir."], ["Müzik teorisi ve terimleri", "Senkop, beklenen vurgu düzenini değiştiren ritmik bir etkidir."], ["Müzik teorisi ve terimleri", "Arpej, akor seslerinin ardışık olarak çalınmasıdır."], ["Müzik teorisi ve terimleri", "Transpozisyon, müziğin başka bir ses yüksekliğine aktarılmasıdır."], ["Müzik teorisi ve terimleri", "Modülasyon, tonal müzikte tonal merkezin değişmesidir."], ["Besteciler ve müzik insanları", "Johann Sebastian Bach, kontrapuntal eserleriyle tanınır."], ["Besteciler ve müzik insanları", "Mozart opera, senfoni ve oda müziği alanlarında eserler vermiştir."], ["Besteciler ve müzik insanları", "Beethoven’ın Dokuzuncu Senfonisi son bölümünde koro içerir."], ["Besteciler ve müzik insanları", "Dede Efendi klasik Türk müziğinin önemli bestecilerindendir."], ["Besteciler ve müzik insanları", "Itrî, klasik Türk müziği repertuvarında önemli bir yere sahiptir."], ["Besteciler ve müzik insanları", "Neşet Ertaş, bozlak ve Abdal müzik geleneğinin önemli temsilcilerindendir."], ["Besteciler ve müzik insanları", "Âşık Veysel, sazı ve şiirleriyle tanınan halk ozanıdır."], ["Besteciler ve müzik insanları", "Muzaffer Sarısözen, halk müziği derleme ve yayın çalışmalarına katkı sağlamıştır."], ["Besteciler ve müzik insanları", "Ahmed Adnan Saygun, Yunus Emre Oratoryosu’nun bestecisidir."], ["Besteciler ve müzik insanları", "Cemal Reşit Rey, Türk Beşleri arasında anılan bestecilerdendir."], ["Türk müzik tarihi", "Ali Ufki Bey, 17. yüzyılda Osmanlı müziği eserlerini Batı nota yazısıyla kayda geçirdi."], ["Türk müzik tarihi", "Ali Ufki’nin Mecmûa-i Sâz ü Söz adlı derlemesi, 17. yüzyıl Osmanlı müziğinin önemli yazılı kaynaklarındandır."], ["Türk müzik tarihi", "Dimitrie Cantemir, Osmanlı müziği eserlerini harflere dayalı bir nota sistemiyle belgeledi."], ["Türk müzik tarihi", "Hampartsum nota yazısı, 19. yüzyılda Osmanlı müzik çevrelerinde yaygın biçimde kullanıldı."], ["Türk müzik tarihi", "Abdülkadir Merâgî, müzik kuramı üzerine Farsça eserler kaleme aldı."], ["Türk müzik tarihi", "Osmanlı sarayındaki Enderun, müzik eğitiminin verildiği kurumlardan biriydi."], ["Türk müzik tarihi", "1826’da Yeniçeri Ocağı’nın kaldırılmasının ardından Mehterhane de kaldırıldı."], ["Türk müzik tarihi", "Giuseppe Donizetti, 1828’de Osmanlı sarayında Batı tarzı askerî müzik eğitimi için görevlendirildi."], ["Türk müzik tarihi", "Giuseppe Donizetti, ünlü opera bestecisi Gaetano Donizetti’nin ağabeyiydi."], ["Türk müzik tarihi", "Dârülelhan, 1917’de İstanbul’da müzik eğitimi vermeye başladı."], ["Türk müzik tarihi", "Dârülelhan, 1920’lerde Anadolu’da halk müziği derleme gezileri düzenledi."], ["Türk müzik tarihi", "Musiki Muallim Mektebi, 1924’te Ankara’da müzik öğretmeni yetiştirmek amacıyla açıldı."], ["Türk müzik tarihi", "Béla Bartók, 1936’da Ahmed Adnan Saygun ile Anadolu’da halk müziği derlemeleri yaptı."], ["Türk müzik tarihi", "Ankara Devlet Konservatuvarının kuruluş sürecinde Paul Hindemith’in hazırladığı raporlar etkili oldu."], ["Türk müzik tarihi", "Yurttan Sesler topluluğu, halk türkülerinin radyo aracılığıyla geniş kitlelere ulaşmasına katkı sağladı."], ["Türk müzik tarihi", "Ahmed Adnan Saygun’un Özsoy operası 1934’te Ankara’da sahnelendi."], ["Türk müzik tarihi", "Türk Beşleri adı, Cumhuriyet döneminin beş öncü bestecisini birlikte anmak için kullanılır."], ["Türk müzik tarihi", "Ulvi Cemal Erkin’in Köçekçe adlı orkestra eseri geleneksel dans müziğinden esinlenir."], ["Türk müzik tarihi", "Mevlevî âyini, şiir, makam, usul ve sema geleneğini bir araya getirir."], ["Türk müzik tarihi", "Çeng, Osmanlı minyatürlerinde de görülen tarihî bir açık arp türüdür."], ["Türk müzik tarihi", "Miskal, farklı uzunluklardaki borulardan oluşan tarihî bir nefesli çalgıdır."], ["Türk müzik tarihi", "Rebab, Mevlevî müzik geleneğinde de kullanılmış yaylı bir çalgıdır."], ["Türk müzik tarihi", "Lavta, Osmanlı şehir müziğinde kullanılmış mızraplı bir çalgıdır."], ["Türk müzik tarihi", "Âşıklık geleneği 2009’da UNESCO’nun Somut Olmayan Kültürel Miras Temsili Listesi’ne alındı."], ["Türk müzik tarihi", "Mevlevî Sema Töreni 2008’de UNESCO’nun Somut Olmayan Kültürel Miras Temsili Listesi’ne kaydedildi."]];
// Sayfa başına tek bilgi; yenilemede önceki bilgiyi mümkünse tekrarlama.
const PAGE_MUSIC_FACT = (() => {
 let previous = -1;
 try { const saved = sessionStorage.getItem('reduvar-last-fact'); if(saved !== null) previous = Number(saved); } catch {}
 let index = Math.floor(Math.random()*MUSIC_FACTS.length);
 if(index === previous) index = (index+1+Math.floor(Math.random()*(MUSIC_FACTS.length-1)))%MUSIC_FACTS.length;
 try { sessionStorage.setItem('reduvar-last-fact',String(index)); } catch {}
 return MUSIC_FACTS[index];
})();
function MusicFactsBanner(){
 const [category,fact]=PAGE_MUSIC_FACT;
 return <section aria-label="Müziğe Dair" className="relative overflow-hidden rounded-2xl border border-red-100 bg-white shadow-sm p-4 sm:p-5 space-y-3" style={{background:'linear-gradient(115deg,#fff 0%,#fff 55%,#fef2f2 100%)'}}>
 <style>{`@keyframes reduFactIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){.redu-fact{animation:none!important}}`}</style>
 <div aria-hidden="true" className="absolute right-3 top-1 text-red-700 pointer-events-none" style={{opacity:.07,fontSize:100,lineHeight:1}}>𝄞</div>
 <div className="relative flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-red-800 text-lg" style={{fontFamily:'Georgia, serif',fontStyle:'italic'}}><Music className="w-5 h-5"/>Müziğe Dair</h2></div>
 <div className="relative redu-fact min-h-[52px]" style={{animation:'reduFactIn 200ms ease-out'}}><p className="text-xs font-semibold text-red-700 mb-1">{category}</p><p className="text-sm sm:text-base leading-relaxed text-slate-800">{fact}</p></div>
 </section>;
}

export default function App() {
  useEffect(()=>{const style=document.createElement('style');style.textContent=THEME_CSS;document.head.appendChild(style);return()=>style.remove();},[]);
  useEffect(()=>{delete document.documentElement.dataset.reTheme;try{localStorage.removeItem('reduvar-theme');}catch{}},[]);

  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [store, setStore] = useState(INITIAL_DATA);
  const [busy,setBusy]=useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [avatarVersion,setAvatarVersion]=useState(0);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [authPortal, setAuthPortal] = useState(recoveryEntry ? 'chorister' : null); // null | 'conductor' | 'chorister'
  const [authMode, setAuthMode] = useState(recoveryEntry ? 'update_password' : 'login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authFeedback, setAuthFeedback] = useState('');

  const [activeTab, setActiveTab] = useState('wall');
  const [openSetting,setOpenSetting]=useState('');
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
  const [annForm, setAnnForm] = useState({ title: '', body: '', pinned: false });

  useEffect(() => {
    let alive=true; let revision=0; let recovering=recoveryEntry;
    const {data:listener}=supabase.auth.onAuthStateChange((event,session)=>{
      const ticket=++revision;
      if(event==='PASSWORD_RECOVERY'){recovering=true;setAuthFeedback('');setRecoveryToken('active');setAuthPortal('chorister');setAuthMode('update_password');setCurrentUser(null);setSessionLoading(false);return;}
      if(event==='SIGNED_OUT'){recovering=false;setCurrentUser(null);setStore(INITIAL_DATA);setShowAdminPanel(false);setSessionLoading(false);return;}
      if(recovering){
        if(event==='INITIAL_SESSION' && !recoveryHash){
          setSessionLoading(false);
          if(recoveryError || !session) setAuthFeedback(authErrorMessage(recoveryRedirectError, 'Sıfırlama bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı isteyin.'));
          else setAuthFeedback('Bağlantı doğrulaması bekleniyor. Açılmazsa yeni bağlantı isteyin.');
        }
        return;
      }
      if(event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED') setTimeout(async()=>{
        try {const u=session?.user?await toUser(session.user):null;if(alive&&ticket===revision)setCurrentUser(u);}
        catch(e){if(alive&&ticket===revision)setAuthFeedback(e.message);}
        finally{if(alive&&ticket===revision)setSessionLoading(false);}
      },0);
    });
    if(recoveryEntry && recoveryHash){
      if(!recoveryVerification){
        window.history.replaceState(null,'',RECOVERY_URL);
        recoveryVerification=supabase.auth.verifyOtp({token_hash:recoveryHash,type:'recovery'});
      }
      recoveryVerification.then(({data,error})=>{
        if(!alive)return;
        setSessionLoading(false);
        if(error || !data?.session){setRecoveryToken('');setAuthFeedback(authErrorMessage(error, 'Sıfırlama bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı isteyin.'));return;}
        setRecoveryToken('active');setAuthFeedback('');setCurrentUser(null);setAuthMode('update_password');
      }).catch(error=>{if(alive){setSessionLoading(false);setAuthFeedback(authErrorMessage(error, 'Bağlantı doğrulanamadı. Yeni bağlantı isteyin.'));}});
    }
    return ()=>{alive=false;listener.subscription.unsubscribe();};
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
      .register('/sw.js')
      .then((reg) => {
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
  const choirAnnouncements = useMemo(() => {
    if (!activeChoir) return [];
    return store.announcements
      .filter((a) => a.choirId === activeChoir.id)
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [store.announcements, activeChoir]);

  const unreadCount = useMemo(() => {
    if (!currentUser || currentUser.role !== 'chorister') return 0;
    return choirAnnouncements.filter((a) => !a.readBy?.includes(currentUser.id)).length;
  }, [choirAnnouncements, currentUser]);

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
    e.preventDefault(); setAuthFeedback(''); setAuthSubmitting(true);
    const email = authForm.email.trim().toLowerCase();
    try {
      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: RECOVERY_URL });
        if (error) throw error;
        setAuthFeedback('Şifre sıfırlama bağlantısı için e-postanızı kontrol edin.'); return;
      }
      if (authMode === 'register') {
        if (!authForm.name.trim() || authForm.password.length < 8) throw new Error('Adınızı girin; şifre en az 8 karakter olmalı.');
        const { data, error } = await supabase.auth.signUp({ email, password: authForm.password, options: { emailRedirectTo: REDIRECT_URL, data: { full_name: authForm.name.trim(), requested_role: authPortal } } });
        if (error) throw error;
        if (data.session) await supabase.auth.signOut();
        setAuthMode('login'); setAuthFeedback(authPortal === 'conductor' ? 'Şef hesabı için yönetici onayı gerekir.' : 'E-posta doğrulamasından sonra giriş yapabilirsiniz.'); return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: authForm.password });
      if (error) {
        if (error.code === 'invalid_credentials' || /invalid login credentials/i.test(error.message || '')) {
          throw new Error('E-posta veya şifre yanlış.');
        }
        throw error;
      }
      let user; try { user = await toUser(data.user); } catch(e) { await supabase.auth.signOut(); throw e; }
      if(authPortal==='conductor' && user.conductorRequest==='pending'){await supabase.auth.signOut();throw new Error('Şeflik başvurunuz yönetici onayı bekliyor.');}
      if(authPortal==='conductor' && user.conductorRequest==='rejected'){await supabase.auth.signOut();throw new Error('Şeflik başvurunuz reddedildi.');}
      if (user.role !== authPortal) { await supabase.auth.signOut(); throw new Error('Bu hesap seçilen giriş türü için yetkili değil.'); }
      setCurrentUser(user); setActiveTab(user.role === 'conductor' ? 'wall' : 'choirs');
    } catch (err) { setAuthFeedback(authErrorMessage(err)); } finally { setAuthSubmitting(false); }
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
    if(busy||!activeChoir||activeChoir.conductorId!==currentUser?.id||from===to)return;
    const ids=orderedSongs.map(s=>s.id), a=ids.indexOf(from), b=ids.indexOf(to);
    if(a<0||b<0)return;
    ids.splice(a,1);ids.splice(b,0,from);
    mutate(async()=>checked(await supabase.from('choirs').update({song_order:ids}).eq('id',activeChoir.id).select('id').single()),'Eser sırası kaydedildi.');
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
  const handleCreateChoir=e=>{e.preventDefault();if(!newChoirName.trim())return;mutate(async()=>{const c=checked(await supabase.from('choirs').insert({name:newChoirName.trim(),description:newChoirDesc.trim(),conductor_id:currentUser.id}).select().single());setSelectedChoirId(c.id);setNewChoirName('');setNewChoirDesc('');},'Koro oluşturuldu.');};
  const handleDeleteChoir=id=>{if(window.confirm('Koro silinsin mi?'))mutate(async()=>checked(await supabase.from('choirs').delete().eq('id',id).select().single()),'Koro silindi.');};
  const handleJoinRequest=id=>mutate(async()=>checked(await supabase.from('choir_members').insert({choir_id:id,user_id:currentUser.id,status:'pending'})),'Katılım talebi gönderildi.');
  const handleRequestDecision=(id,uid,approve)=>mutate(async()=>{checked(await (approve?supabase.from('choir_members').update({status:'approved'}):supabase.from('choir_members').delete()).eq('choir_id',id).eq('user_id',uid).eq('status','pending').select().single());if(approve)return await notifyChoir({type:'membership_approved',choir_id:id,target_user_id:uid});},approve?'Korist onaylandı.':'Talep reddedildi.');
  const handleRemoveMember=(id,uid)=>mutate(async()=>checked(await supabase.from('choir_members').delete().eq('choir_id',id).eq('user_id',uid).select().single()),'Üye çıkarıldı.');
  const appendSongFile = (song, category, event) => {
    const file=event.target.files?.[0]; event.target.value='';
    if(!file || busy || activeChoir?.conductorId!==currentUser.id || song.choirId!==activeChoir.id)return;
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
    if(busy||activeChoir?.conductorId!==currentUser.id||song.choirId!==activeChoir.id)throw new Error('İşlem şu anda yapılamıyor.');
    const warning=fileIssue(file,'vocal');if(warning)throw new Error(warning.message);
    setBusy(true);try{const latest=checked(await supabase.from('songs').select('vocal_records').eq('id',song.id).single());const id=crypto.randomUUID(),ext=file.name.split('.').pop(),path=`${song.choirId}/${id}.${ext}`;
    checked(await supabase.storage.from('choir-media').upload(path,file,{contentType:file.type}));
    try{checked(await supabase.from('songs').update({vocal_records:[...(latest.vocal_records||[]),{id,path,title:file.name,ext,part:'Tümü',duration:'Kayıt',mediaType:'audio'}]}).eq('id',song.id).select('id').single());}catch(e){await supabase.storage.from('choir-media').remove([path]);throw e;}
    const notified=await notifyChoir({type:'vocal_record',choir_id:song.choirId,song_id:song.id});try{setStore(await loadStore());}catch{showToast('Kayıt kaydedildi; listeyi yenileyin.');return;}showToast('Ses kaydı eklendi.'+(notified?'':' Bildirim gönderilemedi.'));
    }finally{setBusy(false);}
  };
  const addExistingVideo = song => {
    const raw=window.prompt('YouTube veya Instagram bağlantısı'); if(!raw)return;
    const link=parseVideoLink(raw); if(!link){showToast('Geçersiz video bağlantısı.');return;}
    mutate(async()=>{const latest=checked(await supabase.from('songs').select('instrument_records').eq('id',song.id).single());const records=latest.instrument_records||[];if(records.some(r=>r.externalUrl===link.externalUrl))throw new Error('Bağlantı zaten mevcut.');checked(await supabase.from('songs').update({instrument_records:[...records,{...link,id:crypto.randomUUID(),mediaType:'external',title:link.provider==='youtube'?'YouTube Videosu':'Instagram Videosu'}]}).eq('id',song.id).select('id').single());return await notifyChoir({type:'instrument_record',choir_id:song.choirId,song_id:song.id});},'Video bağlantısı eklendi.');
  };
  const editSongField=(song,column,value)=>{const next=window.prompt(column==='note'?'Şefin notları':'Eser adı',value||'');if(next===null||(column==='title'&&!next.trim()))return;mutate(async()=>checked(await supabase.from('songs').update({[column]:next.trim()}).eq('id',song.id).select('id').single()),'Eser güncellendi.');};
  const archiveSong=(song,restore=false)=>{if(!window.confirm(restore?'Eser aktif repertuvara geri alınsın mı?':'Eser arşive kaldırılsın mı?'))return;mutate(async()=>{checked(await supabase.from('songs').update({archived_at:restore?null:new Date().toISOString()}).eq('id',song.id).select('id').single());setOpenSong(null);},restore?'Eser geri getirildi.':'Eser arşivlendi.');};
  const copyArchivedSong=(song,target)=>{if(!accessibleChoirs.some(c=>c.id===target&&c.conductorId===currentUser.id)||target===song.choirId)return;if(!window.confirm('Eser seçilen koroya kopyalansın mı?'))return;mutate(async()=>{const uploaded=[];let committed=false;try{const source=checked(await supabase.from('songs').select('*').eq('id',song.id).single());if(!source.archived_at)throw new Error('Eser artık arşivde değil.');const copy=async(records,bucket)=>{const out=[];for(const record of records||[]){const {url,...meta}=record;if(!meta.path){out.push({...meta,id:crypto.randomUUID()});continue;}const path=`${target}/${crypto.randomUUID()}-${meta.path.split('/').pop()}`;const blob=checked(await supabase.storage.from(bucket).download(meta.path));checked(await supabase.storage.from(bucket).upload(path,blob));uploaded.push({bucket,path});out.push({...meta,id:crypto.randomUUID(),path});}return out;};const sheets=await copy(source.sheets,'choir-sheets');const vocals=await copy(source.vocal_records,'choir-media');const instruments=await copy(source.instrument_records,'choir-media');checked(await supabase.from('songs').insert({choir_id:target,title:source.title,region:source.region,tone_tempo:source.tone_tempo,status:source.status,note:source.note,sheets,vocal_records:vocals,instrument_records:instruments,created_by:currentUser.id}).select('id').single());committed=true;}finally{if(!committed)for(const {bucket,path} of uploaded)await supabase.storage.from(bucket).remove([path]);}},'Eser koroya kopyalandı.');};
  const deleteExistingSong=song=>{if(!window.confirm('Bu eser ve içerikleri silinsin mi?'))return;mutate(async()=>{checked(await supabase.from('songs').delete().eq('id',song.id).select('id').single());for(const [bucket,records] of [['choir-sheets',song.sheets],['choir-media',[...song.vocalRecords,...song.instrumentRecords]]]){const paths=records.map(r=>r.path).filter(Boolean);if(paths.length)checked(await supabase.storage.from(bucket).remove(paths));}setOpenSong(null);},'Eser silindi.');};
  const handleSheetUpload=e=>{
    const files=Array.from(e.target.files||[]); e.target.value='';
    if(busy || publishing)return;
    const warnings=files.map(f=>fileIssue(f,'sheet')).filter(Boolean);
    if(warnings.length)setFileWarnings(warnings);
    const valid=files.filter(f=>!fileIssue(f,'sheet'));
    setNewSong(p=>({...p,sheets:[...p.sheets,...valid.map(file=>({id:crypto.randomUUID(),name:file.name,mimeType:/\.pdf$/i.test(file.name)?'application/pdf':file.type,file,url:URL.createObjectURL(file)}))]}));
  };
  const handleDeleteSheet=(song,sh)=>{if(!window.confirm('Nota dosyası silinsin mi?'))return;mutate(async()=>{checked(await supabase.from('songs').update({sheets:song.sheets.filter(r=>r.id!==sh.id).map(({url,...r})=>r)}).eq('id',song.id).select().single());if(sh.path)checked(await supabase.storage.from('choir-sheets').remove([sh.path]));},'Nota silindi.');};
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
    e.preventDefault(); if(busy||publishing||!activeChoir||!newSong.title.trim())return;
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
  const handleDeleteSongRecord=(id,category,rid)=>mutate(async()=>{const song=store.songs.find(s=>s.id===id);const key=category==='vocal'?'vocalRecords':'instrumentRecords';const column=category==='vocal'?'vocal_records':'instrument_records';const rec=song[key].find(r=>r.id===rid);checked(await supabase.from('songs').update({[column]:song[key].filter(r=>r.id!==rid).map(({url,...r})=>r)}).eq('id',id).select().single());if(rec?.path)checked(await supabase.storage.from('choir-media').remove([rec.path]));},'Kayıt silindi.');
  const handlePublishAnnouncement=e=>{e.preventDefault();if(!activeChoir||!annForm.title.trim()||!annForm.body.trim())return;mutate(async()=>{const ann=checked(await supabase.from('announcements').insert({choir_id:activeChoir.id,title:annForm.title.trim(),body:annForm.body.trim(),pinned:annForm.pinned,created_by:currentUser.id}).select('id').single());setAnnForm({title:'',body:'',pinned:false});return await notifyChoir({type:'announcement',choir_id:activeChoir.id,announcement_id:ann.id});},'Duyuru yayınlandı.');};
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
                  onClick={async () => { if(authMode==='update_password'){await supabase.auth.signOut();window.location.replace(REDIRECT_URL);return;} setAuthPortal(null); setAuthFeedback(''); }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  ← Seçime Dön
                </button>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${authPortal === 'conductor' ? 'bg-red-100 text-red-800' : 'bg-slate-200 text-slate-800'}`}>
                  {authMode === 'update_password'
                    ? 'Yeni Şifre Belirle'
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
                    <label className="block text-xs font-semibold text-slate-600 mb-1">E-posta</label>
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="ornek@reduvar.app"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>

                  {authMode !== 'reset' ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Şifre</label>
                      <PasswordInput
                        
                        required
                        value={authForm.password}
                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      Kayıtlı e-posta adresinize Supabase Auth üzerinden şifre sıfırlama bağlantısı gönderilir.
                    </p>
                  )}
                </>
              )}

              {authFeedback && (
                <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs font-medium">
                  {authFeedback}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting || (authMode==='update_password' && recoveryToken!=='active')}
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
                  : 'Sıfırlama Bağlantısı Gönder'}
              </button>

              {authMode !== 'update_password' && <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                {authMode !== 'register' ? (
                  <button type="button" onClick={() => { setAuthMode('register'); setAuthFeedback(''); }} className="hover:text-red-700 font-semibold">
                    Yeni Hesap Oluştur
                  </button>
                ) : (
                  <button type="button" onClick={() => { setAuthMode('login'); setAuthFeedback(''); }} className="hover:text-red-700 font-semibold">
                    Zaten Hesabım Var
                  </button>
                )}
                {authMode !== 'reset' ? (
                  <button type="button" onClick={() => { setAuthMode('reset'); setAuthFeedback(''); }} className="hover:text-slate-800">
                    Şifremi Unuttum
                  </button>
                ) : (
                  <button type="button" onClick={() => { setAuthMode('login'); setAuthFeedback(''); }} className="hover:text-slate-800 font-semibold">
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

  const isConductor = currentUser.role === 'conductor';

  const navItems = isConductor
    ? [
        { id: 'wall', label: 'Duvar', icon: Home },
        { id: 'archive', label: 'Eser Arşivi', icon: Folder },
        { id: 'members', label: 'Üyeler', icon: Users, badge: activeChoir?.pendingRequests?.length || 0 },
        { id: 'announcements', label: 'Duyuru', icon: Bell },
        { id: 'apps', label: 'Uygulamalar', icon: CheckCircle2 }
      ]
    : [
        { id: 'wall', label: 'Duvar', icon: Home },
        { id: 'choirs', label: 'Korolarım', icon: Users },
        { id: 'announcements', label: 'Duyuru', icon: Bell, badge: unreadCount },
        { id: 'apps', label: 'Uygulamalar', icon: CheckCircle2 }
      ];

  return (
    <div style={STAFF_BG_STYLE} className="app-shell min-h-screen pb-24">
      {/* ÜST BAŞLIK ÇUBUĞU */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-2 sm:px-4 py-2 sm:py-3 flex flex-nowrap items-center justify-between gap-1 sm:gap-2">
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button type="button" onClick={() => window.location.reload()} title="Sayfayı Yenile" aria-label="Sayfayı Yenile" className="w-8 h-8 sm:w-14 sm:h-14 rounded-full border-2 border-slate-200 overflow-hidden shadow-xs bg-white shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700">
              <img
                src="/icons/icon-192.png"
                alt="REduvar"
                className="w-full h-full object-cover scale-115"
              />
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-xl tracking-tight text-slate-900" aria-label="RE.duvar"><span className="font-extrabold">RE</span><span className="text-red-700 font-extrabold">.</span><span className="font-medium">duvar</span></span>
              </div>
              <div className="text-[9px] sm:text-[11px] text-slate-500 flex items-center gap-1">
                {isOnline ? <Wifi className="w-3 h-3 text-emerald-600" /> : <WifiOff className="w-3 h-3 text-amber-600" />}
                <span className="sm:hidden">{isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</span><span className="hidden sm:inline">{isOnline ? 'Çevrimiçi Stüdyo' : 'Çevrimdışı'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-0.5 sm:gap-2 min-w-0 flex-1">
            <button type="button" onClick={handleInstallPwa} title="Uygulamayı Yükle" aria-label="Uygulamayı Yükle" className="p-1.5 sm:p-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0"><Download className="w-4 h-4 sm:w-5 sm:h-5" /></button>
            {currentUser.isAdmin && <button type="button" onClick={() => setShowAdminPanel(true)} title="Yönetim Paneli" aria-label="Yönetim Paneli" className="p-1.5 sm:p-2 rounded-xl text-red-700 hover:bg-red-50 shrink-0"><ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" /></button>}
            <button type="button" title="Hesabım" aria-label="Hesabım" className="flex items-center gap-1 sm:gap-2 min-w-0" onClick={()=>setActiveTab('account')}>
              <span className="sm:hidden shrink-0"><Avatar id={currentUser.id} name={currentUser.name} size={34} version={avatarVersion}/></span><span className="hidden sm:inline-flex shrink-0"><Avatar id={currentUser.id} name={currentUser.name} size={48} version={avatarVersion}/></span>
              <span className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline gap-x-1 text-left min-w-0"><span className="text-[10px] sm:text-sm font-normal text-slate-600 truncate max-w-[65px] sm:max-w-none">{currentUser.name}</span>{currentUser.username&&<span className="text-[9px] sm:text-xs font-normal text-slate-500 truncate max-w-[65px] sm:max-w-none">@{currentUser.username}</span>}</span>
            </button>
            <button type="button" onClick={()=>setActiveTab('settings')} title="Ayarlar" aria-label="Ayarlar" aria-pressed={activeTab==='settings'} className={`p-1.5 sm:p-2 rounded-xl shrink-0 ${activeTab==='settings'?'bg-red-50 text-red-700':'text-slate-600 hover:bg-slate-100'}`}><Settings className="w-4 h-4 sm:w-5 sm:h-5" /></button>
            <button type="button" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) showToast(error.message); else setCurrentUser(null); }} title="Çıkış Yap" aria-label="Çıkış Yap" className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition shrink-0"><LogOut className="w-4 h-4 sm:w-5 sm:h-5" /></button>
          </div>
        </div>

        {/* KORO SEÇİCİ */}
        {activeTab !== 'wall' && activeTab !== 'account' && accessibleChoirs.length > 0 && (
          <div className="max-w-2xl mx-auto px-4 pb-2.5 flex items-center gap-2">
            <TrebleClef className="w-4 h-4 text-red-700 shrink-0" />
            <div className="relative flex-1 min-w-0">
              <select
                value={selectedChoirId}
                onChange={(e) => setSelectedChoirId(e.target.value)}
                className="w-full appearance-none bg-slate-100/90 border border-slate-200 rounded-xl px-3 py-1.5 pr-8 text-xs font-bold text-slate-800 focus:outline-none focus:border-red-700"
              >
                {accessibleChoirs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Şef: {c.conductorName})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}
      <nav className="bg-white/95 border-t border-slate-200">
        <div className={`max-w-3xl mx-auto py-2 px-2 grid ${isConductor ? 'grid-cols-5' : 'grid-cols-4'}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-1 min-w-0 flex-col items-center justify-center py-1 rounded-none transition ${
                  active ? 'text-red-700 border-b-2 border-red-700' : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  {active ? (
                    <span key={activeTab} className="animate-clef flex items-center gap-0.5 text-red-700">
                      <TrebleClef className="hidden sm:block w-4 h-4" />
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </span>
                  ) : (
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-red-700 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span style={{fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontWeight: 600}} className="mt-1 text-[12px] sm:text-[16px] leading-tight text-center whitespace-nowrap"><span className="sm:hidden">{({add:"Ekle",archive:"Arşiv",apps:"Araçlar",choirs:"Korolarım"})[item.id] || item.label}</span><span className="hidden sm:inline">{item.label}</span></span>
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
        {/* 1. DUVAR / REPERTUVAR */}
        {activeTab === 'wall' && (
          <>
            {!activeChoir ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-xs space-y-3">
                <TrebleClef className="w-10 h-10 text-red-700 mx-auto" />
                <h2 className="font-bold text-slate-900">Henüz Aktif Bir Koronuz Yok</h2>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  {isConductor
                    ? 'Ayarlar bölümünden ilk koronuzu oluşturarak eser ve kayıt eklemeye başlayabilirsiniz.'
                    : 'Korolarım sekmesinden şeflerin korolarını listeleyip katılım talebi gönderebilirsiniz.'}
                </p>
                <button
                  onClick={() => setActiveTab(isConductor ? 'settings' : 'choirs')}
                  className="px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-bold"
                >
                  {isConductor ? 'Koro Oluştur' : 'Korolara Göz At'}
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                {accessibleChoirs.map(c => {
                  const expanded = choirOpen && activeChoir.id === c.id;
                  return <section key={c.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <button type="button" aria-expanded={expanded} onClick={()=>{setSelectedChoirId(c.id);setChoirOpen(!expanded);setSortChoir(null);setOpenSong(null);setSearchQuery('');setStatusFilter('Tümü');}} className="w-full flex items-center gap-3 p-4 text-left">
                      <span className="w-11 h-11 rounded-xl bg-red-700 text-white shrink-0 flex items-center justify-center">{expanded ? <FolderOpen className="w-5 h-5"/> : <Folder className="w-5 h-5"/>}</span>
                      <span className="flex-1 min-w-0"><span className="block font-bold text-red-800 break-words">{c.name}</span><span className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-slate-500"><Music className="w-3 h-3"/>{store.songs.filter(s=>s.choirId===c.id&&!s.archived_at).length} eser <span>·</span><Users className="w-3 h-3"/>{c.approvedCount ?? '—'} korist</span></span>
                      <ChevronDown className={`w-4 h-4 text-red-700 ${expanded?'rotate-180':'-rotate-90'}`}/>
                    </button>
                    {expanded && <div className="re-folder-enter mx-2 sm:mx-4 mb-3 divide-y divide-slate-100">
                <NotaStudio key={c.id} choir={c} songs={allChoirSongs} editable={isConductor && c.conductorId===currentUser.id}/>
                {/* Eser Kartları */}
                {choirSongs.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-xs text-slate-500">
                    Bu filtreye uygun eser bulunamadı.
                  </div>
                ) : (
                  choirSongs.map((song,index) => {
                    const filteredVocals = song.vocalRecords;
                    const canEdit=isConductor && activeChoir.conductorId===currentUser.id;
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
                          <div className="flex justify-between text-xs font-bold mb-2"><span>ŞEFİN NOTLARI</span>{canEdit&&<button onClick={()=>editSongField(song,'note',song.note)}>+ Düzenle</button>}</div>
                          <p className="text-xs text-slate-600 whitespace-pre-wrap">{song.note||'Henüz not eklenmedi.'}</p>
                        </div>
                        <div className="p-4 border-b border-slate-100">
                          <div className="flex justify-between text-xs font-bold mb-2"><span>NOTA ({song.sheets.length})</span>{uploadControl('sheet','.pdf,.jpg,.jpeg,.png,.webp,.gif')}</div>
                          {!song.sheets.length&&<p className="text-xs text-slate-400">Henüz nota eklenmedi.</p>}
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {song.sheets.map((sh, idx) => (
                                <div key={sh.id} className="shrink-0 w-28 space-y-1">
                                {isPdfSheet(sh) ? <button type="button" onClick={()=>{setZoomImage(sh);setZoomLevel(1);}} className="flex flex-col items-center justify-center w-full h-32 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold p-2 break-all"><span>PDF</span><span>{sh.name}</span><span>Notayı Aç</span></button> : <button
                                  onClick={() => { setZoomImage(sh); setZoomLevel(1); }}
                                  className="relative shrink-0 w-24 h-32 rounded-xl border border-slate-200 overflow-hidden group"
                                >
                                  <img src={sh.url} alt={`Sayfa ${idx + 1}`} className="w-full h-full object-cover" />
                                  <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[10px] px-1.5 py-0.5 rounded">
                                    S.{idx + 1}
                                  </span>
                                </button>}
                                <div className="flex justify-center gap-2"><button type="button" title="Notayı indir" onClick={()=>downloadSheet(sh)}><Download className="w-4 h-4" /></button>{isConductor && activeChoir?.conductorId===currentUser.id && <button type="button" title="Notayı sil" onClick={()=>handleDeleteSheet(song,sh)}><Trash2 className="w-4 h-4 text-red-700" /></button>}</div>
                                </div>
                              ))}
                            </div>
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
                                        <audio controls src={rec.url} className="w-full h-8 mt-1.5" />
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
                                      {isConductor && (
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
                                    <div key={rec.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2">
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                          {isVid && (
                                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white text-[10px] font-bold flex items-center gap-1">
                                              <Video className="w-3 h-3" /> Video
                                            </span>
                                          )}
                                          <span className="text-xs font-bold text-slate-800 truncate">{rec.title}</span>
                                        </div>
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
                                              className="w-full max-h-60 rounded-lg mt-2 bg-black"
                                            />
                                          ) : (
                                            <SazPlayer rec={rec}/>
                                          )
                                        ) : (
                                          <div className="text-[11px] text-slate-400 mt-0.5">{rec.duration} • Enstrüman Eşlik</div>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-1">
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
                                        {isConductor && (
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{song.instrumentRecords.filter(r=>r.mediaType==='external').map(r=><VideoPreview key={`${r.id}-${r.externalUrl}`} record={r} onDelete={canEdit?()=>handleDeleteSongRecord(song.id,'instrument',r.id):undefined}/>)}</div></div>
                        <ReportContent choirId={c.id} targetId={song.id} targetType="song"/>
                        {canEdit&&<div className="flex justify-end gap-4 border-t pt-3 text-xs font-bold"><button onClick={()=>editSongField(song,'title',song.title)}>Düzenle</button><button disabled={busy} onClick={()=>archiveSong(song)}>Arşivle</button><button className="text-red-700" onClick={()=>deleteExistingSong(song)}>Eseri sil</button></div>}
                        </div>
                        </div>}
                      </article>
                    );
                  })
                )}
                    {isConductor&&c.conductorId===currentUser.id&&<div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2"><button className="flex items-center gap-1 text-red-700 p-2 text-sm" style={{fontFamily:'Georgia, serif',fontStyle:'italic'}} onClick={()=>{setSelectedChoirId(c.id);setActiveTab('add');}}><Plus className="w-4 h-4"/>Yeni Eser Ekle</button><button type="button" aria-pressed={sortChoir===c.id} disabled={busy||!!dragging} className={`px-3 py-2 rounded-lg text-xs ${sortChoir===c.id?'bg-red-50 text-red-800':'text-slate-600'}`} onClick={()=>{setSortChoir(sortChoir===c.id?null:c.id);setOpenSong(null);}}>↕ {sortChoir===c.id?'Bitir':'Sırala'}</button></div>}
                    </div>}
                  </section>;
                })}
                </div>
              </>
            )}
            <MusicFactsBanner/>
          </>
        )}

        {/* 2. YENİ ESER EKLE (ŞEF) */}
        {activeTab==='archive' && isConductor && <section className="bg-white rounded-2xl border p-4 space-y-3"><h2 className="font-bold text-red-800">Eser Arşivi</h2><input className="w-full border rounded-xl p-3 text-sm" placeholder="Eser veya yöre ara…" value={archiveSearch} onChange={e=>setArchiveSearch(e.target.value)}/>{store.songs.filter(s=>s.archived_at&&accessibleChoirs.some(c=>c.id===s.choirId&&c.conductorId===currentUser.id)&&`${s.title} ${s.region}`.toLocaleLowerCase('tr').includes(archiveSearch.toLocaleLowerCase('tr'))).map(song=><article key={song.id} className="border rounded-xl p-3 space-y-2"><h3 className="font-bold">{song.title}</h3><p className="text-xs text-slate-500">{accessibleChoirs.find(c=>c.id===song.choirId)?.name} · {song.region}</p><p className="text-xs">{song.sheets.length} nota · {song.vocalRecords.length} ses · {song.instrumentRecords.length} saz/video</p><div className="flex flex-wrap gap-2"><button disabled={busy} className={toolButton} onClick={()=>archiveSong(song,true)}>Arşivden Getir</button><button disabled={busy} className={toolButton} onClick={()=>deleteExistingSong(song)}>Arşivden Sil</button></div><select className="w-full border rounded p-2 text-sm" value={archiveTargets[song.id]||''} onChange={e=>setArchiveTargets(v=>({...v,[song.id]:e.target.value}))}><option value="">Başka koro seç</option>{accessibleChoirs.filter(c=>c.conductorId===currentUser.id&&c.id!==song.choirId).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button className={toolButton} disabled={busy||!archiveTargets[song.id]} onClick={()=>copyArchivedSong(song,archiveTargets[song.id])}>Koroya Aktar</button></article>)}{!store.songs.some(s=>s.archived_at&&accessibleChoirs.some(c=>c.id===s.choirId&&c.conductorId===currentUser.id))&&<p className="text-sm text-slate-500">Henüz arşivlenmiş eser yok.</p>}</section>}
        {activeTab === 'apps' && (activeChoir ? <Attendance key={currentUser.id+activeChoir.id} choir={activeChoir} user={currentUser} users={store.users}/> : <p>Önce bir koroya katılın.</p>)}
        {activeTab === 'add' && isConductor && (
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

        {/* 3. ÜYELER (ŞEF) */}
        {activeTab === 'members' && isConductor && activeChoir && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-4 space-y-2"><h3 className="font-bold">Korist ekle</h3><select className="w-full border rounded p-2" value="" onChange={e=>{const uid=e.target.value;if(uid)mutate(async()=>{checked(await supabase.from('choir_members').insert({choir_id:activeChoir.id,user_id:uid,status:'approved'}));return await notifyChoir({type:'membership_approved',choir_id:activeChoir.id,target_user_id:uid});},'Korist eklendi.');}}><option value="">Korist seçin</option>{store.users.filter(u=>u.role==='chorister'&&!activeChoir.memberIds.includes(u.id)&&!activeChoir.pendingRequests.some(r=>r.userId===u.id)).map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-red-700" />
                Katılım Talepleri ({activeChoir.pendingRequests.length})
              </h3>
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
                      <button
                        onClick={() => handleRequestDecision(activeChoir.id, req.userId, false)}
                        className="px-3 py-1.5 rounded-xl bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reddet
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Aktif Koro Üyeleri ({activeChoir.memberIds.length})
              </h3>
              {activeChoir.memberIds.map((mId) => {
                const u = store.users.find((usr) => usr.id === mId);
                return (
                  <div key={mId} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900"><Avatar id={mId} name={u?.name}/> {u?.name || mId}</div>
                      <div className="text-[11px] text-slate-500">{u?.email || 'Koro Üyesi'}</div>
                    </div>
                    <button
                      onClick={() => handleRemoveMember(activeChoir.id, mId)}
                      className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold"
                    >
                      Çıkar
                    </button>
                  </div>
                );
              })}
            </div>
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
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Üyesiniz
                    </span>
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
            {isConductor && activeChoir && (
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
                    <span className="text-[11px] text-slate-400">{ann.createdAt}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.body}</p><ReportContent choirId={activeChoir.id} targetId={ann.id} targetType="announcement"/>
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
{isConductor ? <SettingsAccordion id="choirs" title="Koro Yönetimi" Icon={Folder} open={openSetting} setOpen={setOpenSetting}>                <form onSubmit={handleCreateChoir} className="space-y-2">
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
                  <button type="submit" className="w-full py-2 rounded-xl bg-red-700 text-white text-xs font-bold">
                    + Yeni Koro Oluştur
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {accessibleChoirs.map((c) => (
                    <div key={c.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-500">{c.memberIds.length} üye</div>
                      </div>
                      {accessibleChoirs.length > 1 && (
                        <button
                          onClick={() => handleDeleteChoir(c.id)}
                          className="p-1.5 rounded-lg text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
</SettingsAccordion> : <SettingsAccordion id="choirs" title="Korolarım" Icon={Folder} open={openSetting} setOpen={setOpenSetting}><button className={toolButton} onClick={()=>setActiveTab("choirs")}>Korolarım / Koroya Katıl</button></SettingsAccordion>}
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
