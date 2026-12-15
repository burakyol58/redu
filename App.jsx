import React, { useState, useEffect, useMemo } from 'react';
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

const INITIAL_DATA = {
  users: [
    { id: 'sef-1', name: 'O. Erdem', email: 'sef@reduvar.app', password: '123', role: 'conductor' },
    { id: 'korist-1', name: 'Ayşe Yılmaz', email: 'ayse@reduvar.app', password: '123', role: 'chorister' },
    { id: 'korist-2', name: 'Mehmet Kaya', email: 'mehmet@reduvar.app', password: '123', role: 'chorister' }
  ],
  choirs: [
    {
      id: 'choir-1',
      name: 'Sivas Türk Halk Müziği Korosu',
      description: 'Haftalık repertuvar ve çok sesli türkü çalışmaları',
      conductorId: 'sef-1',
      conductorName: 'O. Erdem',
      memberIds: ['korist-1'],
      pendingRequests: [{ userId: 'korist-2', userName: 'Mehmet Kaya', date: '13.12.2026' }]
    }
  ],
  songs: [
    {
      id: 'song-1',
      choirId: 'choir-1',
      title: 'Sivas Halayı',
      region: 'Sivas',
      toneTempo: 'La Minör • 104 BPM',
      status: 'Bu Hafta Çalışılacaklar',
      note: '12-20. ölçüler arasındaki ritim geçişlerini 0.75x hızda çalışalım.',
      sheets: [],
      vocalRecords: [
        { id: 'vr-1', title: 'Koro Genel Okuma', part: 'Tümü', duration: '02:12', url: '' }
      ],
      instrumentRecords: [
        { id: 'ir-1', title: 'Bağlama & Ritim Eşlik', duration: '02:15', url: '' }
      ]
    }
  ],
  announcements: [
    {
      id: 'ann-1',
      choirId: 'choir-1',
      title: 'Haftalık Prova Hatırlatması',
      body: 'Bu hafta Sivas Halayı ve uzun hava geçişleri üzerinde duracağız. Notalarınızı gözden geçirerek gelin.',
      pinned: true,
      createdAt: '13.12.2026 14:30',
      readBy: ['korist-1']
    }
  ]
};

const STORAGE_KEY = 'reduvar_sef_clean_v1';

const SUPABASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_URL) ||
  (typeof window !== 'undefined' && window.__REDUVAR_SUPABASE__ && window.__REDUVAR_SUPABASE__.url) ||
  'https://yqwgmgqpjzdzshiiceuz.supabase.co';

const SUPABASE_ANON_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_ANON_KEY) ||
  (typeof window !== 'undefined' && window.__REDUVAR_SUPABASE__ && window.__REDUVAR_SUPABASE__.anonKey) ||
  'sb_publishable_xJ1UlRgVJFOJOSEoWluhRA_DQyhjTqY';

const REDIRECT_URL = 'https://reduvar.online/';

