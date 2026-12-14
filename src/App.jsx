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

const STAFF_BG_STYLE = {
  backgroundColor: '#f8fafc',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='210' viewBox='0 0 420 210'%3E%3Cg stroke='%2394a3b8' stroke-opacity='0.28' stroke-width='1' fill='none'%3E%3Cline x1='0' y1='30' x2='420' y2='30'/%3E%3Cline x1='0' y1='39' x2='420' y2='39'/%3E%3Cline x1='0' y1='48' x2='420' y2='48'/%3E%3Cline x1='0' y1='57' x2='420' y2='57'/%3E%3Cline x1='0' y1='66' x2='420' y2='66'/%3E%3Cline x1='0' y1='135' x2='420' y2='135'/%3E%3Cline x1='0' y1='144' x2='420' y2='144'/%3E%3Cline x1='0' y1='153' x2='420' y2='153'/%3E%3Cline x1='0' y1='162' x2='420' y2='162'/%3E%3Cline x1='0' y1='171' x2='420' y2='171'/%3E%3C/g%3E%3Cg fill='%23b91c1c' fill-opacity='0.14' stroke='%23b91c1c' stroke-opacity='0.14'%3E%3Cpath d='M30,22 C22,29 24,42 36,52 C45,60 47,71 40,78 C35,83 25,80 24,71 C23,64 31,60 36,63' fill='none' stroke-width='1.8'/%3E%3Cpath d='M35,15 L35,84 C35,90 31,93 26,92' fill='none' stroke-width='1.6'/%3E%3Ccircle cx='26' cy='92' r='3'/%3E%3Cellipse cx='118' cy='48' rx='5' ry='3.5' transform='rotate(-15 118 48)'/%3E%3Cline x1='123' y1='48' x2='123' y2='22' stroke-width='1.5'/%3E%3Cellipse cx='172' cy='39' rx='5' ry='3.5' transform='rotate(-15 172 39)'/%3E%3Cline x1='177' y1='39' x2='177' y2='13' stroke-width='1.5'/%3E%3Cline x1='123' y1='22' x2='177' y2='13' stroke-width='2.5'/%3E%3Cpath d='M235,127 C227,134 229,147 241,157 C250,165 252,176 245,183 C240,188 230,185 229,176 C228,169 236,165 241,168' fill='none' stroke-width='1.8'/%3E%3Cpath d='M240,120 L240,189 C240,195 236,198 231,197' fill='none' stroke-width='1.6'/%3E%3Ccircle cx='231' cy='197' r='3'/%3E%3Cellipse cx='315' cy='153' rx='5' ry='3.5' transform='rotate(-15 315 153)'/%3E%3Cline x1='320' y1='153' x2='320' y2='127' stroke-width='1.5'/%3E%3Cpath d='M320,127 C329,130 331,138 328,144' fill='none' stroke-width='1.5'/%3E%3C/g%3E%3C/svg%3E")`,
  backgroundRepeat: 'repeat',
  backgroundSize: '420px 210px',
};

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
      <AdminPanel
        onClose={() => setShowAdminPanel(false)}
      />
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
      <div style={STAFF_BG_STYLE} className="min-h-screen flex flex-col items-center justify-center p-4">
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

              <div className="pt-3 border-t border-slate-1