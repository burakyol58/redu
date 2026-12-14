import React, { useState, useEffect, useMemo } from 'react';
import AdminPanel from './components/AdminPanel';
import {
  Music, Users, Bell, Settings, Plus, Home, LogOut, Check, X,
  Download, Trash2, Search, ZoomIn, ZoomOut,
  Upload, Pin, Wifi, WifiOff, Smartphone, ShieldCheck, ChevronDown,
  FileAudio, Mic, Guitar, UserPlus, Clock, CheckCircle2, Eye
} from 'lucide-react';

// Özel SVG Sol Anahtarı ve Müzikal Motifler
const TrebleClef = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 36 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.8 49.6c-2.8 1.5-6.5.9-8.5-1.5-2.1-2.5-1.9-6.3.5-8.5 2.1-1.9 5.3-2.1 7.6-.4 1.6 1.2 2.4 3.2 2 5.1-.3 1.4-1.3 2.5-2.6 2.9-.7.2-1.4-.2-1.6-.9-.2-.7.2-1.4.9-1.6.5-.2.8-.6.9-1.1.2-.8-.2-1.7-.9-2.2-1.2-.9-2.9-.8-4 .2-1.3 1.2-1.4 3.2-.3 4.5 1.2 1.4 3.3 1.7 4.9.8 2.4-1.3 3.6-4.2 3.1-7.1l-2.3-13.5c-4.2 2.9-7.1 7.4-7.1 12.6 0 7.7 6.3 14 14 14 3.5 0 6.8-1.3 9.3-3.5.5-.5 1.3-.4 1.8.1.5.5.4 1.3-.1 1.8-3 2.7-6.9 4.2-11 4.2-9.1 0-16.6-7.4-16.6-16.6 0-6.4 3.7-12.1 9.2-14.9L19 11.4c-.7-3.9.9-7.9 4.1-10.2.6-.4 1.4-.3 1.8.3.2.3.3.7.2 1l-2.8 14.3 2.4 14.1c.8 4.4-1.1 8.8-4.9 10.7zM22 6.2c-1.3 1.5-1.8 3.6-1.4 5.6l1.2 6.8 1.8-9.3c.2-1.1-.4-2.3-1.6-3.1z" />
  </svg>
);

const BACKGROUND_STYLE_TAG = `
  .staff-bg {
    background-color: #f8fafc;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='190' viewBox='0 0 380 190'%3E%3Cg stroke='%2394a3b8' stroke-opacity='0.16' stroke-width='0.85' fill='none'%3E%3Cline x1='0' y1='26' x2='380' y2='26'/%3E%3Cline x1='0' y1='34' x2='380' y2='34'/%3E%3Cline x1='0' y1='42' x2='380' y2='42'/%3E%3Cline x1='0' y1='50' x2='380' y2='50'/%3E%3Cline x1='0' y1='58' x2='380' y2='58'/%3E%3Cline x1='0' y1='122' x2='380' y2='122'/%3E%3Cline x1='0' y1='130' x2='380' y2='130'/%3E%3Cline x1='0' y1='138' x2='380' y2='138'/%3E%3Cline x1='0' y1='146' x2='380' y2='146'/%3E%3Cline x1='0' y1='154' x2='380' y2='154'/%3E%3C/g%3E%3Cg fill='%23b91c1c' fill-opacity='0.065' stroke='%23b91c1c' stroke-opacity='0.065'%3E%3Cpath d='M28,18 C21,24 23,36 34,45 C42,52 44,62 38,68 C33,73 24,70 23,62 C22,56 29,52 34,55' fill='none' stroke-width='1.5'/%3E%3Cpath d='M33,12 L33,74 C33,79 29,82 25,81' fill='none' stroke-width='1.4'/%3E%3Ccircle cx='25' cy='81' r='2.5'/%3E%3Cellipse cx='108' cy='42' rx='4.4' ry='3' transform='rotate(-15 108 42)'/%3E%3Cline x1='112' y1='42' x2='112' y2='19' stroke-width='1.25'/%3E%3Cellipse cx='156' cy='34' rx='4.4' ry='3' transform='rotate(-15 156 34)'/%3E%3Cline x1='160' y1='34' x2='160' y2='11' stroke-width='1.25'/%3E%3Cline x1='112' y1='19' x2='160' y2='11' stroke-width='2.1'/%3E%3Cellipse cx='255' cy='138' rx='4.4' ry='3' transform='rotate(-15 255 138)'/%3E%3Cline x1='259' y1='138' x2='259' y2='115' stroke-width='1.25'/%3E%3Cpath d='M259,115 C267,118 269,125 266,130' fill='none' stroke-width='1.25'/%3E%3Cpath d='M218,114 C211,120 213,132 224,141 C232,148 234,158 228,164 C223,169 214,166 213,158 C212,152 219,148 224,151' fill='none' stroke-width='1.5'/%3E%3Cpath d='M223,108 L223,170 C223,175 219,178 215,177' fill='none' stroke-width='1.4'/%3E%3Ccircle cx='215' cy='177' r='2.5'/%3E%3C/g%3E%3C/svg%3E");
    background-repeat: repeat;
    background-size: 380px 190px;
  }
`;