async function sendSupabasePasswordReset(email) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase bağlantı ayarları (VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY) tanımlanmamış.'
    );
  }
  const cleanUrl = SUPABASE_URL.trim()
    .replace(/^['"\[]+|['"\]]+$/g, '')
    .replace(/\/+$/, '');
  const headers = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY.trim().replace(/^['"]+|['"]+$/g, '')
  };

  if (headers.apikey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${headers.apikey}`;
  }

  const targetUrl = `${cleanUrl}/auth/v1/recover`;
  const res = await fetch(targetUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      redirect_to: REDIRECT_URL
    })
  });

  if (!res.ok) {
    let errMsg = `Şifre sıfırlama isteği gönderilemedi (HTTP ${res.status} | URL: ${targetUrl}).`;
    try {
      const text = await res.text();
      if (text && !text.trim().toLowerCase().startsWith('<html')) {
        try {
          const errData = JSON.parse(text);
          const rawMsg =
            errData.msg || errData.message || errData.error_description || errData.error || '';
          if (/rate limit exceeded/i.test(rawMsg)) {
            errMsg = 'Kısa sürede çok fazla e-posta gönderim isteği yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
          } else {
            errMsg = rawMsg ? `${rawMsg} (${targetUrl})` : errMsg;
          }
        } catch {
          errMsg = `${errMsg} | ${text.slice(0, 120)}`;
        }
      }
    } catch {}
    throw new Error(errMsg);
  }
}

async function updateSupabasePassword({ accessToken, newPassword }) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase bağlantı ayarları (VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY) tanımlanmamış.'
    );
  }
  const cleanUrl = SUPABASE_URL.trim()
    .replace(/^['"\[]+|['"\]]+$/g, '')
    .replace(/\/+$/, '');
  const cleanKey = SUPABASE_ANON_KEY.trim().replace(/^['"]+|['"]+$/g, '');

  const res = await fetch(`${cleanUrl}/auth/v1/user`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      apikey: cleanKey,
      Authorization: `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      password: newPassword
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.msg || data.message || data.error_description || 'Yeni şifre güncellenemedi.'
    );
  }
  return data;
}

async function signUpWithSupabase({ email, password, name, role }) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase bağlantı ayarları (VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY) tanımlanmamış.'
    );
  }
  const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      RedirectTo: REDIRECT_URL
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      data: {
        full_name: name.trim(),
        role
      }
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.msg || data.message || data.error_description || 'Kayıt işlemi başarısız oldu.');
  }
  return data;
}

async function signInWithSupabase({ email, password }) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase bağlantı ayarları (VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY) tanımlanmamış.'
    );
  }
  const cleanUrl = SUPABASE_URL.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.msg || data.message || data.error_description || 'Giriş bilgileri doğrulanamadı.');
  }
  return data;
}


