import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabase';
import AdminPanel from './components/AdminPanel';
import {
  Music, Users, Bell, Settings, Plus, Home, LogOut, Check, X,
  Download, Trash2, Search, ZoomIn, ZoomOut,
  Upload, Pin, Wifi, WifiOff, Smartphone, ShieldCheck, ChevronDown,
  FileAudio, Mic, Guitar, UserPlus, Clock, CheckCircle2, Eye, Video
} from 'lucide-react';

// Özel SVG Sol Anahtarı ve Müzikal Motifler
const TrebleClef = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 36 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.8 49.6c-2.8 1.5-6.5.9-8.5-1.5-2.1-2.5-1.9-6.3.5-8.5 2.1-1.9 5.3-2.1 7.6-.4 1.6 1.2 2.4 3.2 2 5.1-.3 1.4-1.3 2.5-2.6 2.9-.7.2-1.4-.2-1.6-.9-.2-.7.2-1.4.9-1.6.5-.2.8-.6.9-1.1.2-.8-.2-1.7-.9-2.2-1.2-.9-2.9-.8-4 .2-1.3 1.2-1.4 3.2-.3 4.5 1.2 1.4 3.3 1.7 4.9.8 2.4-1.3 3.6-4.2 3.1-7.1l-2.3-13.5c-4.2 2.9-7.1 7.4-7.1 12.6 0 7.7 6.3 14 14 14 3.5 0 6.8-1.3 9.3-3.5.5-.5 1.3-.4 1.8.1.5.5.4 1.3-.1 1.8-3 2.7-6.9 4.2-11 4.2-9.1 0-16.6-7.4-16.6-16.6 0-6.4 3.7-12.1 9.2-14.9L19 11.4c-.7-3.9.9-7.9 4.1-10.2.6-.4 1.4-.3 1.8.3.2.3.3.7.2 1l-2.8 14.3 2.4 14.1c.8 4.4-1.1 8.8-4.9 10.7zM22 6.2c-1.3 1.5-1.8 3.6-1.4 5.6l1.2 6.8 1.8-9.3c.2-1.1-.4-2.3-1.6-3.1z" />
  </svg>
);