const INITIAL_DATA = {
  users: [
    { id: 'sef-1', name: 'O. Erdem', email: 'sef@reduvar.app', role: 'conductor' },
    { id: 'korist-1', name: 'Ayşe Yılmaz', email: 'ayse@reduvar.app', role: 'chorister' },
    { id: 'korist-2', name: 'Mehmet Kaya', email: 'mehmet@reduvar.app', role: 'chorister' }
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

export default function App() {
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [store, setStore] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  const [currentUser, setCurrentUser] = useState(null);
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

  if (showAdminPanel) {
    return (
      <>
        <style>{BACKGROUND_STYLE_TAG}</style>
        <AdminPanel
          onClose={() => setShowAdminPanel(false)}
        />
      </>
    );
  }

  // Giriş / Kayıt / Sıfırlama İşlemi
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthFeedback('');
    if (authMode === 'reset') {
      setAuthFeedback('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
      return;
    }
    if (authMode === 'register') {
      if (!authForm.name.trim() || !authForm.email.trim()) {
        setAuthFeedback('Lütfen ad soyad ve e-posta alanlarını doldurun.');
        return;
      }
      const created = {
        id: `user-${Date.now()}`,
        name: authForm.name.trim(),
        email: authForm.email.trim(),
        role: authPortal
      };
      setStore((prev) => ({ ...prev, users: [...prev.users, created] }));
      setCurrentUser(created);
      setActiveTab(authPortal === 'conductor' ? 'wall' : 'choirs');
      showToast(`Hoş geldiniz, ${created.name}!`);
      return;
    }
    const found = store.users.find(
      (u) => u.role === authPortal && u.email.toLowerCase() === authForm.email.trim().toLowerCase()
    );
    if (found) {
      setCurrentUser(found);
      setActiveTab('wall');
      showToast(`Giriş yapıldı: ${found.name}`);
    } else {
      setAuthFeedback('Bu rolde kayıtlı e-posta bulunamadı. Yeni hesap oluşturabilir veya hızlı önizlemeyi kullanabilirsiniz.');
    }
  };

  const handleQuickDemo = (role) => {
    const demoUser = store.users.find((u) => u.role === role);
    if (demoUser) {
      setCurrentUser(demoUser);
      setActiveTab('wall');
      showToast(`${demoUser.name} (${role === 'conductor' ? 'Şef' : 'Korist'}) olarak bağlandınız.`);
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
    setStore((prev) => ({ ...prev, choirs: [...prev.choirs, created] }));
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
    const url = URL.createObjectURL(file);
    const entry = {
      id: `aud-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      part: category === 'vocal' ? vocalPart : 'Saz',
      duration: 'Ses Dosyası',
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
      <div className="min-h-screen bg-slate-50 staff-bg flex flex-col items-center justify-center p-4">
        <style>{BACKGROUND_STYLE_TAG}</style>
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          <div className="p-6 text-center border-b border-slate-100 bg-gradient-to-b from-red-50/60 to-white">
            <img
              src="/icons/icon-192.png"
              alt="REduvar Logo"
              className="w-20 h-20 mx-auto rounded-full shadow-md border-2 border-white object-cover mb-3"
            />
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">REduvar</h1>
              <span className="px-2 py-0.5 text-xs font-bold bg-red-700 text-white rounded-md">ŞEF</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5">
              <TrebleClef className="w-3.5 h-3.5 text-red-700" />
              Koro Repertuvar, Nota ve Ses Stüdyosu
            </p>
            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition"
            >
              Yönetim Panelini Aç
            </button>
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

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  onClick={() => handleQuickDemo('conductor')}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition"
                >
                  Hızlı Şef Önizleme
                </button>
                <button
                  onClick={() => handleQuickDemo('chorister')}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition"
                >
                  Hızlı Korist Önizleme
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setAuthPortal(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  ← Seçime Dön
                </button>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${authPortal === 'conductor' ? 'bg-red-100 text-red-800' : 'bg-slate-200 text-slate-800'}`}>
                  {authPortal === 'conductor' ? 'Şef Paneli' : 'Korist Paneli'}
                </span>
              </div>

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

              {authMode !== 'reset' && (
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
              )}

              {authFeedback && (
                <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs font-medium">
                  {authFeedback}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-sm shadow-sm transition"
              >
                {authMode === 'login' ? 'Giriş Yap' : authMode === 'register' ? 'Hesap Oluştur' : 'Sıfırlama Bağlantısı Gönder'}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                {authMode !== 'register' ? (
                  <button type="button" onClick={() => setAuthMode('register')} className="hover:text-red-700 font-semibold">
                    Yeni Hesap Oluştur
                  </button>
                ) : (
                  <button type="button" onClick={() => setAuthMode('login')} className="hover:text-red-700 font-semibold">
                    Zaten Hesabım Var
                  </button>
                )}
                {authMode !== 'reset' && (
                  <button type="button" onClick={() => setAuthMode('reset')} className="hover:text-slate-800">
                    Şifremi Unuttum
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
    <div className="min-h-screen bg-slate-50 staff-bg pb-24">
      <style>{BACKGROUND_STYLE_TAG}</style>
      {/* ÜST BAŞLIK ÇUBUĞU */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/icon-192.png"
              alt="REduvar"
              className="w-10 h-10 rounded-full border border-slate-200 object-cover shadow-xs"
            />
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
                                        <audio controls src={rec.