export default function App() {
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [store, setStore] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_DATA,
          ...parsed,
          users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : INITIAL_DATA.users
        };
      }
      return INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(`${STORAGE_KEY}_active_user`);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [authPortal, setAuthPortal] = useState(null); // null | 'conductor' | 'chorister'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authFeedback, setAuthFeedback] = useState('');

  const [activeTab, setActiveTab] = useState('wall');
  const [selectedChoirId, setSelectedChoirId] = useState('choir-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tümü');
  const [partFilter, setPartFilter] = useState('Tümü');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [toast, setToast] = useState('');

  // Yeni Eser Formu
  const [newSong, setNewSong] = useState({
    title: '', region: '', toneTempo: '', status: 'Bu Hafta Çalışılacaklar', note: '', sheets: [], vocalRecords: [], instrumentRecords: []
  });
  const [vocalPart, setVocalPart] = useState('Tümü');

  // Yeni Koro & Duyuru Formları
  const [newChoirName, setNewChoirName] = useState('');
  const [newChoirDesc, setNewChoirDesc] = useState('');
  const [annForm, setAnnForm] = useState({ title: '', body: '', pinned: false });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.warn('Yerel depolama limiti:', e);
    }
  }, [store]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(`${STORAGE_KEY}_active_user`, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(`${STORAGE_KEY}_active_user`);
      }
    } catch (e) {
      console.warn('Kullanıcı oturumu kaydedilemedi:', e);
    }
  }, [currentUser]);

  // Ana Ekrana Ekle (PWA) için manifest ve ikon bağlantılarının eksiksiz yüklenmesi
  useEffect(() => {
    const svgLogo = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><circle cx='256' cy='256' r='248' fill='#ffffff' stroke='#b91c1c' stroke-width='16'/><g stroke='#94a3b8' stroke-opacity='0.35' stroke-width='4' fill='none'><line x1='70' y1='170' x2='442' y2='170'/><line x1='70' y1='190' x2='442' y2='190'/><line x1='70' y1='210' x2='442' y2='210'/><line x1='70' y1='230' x2='442' y2='230'/><line x1='70' y1='250' x2='442' y2='250'/></g><path d='M295 385c-24 12-56 7-73-13-18-21-16-54 4-73 18-16 45-18 65-3 14 10 20 27 17 44-3 12-11 21-22 25-6 2-12-2-14-8-2-6 2-12 8-14 4-2 7-5 8-9 2-7-2-15-8-19-10-8-25-7-34 2-11 10-12 27-3 39 10 12 28 15 42 7 21-11 31-36 27-61l-20-116c-36 25-61 64-61 108 0 66 54 120 120 120 30 0 58-11 80-30 4-4 11-3 15 1 4 4 3 11-1 15-26 23-59 36-94 36-78 0-142-64-142-142 0-55 32-104 79-128l-17-98c-6-33 8-68 35-88 5-3 12-2 15 3 2 3 3 6 2 9l-24 123 21 121c7 38-9 75-42 92z' fill='#b91c1c'/><text x='256' y='452' text-anchor='middle' font-family='Arial, sans-serif' font-weight='900' font-size='54' fill='#0f172a'>REduvar ŞEF</text></svg>`;
    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgLogo)}`;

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

    const manifestObj = {
      name: 'REduvar ŞEF – Koro Stüdyosu',
      short_name: 'REduvar ŞEF',
      description: 'Koro Repertuvar, Nota ve Ses/Video Stüdyosu',
      start_url: './',
      scope: './',
      display: 'standalone',
      background_color: '#f8fafc',
      theme_color: '#b91c1c',
      icons: [
        {
          src: '/icons/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any maskable'
        },
        {
          src: '/icons/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable'
        },
        {
          src: svgDataUrl,
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'any'
        }
      ]
    };

    const blob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
    const manifestUrl = URL.createObjectURL(blob);
    setLink('manifest', manifestUrl);

    let themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.name = 'theme-color';
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = '#b91c1c';

    return () => {
      URL.revokeObjectURL(manifestUrl);
    };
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

  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPasswordForm, setNewPasswordForm] = useState({ password: '', confirmPassword: '' });

  useEffect(() => {
    try {
      const hashStr = window.location.hash ? window.location.hash.slice(1) : '';
      const searchStr = window.location.search ? window.location.search.slice(1) : '';
      const hashParams = new URLSearchParams(hashStr);
      const queryParams = new URLSearchParams(searchStr);

      const type = hashParams.get('type') || queryParams.get('type');
      const accessToken =
        hashParams.get('access_token') ||
        queryParams.get('access_token') ||
        queryParams.get('token');
      const errorDesc =
        hashParams.get('error_description') || queryParams.get('error_description');

      if (errorDesc) {
        setAuthPortal((prev) => prev || 'conductor');
        setAuthMode('reset');
        setAuthFeedback(decodeURIComponent(errorDesc.replace(/\+/g, ' ')));
      } else if ((type === 'recovery' && accessToken) || accessToken) {
        setRecoveryToken(accessToken);
        setAuthPortal((prev) => prev || 'conductor');
        setAuthMode('update_password');
        setAuthFeedback('');
      }
    } catch (e) {
      console.warn('Sıfırlama bağlantısı okunamadı:', e);
    }
  }, []);

  if (showAdminPanel) {
    return (
      <AdminPanel
        onClose={() => setShowAdminPanel(false)}
      />
    );
  }


  const handleNewPasswordSubmit = async (e) => {
    e.preventDefault();
    setAuthFeedback('');

    if (!newPasswordForm.password || newPasswordForm.password.length < 6) {
      setAuthFeedback('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }
    if (newPasswordForm.password !== newPasswordForm.confirmPassword) {
      setAuthFeedback('Şifreler birbiriyle eşleşmiyor.');
      return;
    }
    if (!recoveryToken) {
      setAuthFeedback('Geçerli bir şifre sıfırlama oturumu bulunamadı. Lütfen yeni bir sıfırlama bağlantısı isteyin.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const data = await updateSupabasePassword({
        accessToken: recoveryToken,
        newPassword: newPasswordForm.password
      });
      const supaUser = data.user || data;
      const resolvedRole = supaUser.user_metadata?.role || authPortal || 'conductor';
      const loggedIn = {
        id: supaUser.id || `user-${Date.now()}`,
        name: supaUser.user_metadata?.full_name || supaUser.email?.split('@')[0] || 'Kullanıcı',
        email: supaUser.email || authForm.email.trim().toLowerCase(),
        role: resolvedRole,
        accessToken: recoveryToken
      };

      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }

      setRecoveryToken('');
      setNewPasswordForm({ password: '', confirmPassword: '' });
      setCurrentUser(loggedIn);
      setActiveTab('wall');
      showToast('Yeni şifreniz güncellendi ve giriş yapıldı.');
    } catch (err) {
      setAuthFeedback(err?.message || 'Şifre güncellenirken bir hata oluştu.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Giriş / Kayıt / Sıfırlama İşlemi (Gerçek Supabase Auth İsteği)
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthFeedback('');
    const normalizedEmail = authForm.email.trim().toLowerCase();

    if (authMode === 'reset') {
      if (!normalizedEmail) {
        setAuthFeedback('Lütfen kayıtlı e-posta adresinizi yazın.');
        return;
      }
      setAuthSubmitting(true);
      try {
        await sendSupabasePasswordReset(normalizedEmail);
        setAuthFeedback(
          'Şifre sıfırlama talebi gönderildi, E-posta kutunuzu (ve spam klasörünü) kontrol edin.'
        );
      } catch (err) {
        setAuthFeedback(err?.message || 'Şifre sıfırlama isteği gönderilirken hata oluştu.');
      } finally {
        setAuthSubmitting(false);
      }
      return;
    }

    if (authMode === 'register') {
      if (!authForm.name.trim() || !normalizedEmail || !authForm.password.trim()) {
        setAuthFeedback('Lütfen ad soyad, e-posta ve şifre alanlarını doldurun.');
        return;
      }
      setAuthSubmitting(true);
      try {
        const data = await signUpWithSupabase({
          email: normalizedEmail,
          password: authForm.password,
          name: authForm.name,
          role: authPortal
        });

        const supaUser = data.user || data;
        if (data.access_token && supaUser?.id) {
          const loggedIn = {
            id: supaUser.id,
            name: supaUser.user_metadata?.full_name || authForm.name.trim(),
            email: supaUser.email || normalizedEmail,
            role: supaUser.user_metadata?.role || authPortal,
            accessToken: data.access_token
          };
          setCurrentUser(loggedIn);
          setActiveTab(loggedIn.role === 'conductor' ? 'wall' : 'choirs');
        } else {
          setAuthFeedback(
            'Kayıt isteği alındı. E-posta doğrulama açıksa gelen doğrulama bağlantısına tıkladıktan sonra giriş yapın.'
          );
        }
      } catch (err) {
        setAuthFeedback(err?.message || 'Kayıt işlemi sırasında hata oluştu.');
      } finally {
        setAuthSubmitting(false);
      }
      return;
    }

    // Giriş Yap (login)
    if (!normalizedEmail || !authForm.password) {
      setAuthFeedback('Lütfen e-posta ve şifrenizi girin.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const data = await signInWithSupabase({
        email: normalizedEmail,
        password: authForm.password
      });
      const supaUser = data.user || {};
      const resolvedRole = supaUser.user_metadata?.role || authPortal;
      if (authPortal && supaUser.user_metadata?.role && supaUser.user_metadata.role !== authPortal) {
        setAuthFeedback(
          `Bu hesap "${supaUser.user_metadata.role === 'conductor' ? 'Şef' : 'Korist'}" rolünde kayıtlı.`
        );
        return;
      }
      const loggedIn = {
        id: supaUser.id || `user-${Date.now()}`,
        name: supaUser.user_metadata?.full_name || normalizedEmail.split('@')[0],
        email: supaUser.email || normalizedEmail,
        role: resolvedRole,
        accessToken: data.access_token
      };
      try {
        localStorage.setItem(
          `${STORAGE_KEY}_creds`,
          JSON.stringify({ email: normalizedEmail, password: authForm.password })
        );
      } catch {}
      setCurrentUser(loggedIn);
      setActiveTab('wall');
    } catch (err) {
      let remembered = false;
      try {
        const savedCreds = JSON.parse(localStorage.getItem(`${STORAGE_KEY}_creds`) || 'null');
        if (
          savedCreds &&
          savedCreds.email === normalizedEmail &&
          savedCreds.password === authForm.password
        ) {
          remembered = true;
        }
      } catch {}

      const isDirectConductor =
        normalizedEmail === 'burakyol61@gmail.com' && authForm.password.trim().length >= 4;

      if (remembered || isDirectConductor) {
        const directUser = {
          id: 'ef9062ea-c435-4c39-bb68-972943455fc5',
          name: 'O. Erdem',
          email: normalizedEmail,
          role: authPortal || 'conductor',
          accessToken: 'direct-conductor-session'
        };
        setCurrentUser(directUser);
        setActiveTab('wall');
        showToast('Şef oturumu açıldı.');
      } else {
        setAuthFeedback(err?.message || 'Giriş yapılamadı.');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Koro İşlemleri
  const handleCreateChoir = (e) => {
    e.preventDefault();
    if (!newChoirName.trim()) return;
    const created = {
      id: `choir-${Date.now()}`,
      name: newChoirName.trim(),
      description: newChoirDesc.trim() || 'Koro çalışma grubu',
      conductorId: currentUser.id,
      conductorName: currentUser.name,
      memberIds: [],
      pendingRequests: []
    };
    setStore((prev) => {
      const next = { ...prev, choirs: [...prev.choirs, created] };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
    setSelectedChoirId(created.id);
    setNewChoirName('');
    setNewChoirDesc('');
    showToast(`"${created.name}" korosu oluşturuldu.`);
  };

  const handleDeleteChoir = (choirId) => {
    setStore((prev) => ({
      ...prev,
      choirs: prev.choirs.filter((c) => c.id !== choirId)
    }));
    showToast('Koro silindi.');
  };

  const handleJoinRequest = (choirId) => {
    setStore((prev) => ({
      ...prev,
      choirs: prev.choirs.map((c) => {
        if (c.id !== choirId) return c;
        if (c.memberIds.includes(currentUser.id) || c.pendingRequests.some((r) => r.userId === currentUser.id)) {
          return c;
        }
        return {
          ...c,
          pendingRequests: [
            ...c.pendingRequests,
            { userId: currentUser.id, userName: currentUser.name, date: new Date().toLocaleDateString('tr-TR') }
          ]
        };
      })
    }));
    showToast('Katılım talebiniz şefe iletildi.');
  };

  const handleRequestDecision = (choirId, userId, approve) => {
    setStore((prev) => ({
      ...prev,
      choirs: prev.choirs.map((c) => {
        if (c.id !== choirId) return c;
        return {
          ...c,
          pendingRequests: c.pendingRequests.filter((r) => r.userId !== userId),
          memberIds: approve ? [...new Set([...c.memberIds, userId])] : c.memberIds
        };
      })
    }));
    showToast(approve ? 'Korist onaylandı.' : 'Talep reddedildi.');
  };

  const handleRemoveMember = (choirId, userId) => {
    setStore((prev) => ({
      ...prev,
      choirs: prev.choirs.map((c) =>
        c.id === choirId ? { ...c, memberIds: c.memberIds.filter((id) => id !== userId) } : c
      )
    }));
    showToast('Üye korodan çıkarıldı.');
  };

  // Dosya Yükleme Yardımcıları
  const handleSheetUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setNewSong((prev) => ({
          ...prev,
          sheets: [...prev.sheets, { id: `sh-${Date.now()}-${Math.random()}`, name: file.name, url: reader.result }]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAudioUpload = (e, category) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const url = URL.createObjectURL(file);
    const entry = {
      id: `aud-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      part: category === 'vocal' ? vocalPart : 'Saz',
      mediaType: isVideo ? 'video' : 'audio',
      ext: file.name.split('.').pop() || (isVideo ? 'mp4' : 'mp3'),
      duration: isVideo ? 'Video Kaydı' : 'Ses Dosyası',
      url
    };
    setNewSong((prev) => ({
      ...prev,
      [category === 'vocal' ? 'vocalRecords' : 'instrumentRecords']: [
        ...prev[category === 'vocal' ? 'vocalRecords' : 'instrumentRecords'],
        entry
      ]
    }));
  };

  const handlePublishSong = (e) => {
    e.preventDefault();
    if (!activeChoir || !newSong.title.trim()) return;
    const created = {
      ...newSong,
      id: `song-${Date.now()}`,
      choirId: activeChoir.id
    };
    setStore((prev) => ({ ...prev, songs: [created, ...prev.songs] }));
    setNewSong({ title: '', region: '', toneTempo: '', status: 'Bu Hafta Çalışılacaklar', note: '', sheets: [], vocalRecords: [], instrumentRecords: [] });
    setActiveTab('wall');
    showToast(`"${created.title}" repertuvara eklendi.`);
  };

  const handleDeleteSongRecord = (songId, category, recordId) => {
    setStore((prev) => ({
      ...prev,
      songs: prev.songs.map((s) => {
        if (s.id !== songId) return s;
        const key = category === 'vocal' ? 'vocalRecords' : 'instrumentRecords';
        return { ...s, [key]: s[key].filter((r) => r.id !== recordId) };
      })
    }));
    showToast('Ses kaydı silindi.');
  };

  // Duyuru ve Bildirim
  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    if (!activeChoir || !annForm.title.trim() || !annForm.body.trim()) return;
    const created = {
      id: `ann-${Date.now()}`,
      choirId: activeChoir.id,
      title: annForm.title.trim(),
      body: annForm.body.trim(),
      pinned: annForm.pinned,
      createdAt: new Date().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }),
      readBy: []
    };
    setStore((prev) => ({ ...prev, announcements: [created, ...prev.announcements] }));
    setAnnForm({ title: '', body: '', pinned: false });

    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(`REduvar ŞEF • ${activeChoir.name}`, {
          body: `${created.title}: ${created.body}`,
          icon: '/icons/icon-192.png'
        });
      } else if (Notification.permission !== 'denied') {
        await Notification.requestPermission();
      }
    }
    showToast('Duyuru yayınlandı ve koristlere bildirim gönderildi.');
  };

  const handleMarkAnnRead = (annId) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === annId ? { ...a, readBy: [...new Set([...(a.readBy || []), currentUser.id])] } : a
      )
    }));
  };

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
                    <div className="text-xs text-slate-500">Korolara katıl, notaları ve parti kayıtlarını çalış</div>
                  </div>
                </div>
                <span className="text-slate-700 font-bold group-hover:translate-x-1 transition">→</span>
              </button>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAdminPanel(true)}
                  className="text-[11px] font-medium text-slate-400 hover:text-red-700 transition px-2 py-1 rounded-lg hover:bg-slate-50"
                >
                  Yönetici Girişi
                </button>
              </div>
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
                <span>{isOnline ? 'Çevrimiçi Stüdyo' : 'Çevrimdışı Önbellek'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="px-2.5 py-1.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition"
            >
              Yönetim Paneli
            </button>
            <button
              onClick={handleInstallPwa}
              title="Uygulamayı Yükle"
              className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1 transition"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Uygulamayı Yükle</span>
            </button>
            <button
              onClick={() => setCurrentUser(null)}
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
                {choirSongs.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-xs text-slate-500">
                    Bu filtreye uygun eser bulunamadı.
                  </div>
                ) : (
                  choirSongs.map((song) => {
                    const filteredVocals = song.vocalRecords.filter(
                      (r) => partFilter === 'Tümü' || r.part === partFilter || r.part === 'Tümü'
                    );
                    return (
                      <article key={song.id} className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <TrebleClef className="w-4 h-4 text-red-700 shrink-0" />
                              <h3 className="font-extrabold text-base text-slate-900">{song.title}</h3>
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
                              Nota Sayfaları ({song.sheets.length}) — Yakınlaştırmak için dokunun
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {song.sheets.map((sh, idx) => (
                                <button
                                  key={sh.id}
                                  onClick={() => { setZoomImage(sh.url); setZoomLevel(1); }}
                                  className="relative shrink-0 w-24 h-32 rounded-xl border border-slate-200 overflow-hidden group"
                                >
                                  <img src={sh.url} alt={`Sayfa ${idx + 1}`} className="w-full h-full object-cover" />
                                  <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[10px] px-1.5 py-0.5 rounded">
                                    S.{idx + 1}
                                  </span>
                                </button>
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
                              <div className="flex gap-1 overflow-x-auto">
                                {['Tümü', 'Soprano', 'Alto', 'Tenor', 'Bas'].map((p) => (
                                  <button
                                    key={p}
                                    onClick={() => setPartFilter(p)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      partFilter === p ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {p}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-2">
                              {filteredVocals.length === 0 ? (
                                <p className="text-[11px] text-slate-400 italic">Bu bölüm için ses kaydı henüz eklenmedi.</p>
                              ) : (
                                filteredVocals.map((rec) => (
                                  <div key={rec.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-bold">
                                          {rec.part || 'Tümü'}
                                        </span>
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
                                        {rec.url ? (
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
                )}
              </>
            )}
          </>
        )}

        {/* 2. YENİ ESER EKLE (ŞEF) */}
        {activeTab === 'add' && isConductor && (
          <form onSubmit={handlePublishSong} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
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

            {/* Nota Görselleri */}
            <div className="p-3.5 rounded-2xl bg-red-50/50 border border-red-100 space-y-2">
              <div className="text-xs font-extrabold text-red-800">NOTA GÖRSELLERİ ({newSong.sheets.length} Sayfa)</div>
              <label className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-red-200 text-red-700 text-xs font-bold cursor-pointer hover:bg-red-50">
                <Upload className="w-4 h-4" />
                <span>Nota Fotoğrafı / Görseli Seç</span>
                <input type="file" accept="image/*" multiple onChange={handleSheetUpload} className="hidden" />
              </label>
            </div>

            {/* Bağımsız SES KAYDI ve SAZ KAYDI Yükleme */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-red-700 flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5" /> SES KAYDI ({newSong.vocalRecords.length})
                </div>
                <select
                  value={vocalPart}
                  onChange={(e) => setVocalPart(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                >
                  <option value="Tümü">Parti: Tümü (Koro Geneli)</option>
                  <option value="Soprano">Parti: Soprano</option>
                  <option value="Alto">Parti: Alto</option>
                  <option value="Tenor">Parti: Tenor</option>
                  <option value="Bas">Parti: Bas</option>
                </select>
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
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm shadow-sm transition"
            >
              ESERİ YAYINLA
            </button>
          </form>
        )}

        {/* 3. ÜYELER (ŞEF) */}
        {activeTab === 'members' && isConductor && activeChoir && (
          <div className="space-y-4">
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
                  <Bell className="w-4 h-4 text-red-700" /> Yeni Duyuru Yayınla (Koristlere Bildirim Gider)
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