const STAFF_BG_STYLE = {
  backgroundColor: '#f8fafc',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='210' viewBox='0 0 420 210'%3E%3Cg stroke='%2394a3b8' stroke-opacity='0.28' stroke-width='1' fill='none'%3E%3Cline x1='0' y1='30' x2='420' y2='30'/%3E%3Cline x1='0' y1='39' x2='420' y2='39'/%3E%3Cline x1='0' y1='48' x2='420' y2='48'/%3E%3Cline x1='0' y1='57' x2='420' y2='57'/%3E%3Cline x1='0' y1='66' x2='420' y2='66'/%3E%3Cline x1='0' y1='135' x2='420' y2='135'/%3E%3Cline x1='0' y1='144' x2='420' y2='144'/%3E%3Cline x1='0' y1='153' x2='420' y2='153'/%3E%3Cline x1='0' y1='162' x2='420' y2='162'/%3E%3Cline x1='0' y1='171' x2='420' y2='171'/%3E%3C/g%3E%3Cg fill='%23b91c1c' fill-opacity='0.14' stroke='%23b91c1c' stroke-opacity='0.14'%3E%3Cpath d='M30,22 C22,29 24,42 36,52 C45,60 47,71 40,78 C35,83 25,80 24,71 C23,64 31,60 36,63' fill='none' stroke-width='1.8'/%3E%3Cpath d='M35,15 L35,84 C35,90 31,93 26,92' fill='none' stroke-width='1.6'/%3E%3Ccircle cx='26' cy='92' r='3'/%3E%3Cellipse cx='118' cy='48' rx='5' ry='3.5' transform='rotate(-15 118 48)'/%3E%3Cline x1='123' y1='48' x2='123' y2='22' stroke-width='1.5'/%3E%3Cellipse cx='172' cy='39' rx='5' ry='3.5' transform='rotate(-15 172 39)'/%3E%3Cline x1='177' y1='39' x2='177' y2='13' stroke-width='1.5'/%3E%3Cline x1='123' y1='22' x2='177' y2='13' stroke-width='2.5'/%3E%3Cpath d='M235,127 C227,134 229,147 241,157 C250,165 252,176 245,183 C240,188 230,185 229,176 C228,169 236,165 241,168' fill='none' stroke-width='1.8'/%3E%3Cpath d='M240,120 L240,189 C240,195 236,198 231,197' fill='none' stroke-width='1.6'/%3E%3Ccircle cx='231' cy='197' r='3'/%3E%3Cellipse cx='315' cy='153' rx='5' ry='3.5' transform='rotate(-15 315 153)'/%3E%3Cline x1='320' y1='153' x2='320' y2='127' stroke-width='1.5'/%3E%3Cpath d='M320,127 C329,130 331,138 328,144' fill='none' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E")`,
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
const INITIAL_DATA = {users: [], choirs: [], songs: [], announcements: [], lists: []};
const REDIRECT_URL = window.location.origin + window.location.pathname;
const checked = ({data,error}) => { if(error) throw error; return data; };
const toUser = async (user) => {
  const p = checked(await supabase.from('profiles').select('id,full_name,role,is_admin').eq('id',user.id).single());
  return {id:p.id,name:p.full_name,email:user.email,role:p.role,isAdmin:p.is_admin};
};
const mediaUrl = async (r,bucket) => r.path ? {...r,url:checked(await supabase.storage.from(bucket).createSignedUrl(r.path,3600)).signedUrl} : r;
async function loadStore(){
 const [users,choirs,members,songs,anns,lists] = (await Promise.all([
 supabase.from('profiles').select('id,full_name,role,is_admin'),supabase.from('choirs').select('*'),supabase.from('choir_members').select('*'),supabase.from('songs').select('*').order('created_at',{ascending:false}),supabase.from('announcements').select('*').order('created_at',{ascending:false}),supabase.from('choir_lists').select('*').order('created_at') ])).map(checked);
 const name=id=>users.find(u=>u.id===id)?.full_name||'Kullanıcı';
 return {lists,users:users.map(u=>({...u,name:u.full_name})),choirs:choirs.map(c=>({...c,conductorId:c.conductor_id,conductorName:name(c.conductor_id),memberIds:members.filter(m=>m.choir_id===c.id&&m.status==='approved').map(m=>m.user_id),pendingRequests:members.filter(m=>m.choir_id===c.id&&m.status==='pending').map(m=>({userId:m.user_id,userName:name(m.user_id),date:new Date(m.created_at).toLocaleDateString('tr-TR')}))})),songs:await Promise.all(songs.map(async r=>({...r,choirId:r.choir_id,toneTempo:r.tone_tempo||'',region:r.region||'',sheets:await Promise.all((r.sheets||[]).map(x=>mediaUrl(x,'choir-sheets'))),vocalRecords:await Promise.all((r.vocal_records||[]).map(x=>mediaUrl(x,'choir-media'))),instrumentRecords:await Promise.all((r.instrument_records||[]).map(x=>mediaUrl(x,'choir-media')))}))),announcements:anns.map(a=>({...a,choirId:a.choir_id,readBy:a.read_by||[],createdAt:new Date(a.created_at).toLocaleString('tr-TR')}))};
}

export default function App() {
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [store, setStore] = useState(INITIAL_DATA);
  const [busy,setBusy]=useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [authPortal, setAuthPortal] = useState(null); // null | 'conductor' | 'chorister'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authFeedback, setAuthFeedback] = useState('');

  const [activeTab, setActiveTab] = useState('wall');
  const [selectedChoirId, setSelectedChoirId] = useState('choir-1');
  const [listDraft,setListDraft]=useState(null);
  const [openLists,setOpenLists]=useState({});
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
    let alive=true; let revision=0;
    const {data:listener}=supabase.auth.onAuthStateChange((event,session)=>{
      const ticket=++revision;
      if(event==='PASSWORD_RECOVERY'){setRecoveryToken('active');setAuthPortal('chorister');setAuthMode('update_password');setCurrentUser(null);setSessionLoading(false);return;}
      if(event==='SIGNED_OUT'){setCurrentUser(null);setStore(INITIAL_DATA);setShowAdminPanel(false);setSessionLoading(false);return;}
      if(event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED') setTimeout(async()=>{
        try {const u=session?.user?await toUser(session.user):null;if(alive&&ticket===revision)setCurrentUser(u);}
        catch(e){if(alive&&ticket===revision)setAuthFeedback(e.message);}
        finally{if(alive&&ticket===revision)setSessionLoading(false);}
      },0);
    });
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
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .register('./sw.js')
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

  const choirSongs = useMemo(() => {
    if (!activeChoir) return [];
    return store.songs.filter((s) => {
      if (s.choirId !== activeChoir.id) return false;
      const matchesStatus = statusFilter === 'Tümü' || s.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.toneTempo.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [store.songs, activeChoir, statusFilter, searchQuery]);

  const allChoirSongs=store.songs.filter(s=>s.choirId===activeChoir?.id);
  const choirLists=(store.lists||[]).filter(l=>l.choir_id===activeChoir?.id);
  const visibleLists=choirLists.filter(l=>l.published||currentUser?.role==='conductor');
  const assignedIds=new Set(visibleLists.flatMap(l=>l.song_ids));
  const groups=[...visibleLists.map(l=>({...l,items:l.song_ids.map(id=>choirSongs.find(s=>s.id===id)).filter(Boolean)})),{id:'pool',name:currentUser?.role==='conductor'?'Eser Havuzu':'Diğer Eserler',items:currentUser?.role==='conductor'?choirSongs:choirSongs.filter(s=>!assignedIds.has(s.id))}];
  useEffect(()=>{setListDraft(null);setOpenLists({});},[activeChoir?.id,currentUser?.id]);
  const saveList=()=>{
    if(!listDraft?.name.trim()||!activeChoir||listDraft.choir_id!==activeChoir.id)return;
    const d=listDraft;
    mutate(async()=>{
      const values={choir_id:activeChoir.id,name:d.name.trim(),song_ids:d.song_ids.filter(id=>allChoirSongs.some(s=>s.id===id)),published:d.published};
      checked(await (d.id?supabase.from('choir_lists').update(values).eq('id',d.id).eq('choir_id',activeChoir.id):supabase.from('choir_lists').insert(values)).select().single());
      setListDraft(null);
      if(d.published&&!d.wasPublished){const ann=checked(await supabase.from('announcements').insert({choir_id:activeChoir.id,title:'Yeni repertuvar: '+values.name,body:'Yeni repertuvar yayımlandı. Koro ekranından eserleri inceleyebilirsiniz.',created_by:currentUser.id}).select('id').single());return await notifyChoir({type:'announcement',choir_id:activeChoir.id,announcement_id:ann.id});}
    },'Repertuvar kaydedildi.');
  };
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
    if (newPasswordForm.password.length < 8 || newPasswordForm.password !== newPasswordForm.confirmPassword) {
      setAuthFeedback('Şifre en az 8 karakter olmalı ve iki alan eşleşmelidir.'); return;
    }
    setAuthSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPasswordForm.password });
      if (error) throw error;
      await supabase.auth.signOut();
      setRecoveryToken(''); setAuthMode('login'); setAuthFeedback('Şifreniz güncellendi. Tekrar giriş yapın.');
    } catch (err) { setAuthFeedback(err.message); } finally { setAuthSubmitting(false); }
  };
  const handleAuthSubmit = async (e) => {
    e.preventDefault(); setAuthFeedback(''); setAuthSubmitting(true);
    const email = authForm.email.trim().toLowerCase();
    try {
      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: REDIRECT_URL });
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
      if (error) throw error;
      let user; try { user = await toUser(data.user); } catch(e) { await supabase.auth.signOut(); throw e; }
      if (user.role !== authPortal) { await supabase.auth.signOut(); throw new Error('Bu hesap seçilen giriş türü için yetkili değil.'); }
      setCurrentUser(user); setActiveTab(user.role === 'conductor' ? 'wall' : 'choirs');
    } catch (err) { setAuthFeedback(err.message || 'İşlem başarısız.'); } finally { setAuthSubmitting(false); }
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
  const mutate = async (fn,msg) => {if(busy)return;setBusy(true);try{const result=await fn();setStore(await loadStore());if(msg)showToast(msg+(result===false?" Bildirim gönderimi tamamlanamadı.":""));}catch(e){showToast(e.message||'İşlem başarısız.');}finally{setBusy(false);}};
  const handleCreateChoir=e=>{e.preventDefault();if(!newChoirName.trim())return;mutate(async()=>{const c=checked(await supabase.from('choirs').insert({name:newChoirName.trim(),description:newChoirDesc.trim(),conductor_id:currentUser.id}).select().single());setSelectedChoirId(c.id);setNewChoirName('');setNewChoirDesc('');},'Koro oluşturuldu.');};
  const handleDeleteChoir=id=>{if(window.confirm('Koro silinsin mi?'))mutate(async()=>checked(await supabase.from('choirs').delete().eq('id',id).select().single()),'Koro silindi.');};
  const handleJoinRequest=id=>mutate(async()=>checked(await supabase.from('choir_members').insert({choir_id:id,user_id:currentUser.id,status:'pending'})),'Katılım talebi gönderildi.');
  const handleRequestDecision=(id,uid,approve)=>mutate(async()=>{checked(await (approve?supabase.from('choir_members').update({status:'approved'}):supabase.from('choir_members').delete()).eq('choir_id',id).eq('user_id',uid).eq('status','pending').select().single());if(approve)return await notifyChoir({type:'membership_approved',choir_id:id,target_user_id:uid});},approve?'Korist onaylandı.':'Talep reddedildi.');
  const handleRemoveMember=(id,uid)=>mutate(async()=>checked(await supabase.from('choir_members').delete().eq('choir_id',id).eq('user_id',uid).select().single()),'Üye çıkarıldı.');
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
      checked(await supabase.storage.from(bucket).upload(path,file,r.mimeType?{contentType:r.mimeType}:undefined));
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
      showToast('Tarayıcı menüsünden "Ana Ekrana Ekle" seçeneğiyle yükleyebilirsiniz.');
    }
  };

  // GİRİŞ EKRANI
  if (!currentUser) {
    return (
      <div style={STAFF_BG_STYLE} className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          <div className="p-6 text-center border-b border-slate-100 bg-gradient-to-b from-red-50/60 to-white">
            <div className="w-32 h-32 mx-auto rounded-full shadow-lg border-4 border-white overflow-hidden mb-3 bg-white flex items-center justify-center">
              <img
                src="/icons/icon-192.png"
                alt="REduvar Logo"
                className="w-full h-full object-cover scale-115"
              />
            </div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">REduvar</h1>
              <span className="px-2 py-0.5 text-xs font-bold bg-red-700 text-white rounded-md">ŞEF</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5">
              <TrebleClef className="w-3.5 h-3.5 text-red-700" />
              Koro Repertuvar, Nota ve Ses Stüdyosu
            </p>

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
                  onClick={() => { setAuthPortal(null); setAuthFeedback(''); }}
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
                    Sıfırlama bağlantınız doğrulandı. Yeni şifrenizi belirleyerek uygulamaya doğrudan giriş yapabilirsiniz.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Yeni Şifre</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPasswordForm.password}
                      onChange={(e) => setNewPasswordForm({ ...newPasswordForm, password: e.target.value })}
                      placeholder="En az 6 karakter"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-red-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Yeni Şifre (Tekrar)</label>
                    <input
                      type="password"
                      required
                      minLength={6}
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
                      <input
                        type="password"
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
                disabled={authSubmitting}
                className="w-full py-3 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold text-sm shadow-sm transition"
              >
                {authSubmitting
                  ? 'Gönderiliyor...'
                  : authMode === 'update_password'
                  ? 'Yeni Şifreyi Kaydet ve Giriş Yap'
                  : authMode === 'login'
                  ? 'Giriş Yap'
                  : authMode === 'register'
                  ? 'Hesap Oluştur'
                  : 'Sıfırlama Bağlantısı Gönder'}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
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
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const isConductor = currentUser.role === 'conductor';

  const navItems = isConductor
    ? [
        { id: 'wall', label: 'Duvar', icon: Home },
        { id: 'add', label: 'Eser Ekle', icon: Plus },
        { id: 'members', label: 'Üyeler', icon: Users, badge: activeChoir?.pendingRequests?.length || 0 },
        { id: 'announcements', label: 'Duyuru', icon: Bell },
        { id: 'settings', label: 'Ayarlar', icon: Settings }
      ]
    : [
        { id: 'wall', label: 'Duvar', icon: Home },
        { id: 'choirs', label: 'Korolarım', icon: Users },
        { id: 'announcements', label: 'Duyuru', icon: Bell, badge: unreadCount },
        { id: 'settings', label: 'Ayarlar', icon: Settings }
      ];

  return (
    <div style={STAFF_BG_STYLE} className="min-h-screen pb-24">
      {/* ÜST BAŞLIK ÇUBUĞU */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-14 h-14 rounded-full border-2 border-slate-200 overflow-hidden shadow-xs bg-white shrink-0">
              <img
                src="/icons/icon-192.png"
                alt="REduvar"
                className="w-full h-full object-cover scale-115"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base text-slate-900 tracking-tight">REduvar</span>
                <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${isConductor ? 'bg-red-700 text-white' : 'bg-slate-800 text-white'}`}>
                  {isConductor ? 'ŞEF' : 'KORİST'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                {isOnline ? <Wifi className="w-3 h-3 text-emerald-600" /> : <WifiOff className="w-3 h-3 text-amber-600" />}
                <span>{isOnline ? 'Çevrimiçi Stüdyo' : 'Çevrimdışı'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser.isAdmin && (            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="px-2.5 py-1.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition"
            >
              Yönetim Paneli
            </button>)}
            <button
              onClick={handleInstallPwa}
              title="Uygulamayı Yükle"
              className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1 transition"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Uygulamayı Yükle</span>
            </button>
            <button
              onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) showToast(error.message); else setCurrentUser(null); }}
              title="Çıkış Yap"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KORO SEÇİCİ */}
        {accessibleChoirs.length > 0 && (
          <div className="max-w-2xl mx-auto px-4 pb-2.5 flex items-center gap-2">
            <TrebleClef className="w-4 h-4 text-red-700 shrink-0" />
            <div className="relative flex-1">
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
          <section role="alertdialog" aria-modal="true" aria-labelledby="file-warning-title" className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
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
                    ? 'Ayarlar sekmesinden ilk koronuzu oluşturarak eser ve kayıt eklemeye başlayabilirsiniz.'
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
                <div className="bg-white rounded-2xl p-4 text-center border border-slate-200"><h2 className="text-xl font-extrabold text-red-800">{activeChoir.name}</h2><p className="text-xs text-slate-500">{visibleLists.length} repertuvar · {allChoirSongs.length} eser</p></div>
                {isConductor && <div className="bg-white rounded-2xl p-4 space-y-3 border border-slate-200">
                  <button disabled={busy} className="bg-red-700 text-white rounded-xl p-3 w-full font-bold" onClick={()=>setListDraft({choir_id:activeChoir.id,name:'',song_ids:[],published:false,wasPublished:false})}>+ Yeni Repertuvar Oluştur</button>
                  {listDraft?.choir_id===activeChoir.id && <div className="space-y-2">
                    <input className="border rounded-xl p-2 w-full" placeholder="Repertuvar adı" value={listDraft.name} onChange={e=>setListDraft(d=>({...d,name:e.target.value}))}/>
                    <p className="text-xs font-bold">Eser seçin</p>
                    {allChoirSongs.map(song=><label key={song.id} className="flex gap-2 items-center text-sm"><input type="checkbox" checked={listDraft.song_ids.includes(song.id)} onChange={e=>setListDraft(d=>({...d,song_ids:e.target.checked?[...d.song_ids,song.id]:d.song_ids.filter(id=>id!==song.id)}))}/>{song.title}</label>)}
                    <p className="text-xs font-bold">Eser sırası</p>
                    {listDraft.song_ids.map((id,i)=><div key={id} className="flex gap-2 items-center text-sm"><span className="flex-1">{i+1}. {allChoirSongs.find(s=>s.id===id)?.title||'Silinmiş eser'}</span>{[-1,1].map(delta=><button key={delta} disabled={i+delta<0||i+delta>=listDraft.song_ids.length} className="border rounded p-2 disabled:opacity-30" onClick={()=>setListDraft(d=>{const ids=[...d.song_ids];[ids[i],ids[i+delta]]=[ids[i+delta],ids[i]];return {...d,song_ids:ids};})}>{delta===-1?'↑':'↓'}</button>)}</div>)}
                    <label className="flex gap-2 text-sm"><input type="checkbox" checked={listDraft.published} onChange={e=>setListDraft(d=>({...d,published:e.target.checked}))}/>Koristlere yayımla</label>
                    <button disabled={busy||!listDraft.name.trim()} onClick={saveList} className="bg-red-700 text-white rounded p-2 disabled:opacity-50">Kaydet</button> <button onClick={()=>setListDraft(null)} className="border rounded p-2">Vazgeç</button>
                  </div>}
                </div>}
                {/* Arama ve Filtreleme */}
                <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Eser adı, yöre veya makam ara..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-red-700"
                    />
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                    {['Tümü', 'Bu Hafta Çalışılacaklar', 'Konser Repertuvarı', 'Arşiv'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
                          statusFilter === st ? 'bg-red-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Eser Kartları */}
                {groups.map(group=><section key={group.id} className="space-y-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-3">
                    <button className="w-full flex justify-between text-left font-bold text-red-800" aria-expanded={!!openLists[group.id]} onClick={()=>setOpenLists(o=>({...o,[group.id]:!o[group.id]}))}><span>{group.name} · {group.items.length} eser {group.id!=='pool'&&!group.published?'(Taslak)':''}</span><span>{openLists[group.id]?'▲':'▼'}</span></button>
                    {isConductor&&group.id!=='pool'&&<div className="flex gap-3 mt-2 text-xs"><button onClick={()=>setListDraft({...group,wasPublished:group.published})}>Düzenle</button><button disabled={busy} className="text-red-700" onClick={()=>{if(confirm('Repertuvar silinsin mi? Eserler korunacak.'))mutate(async()=>{checked(await supabase.from('choir_lists').delete().eq('id',group.id).eq('choir_id',activeChoir.id));},'Repertuvar silindi.');}}>Sil</button></div>}
                  </div>
                {openLists[group.id] && (group.items.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-xs text-slate-500">
                    Bu filtreye uygun eser bulunamadı.
                  </div>
                ) : (
                  group.items.map((song,index) => {
                    const filteredVocals = song.vocalRecords;
                    return (
                      <article key={song.id} className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <TrebleClef className="w-4 h-4 text-red-700 shrink-0" />
                              <h3 className="font-extrabold text-base text-slate-900">{index+1}. {song.title}</h3>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {song.region} • {song.toneTempo}
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-[11px] font-bold">
                            {song.status}
                          </span>
                        </div>

                        {song.note && (
                          <div className="px-4 py-2.5 bg-amber-50/70 border-b border-amber-100 text-xs text-slate-700">
                            <span className="font-bold text-red-800">Şef Notu:</span> {song.note}
                          </div>
                        )}

                        {/* Nota Görselleri */}
                        {song.sheets?.length > 0 && (
                          <div className="p-4 border-b border-slate-100">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                              Nota Dosyaları ({song.sheets.length})
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {song.sheets.map((sh, idx) => (
                                <div key={sh.id} className="shrink-0 w-28 space-y-1">
                                {isPdfSheet(sh) ? <a href={sh.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center w-full h-32 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold p-2 break-all"><span>PDF</span><span>{sh.name}</span><span>Notayı Aç</span></a> : <button
                                  onClick={() => { setZoomImage(sh.url); setZoomLevel(1); }}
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
                        )}

                        {/* İki Bağımsız Kategori: SES KAYDI ve SAZ KAYDI */}
                        <div className="p-4 space-y-4">
                          {/* SES KAYDI */}
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-extrabold text-red-700 flex items-center gap-1.5">
                                <Mic className="w-3.5 h-3.5" /> SES KAYDI ({filteredVocals.length})
                              </span>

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
                              <Guitar className="w-3.5 h-3.5 text-red-700" /> SAZ KAYDI ({song.instrumentRecords.length})
                            </span>
                            <div className="space-y-2">
                              {song.instrumentRecords.length === 0 ? (
                                <p className="text-[11px] text-slate-400 italic">Saz eşlik kaydı henüz eklenmedi.</p>
                              ) : (
                                song.instrumentRecords.map((rec) => {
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
                                            <audio controls src={rec.url} className="w-full h-8 mt-1.5" />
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
                        </div>
                      </article>
                    );
                  })
                ))}
                </section>)}
              </>
            )}
          </>
        )}

        {/* 2. YENİ ESER EKLE (ŞEF) */}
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
                  <input type="file" accept="audio/*" onChange={(e) => handleAudioUpload(e, 'vocal')} className="hidden" />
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
                  <input type="file" accept="audio/*,video/*" onChange={(e) => handleAudioUpload(e, 'instrument')} className="hidden" />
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
                      <div className="text-xs font-bold text-slate-900">{req.userName}</div>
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
                      <div className="text-xs font-bold text-slate-900">{u?.name || mId}</div>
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
                    <div className="text-xs font-bold text-red-700">Şef: {choir.conductorName}</div>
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
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.body}</p>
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
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {isConductor && (
              <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
                <h3 className="font-extrabold text-sm text-slate-900">Korolarım ({accessibleChoirs.length})</h3>
                <form onSubmit={handleCreateChoir} className="space-y-2">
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
              </div>
            )}

            <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-red-700" /> PWA & Bildirim Durumu
              </h3>
              <p className="text-xs text-slate-500">
                Uygulama ikonunuz, manifest dosyanız ve çevrimdışı önbellek servisi hazır durumda.
              </p>
              <button
                onClick={handleInstallPwa}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Ana Ekrana / Masaüstüne Uygulama Olarak Kur
              </button>
              <div className="border-t border-slate-200 pt-3 space-y-2">
                <h3 className="font-bold text-sm flex items-center gap-2"><Bell className="w-4 h-4 text-red-700"/> Bildirim Ayarları</h3>
                <p className="text-xs text-slate-600">{activeChoir?.name || 'Koro seçilmedi'} · {pushStatus}</p>
                <button disabled={pushBusy || !activeChoir} onClick={()=>handlePush('enable')} className="w-full py-2.5 rounded-xl bg-red-700 text-white text-xs font-bold disabled:opacity-50">Bildirimleri Etkinleştir</button>
                <button disabled={pushBusy || pushStatus !== 'Etkin'} onClick={()=>handlePush('test')} className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold disabled:opacity-50">Test Bildirimi Gönder</button>
                <button disabled={pushBusy || !activeChoir} onClick={()=>handlePush('disable')} className="w-full py-2.5 rounded-xl border border-red-200 text-red-700 text-xs font-bold disabled:opacity-50">Bu Koro İçin Bildirimleri Kapat</button>
                {pushBusy && <p className="text-xs">İşlem sürüyor…</p>}
                {pushMessage && <p role="status" className="text-xs text-slate-700">{pushMessage}</p>}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* NOTA TAM EKRAN YAKINLAŞTIRMA PENCERESİ */}
      {zoomImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex flex-col">
          <div className="p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <button onClick={() => setZoomLevel((z) => Math.max(1, z - 0.5))} className="p-2 rounded-xl bg-white/10">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold">%{Math.round(zoomLevel * 100)}</span>
              <button onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.5))} className="p-2 rounded-xl bg-white/10">
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => setZoomImage(null)} className="p-2 rounded-xl bg-red-700">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <img
              src={zoomImage}
              alt="Nota Yakın Görünüm"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
              className="max-w-full rounded-xl transition-transform"
            />
          </div>
        </div>
      )}

      {/* ALT MENÜ (AKTİF SEKMEDE SOL ANAHTARI ANİMASYONU) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200">
        <div className="max-w-2xl mx-auto grid grid-flow-col auto-cols-fr py-2 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1 rounded-2xl transition ${
                  active ? 'text-red-700 font-extrabold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  {active ? (
                    <span key={activeTab} className="animate-clef flex items-center gap-0.5 text-red-700">
                      <TrebleClef className="w-4 h-4" />
                      <Icon className="w-5 h-5" />
                    </span>
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-red-700 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
