import React, { useEffect, useState, useRef } from 'react';
import { Music, Folder, Pencil, Trash2, ArrowUp, ArrowDown, Archive, Copy, ChevronDown, Search, Users, X } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { roleStatus, roleLabel } from '../lib/accountRole';
import {
  fetchRepertoire,
  uploadSheetImage,
  createRepertoireItem,
  updateRepertoireItem,
  deleteRepertoireItem,
  importRepertoireItems,
} from '../services/repertoireService';

const EMPTY_FORM = {
  title: '',
  region: '',
  makam_or_ton: '',
  time_signature: '',
  measures: '',
  conductor_notes: '',
  sheet_music_url: '',
  sort_order: 0,
};

const assistantAuditLabels={
  admin_song_save:'Yönetici: eser bilgileri düzenlendi',admin_song_media:'Yönetici: eser medyası düzenlendi',admin_song_copy:'Yönetici: eser kopyalandı',admin_song_delete:'Yönetici: eser silindi',admin_song_archive:'Yönetici: eser arşivlendi',admin_song_restore:'Yönetici: eser arşivden çıkarıldı',
  assistant_assign:'Şef yardımcısı atandı',assistant_revoke:'Şef yardımcılığı kaldırıldı',
  assistant_member_approve:'Yardımcı: katılım başvurusu onaylandı',
  assistant_song_order:'Yardımcı: eser sırası düzenlendi',
  assistant_songs_insert:'Yardımcı: eser eklendi',assistant_songs_update:'Yardımcı: eser düzenlendi',
  assistant_announcements_insert:'Yardımcı: duyuru yayınlandı',assistant_announcements_update:'Yardımcı: duyuru güncellendi',
  assistant_choir_attendance_insert:'Yardımcı: yoklama kaydedildi',assistant_choir_attendance_update:'Yardımcı: yoklama güncellendi',
  assistant_choir_rehearsal_schedule_insert:'Yardımcı: prova takvimi oluşturuldu',assistant_choir_rehearsal_schedule_update:'Yardımcı: prova takvimi düzenlendi'
};
export default function AdminPanel({ onClose, onDataChange }) {
  const [isAdmin,setIsAdmin]=useState(null);
  const [songsTab,setSongsTab]=useState(false);
  const [users,setUsers]=useState([]);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [saving, setSaving] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => listener?.subscription?.unsubscribe();
  }, []);

  useEffect(()=>{let alive=true;setIsAdmin(null);if(session?.user){supabase.from('profiles').select('is_admin').eq('id',session.user.id).single().then(({data,error})=>{if(!alive)return;if(error){setErrorMsg(error.message);setIsAdmin(false);return;}setIsAdmin(data.is_admin===true);if(data.is_admin){loadItems();loadUsers();}});}return()=>{alive=false;};},[session]);
  async function loadUsers(){const {data,error}=await supabase.from('profiles').select('id,full_name,role,is_admin');if(error)setErrorMsg(error.message);else setUsers(data);}
  async function changeRole(id,role){const {error}=await supabase.rpc('admin_set_user_role',{p_user_id:id,p_role:role});if(error)setErrorMsg(error.message);else await loadUsers();}

  async function loadItems() {
    setLoadingList(true);
    setErrorMsg('');
    try {
      const list = await fetchRepertoire();
      setItems(list);
      onDataChange?.(list);
    } catch (err) {
      setErrorMsg(err.message || 'Repertuvar yüklenemedi.');
    } finally {
      setLoadingList(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err) {
      setAuthError(err.message || 'Giriş başarısız.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setForm(EMPTY_FORM);
    setEditingId(null);
    setImageFile(null);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      region: item.region || '',
      makam_or_ton: item.makam_or_ton || '',
      time_signature: item.time_signature || '',
      measures: item.measures ?? '',
      conductor_notes: item.conductor_notes || '',
      sheet_music_url: item.sheet_music_url || '',
      sort_order: item.sort_order ?? 0,
    });
    setImageFile(null);
    setStatusMsg('');
    setErrorMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setErrorMsg('Lütfen eser adını girin.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');

    try {
      let imageUrl = form.sheet_music_url.trim();
      if (imageFile) {
        const uploadedUrl = await uploadSheetImage(imageFile);
        if (uploadedUrl) imageUrl = uploadedUrl;
      }

      const payload = {
        title: form.title.trim(),
        region: form.region.trim(),
        makam_or_ton: form.makam_or_ton.trim(),
        time_signature: form.time_signature.trim(),
        measures: form.measures === '' ? null : Number(form.measures),
        conductor_notes: form.conductor_notes.trim(),
        sheet_music_url: imageUrl,
        sort_order: Number(form.sort_order) || 0,
      };

      if (editingId) {
        await updateRepertoireItem(editingId, payload);
        setStatusMsg('Eser güncellendi.');
      } else {
        await createRepertoireItem(payload);
        setStatusMsg('Yeni eser repertuvara eklendi.');
      }

      resetForm();
      await loadItems();
    } catch (err) {
      setErrorMsg(err.message || 'Kayıt sırasında hata oluştu.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, title) {
    const confirmed = window.confirm(`"${title}" eserini silmek istediğinize emin misiniz?`);
    if (!confirmed) return;

    setStatusMsg('');
    setErrorMsg('');
    try {
      await deleteRepertoireItem(id);
      if (editingId === id) resetForm();
      setStatusMsg('Eser silindi.');
      await loadItems();
    } catch (err) {
      setErrorMsg(err.message || 'Silme işlemi başarısız.');
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(items, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reduvar-repertuvar-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatusMsg('');
    setErrorMsg('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed.items;
      if (!Array.isArray(list)) {
        throw new Error('Geçersiz JSON formatı.');
      }
      await importRepertoireItems(list);
      setStatusMsg(`${list.length} eser içe aktarıldı.`);
      await loadItems();
    } catch (err) {
      setErrorMsg(err.message || 'JSON içe aktarma başarısız.');
    } finally {
      e.target.value = '';
    }
  }

  const filteredItems = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.title || '').toLowerCase().includes(q) ||
      (item.region || '').toLowerCase().includes(q) ||
      (item.makam_or_ton || '').toLowerCase().includes(q)
    );
  });

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-white p-4 text-slate-900">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-5">
          <h2 className="text-lg font-bold text-red-800">Supabase Ayarları Eksik</h2>
          <p className="mt-2 text-sm text-red-700">
            <code>VITE_SUPABASE_URL</code> ve <code>VITE_SUPABASE_ANON_KEY</code> ortam değişkenleri tanımlanmamış.
            GitHub Secrets ve yerel <code>.env</code> dosyanı kontrol et.
          </p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Stüdyoya Dön
            </button>
          )}
        </div>
      </div>
    );
  }

  if (authLoading || (session && isAdmin === null)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm font-medium text-slate-600">
        Şef paneli hazırlanıyor...
      </div>
    );
  }

  if (session && !isAdmin) {
    return <div className="p-8 text-center"><p>Yönetici yetkiniz bulunmuyor.</p><button onClick={onClose}>Geri dön</button><button className="ml-4" onClick={handleLogout}>Çıkış yap</button></div>;
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="inline-block rounded-md bg-red-700 px-2 py-0.5 text-xs font-bold text-white">
                ŞEF PANELİ
              </span>
              <h1 className="mt-1 text-xl font-bold text-slate-900">REduvar ŞEF</h1>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Kapat
              </button>
            )}
          </div>

          {authError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {authError}
            </div>
          )}

          <label className="block text-xs font-semibold text-slate-700">
            E-posta
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sef@koro.org"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-600"
            />
          </label>

          <label className="mt-3 block text-xs font-semibold text-slate-700">
            Şifre
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-600"
            />
          </label>

          <button
            type="submit"
            disabled={authLoading}
            className="mt-5 w-full rounded-xl bg-red-700 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
          >
            Giriş Yap
          </button>
        </form>
      </div>
    );
  }

  return (
    <><div className="min-h-screen bg-slate-50 pb-12 text-slate-900">
      {/* Üst Bar */}
      <header className="sticky top-0 z-20 border-b border-red-900/10 bg-red-700 text-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-extrabold text-red-700">
              YÖNETİM
            </span>
            <h1 className="text-base font-bold tracking-tight">RE.duvar</h1>
          </div>

          <div className="flex items-center gap-2">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
              >
                Vitrine Dön
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              Çıkış
            </button>
          </div>
        </div>
      </header>

      <ManagementCenter actor={session?.user?.id} onTabChange={tab=>setSongsTab(tab==='songs')}/>
      {!songsTab&&<main className="mx-auto max-w-4xl space-y-6 px-4 pt-5">
        {statusMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {errorMsg}
          </div>
        )}

        {/* Eser Ekleme / Düzenleme Formu */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? 'Eseri Düzenle' : 'Yeni Eser Ekle'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                Düzenlemeyi İptal Et
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
              Eser Adı *
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Örn: Yöresel Türkü / Eser Adı"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Yöre
              <input
                type="text"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                placeholder="Örn: Sivas, Orta Anadolu..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Makam / Ton
              <input
                type="text"
                value={form.makam_or_ton}
                onChange={(e) => setForm({ ...form, makam_or_ton: e.target.value })}
                placeholder="Örn: Hüseyni, Rast, La Minör..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Usûl / Ölçü Zamanı
              <input
                type="text"
                value={form.time_signature}
                onChange={(e) => setForm({ ...form, time_signature: e.target.value })}
                placeholder="Örn: 9/8, 4/4, Sofyan..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-slate-700">
                Ölçü Sayısı
                <input
                  type="number"
                  min="0"
                  value={form.measures}
                  onChange={(e) => setForm({ ...form, measures: e.target.value })}
                  placeholder="Örn: 48"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-600"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                Sıra No
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-600"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
              Nota Görseli Yükle (Supabase Storage)
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-red-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-red-800"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
              Görsel URL (İsteğe Bağlı / Otomatik Dolar)
              <input
                type="url"
                value={form.sheet_music_url}
                onChange={(e) => setForm({ ...form, sheet_music_url: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
              Şef Notları / Prova Talimatları
              <textarea
                rows="3"
                value={form.conductor_notes}
                onChange={(e) => setForm({ ...form, conductor_notes: e.target.value })}
                placeholder="Giriş ölçüleri, dinamikler, artikülasyon notları..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
            >
              {saving ? 'Kaydediliyor...' : editingId ? 'Değişiklikleri Kaydet' : 'Eseri Kaydet'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Temizle
            </button>
          </div>
        </form>

        {/* Repertuvar Listesi ve Yedekleme */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kayıtlı Repertuvar ({filteredItems.length})
              </h2>
              <p className="text-xs text-slate-500">
                Tüm değişiklikler kalıcı veritabanına işlenir.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                JSON Yedek Al
              </button>
              <label className="cursor-pointer rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100">
                JSON Yükle
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="mt-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Eser adı, yöre veya makam ile ara..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-red-600"
            />
          </div>

          {loadingList ? (
            <p className="py-8 text-center text-sm text-slate-500">Listeleniyor...</p>
          ) : filteredItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Henüz kayıtlı eser bulunmuyor.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    {item.sheet_music_url ? (
                      <img
                        src={item.sheet_music_url}
                        alt={item.title}
                        className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-xs font-bold text-red-700">
                        NOTA
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                        {item.region && (
                          <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                            {item.region}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {[
                          item.makam_or_ton && `Makam/Ton: ${item.makam_or_ton}`,
                          item.time_signature && `Usûl: ${item.time_signature}`,
                          item.measures && `${item.measures} ölçü`,
                        ]
                          .filter(Boolean)
                          .join(' • ') || 'Detay girilmemiş'}
                      </p>
                      {item.conductor_notes && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {item.conductor_notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Düzenle
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.title)}
                      className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>}
    </div>
</>
  );
}
function Avatar({id,name,size=36,version=0}) {
 const [url,setUrl]=useState('');
 useEffect(()=>{let alive=true;setUrl('');if(id)supabase.storage.from('profile-photos').createSignedUrl(`${id}/avatar.jpg`,3600).then(({data,error})=>{if(alive&&!error)setUrl(data.signedUrl);}).catch(()=>{});return()=>{alive=false;};},[id,version]);
 const initials=(name||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toLocaleUpperCase('tr');
 return <span className="inline-flex rounded-full bg-red-100 text-red-800 font-bold items-center justify-center overflow-hidden shrink-0 align-middle" style={{width:size,height:size}}>{url?<img src={url} alt={name||'Profil'} className="w-full h-full object-cover" onError={()=>setUrl('')}/>:initials}</span>;
}
function ManagementCenter({actor,onTabChange}) {
 const [memberOpen,setMemberOpen]=useState({}),[memberTarget,setMemberTarget]=useState({});
 const [expandedUser,setExpandedUser]=useState(null);
 const [expandedChoir,setExpandedChoir]=useState(null),[memberQuery,setMemberQuery]=useState('');
 const [query,setQuery]=useState(''),[details,setDetails]=useState(null),[targets,setTargets]=useState({});
 const [data,setData]=useState(null),[tab,setTab]=useState('users'),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[title,setTitle]=useState(''),[body,setBody]=useState('');
 const call=async payload=>{const {data,error}=await supabase.functions.invoke('admin-actions',{body:payload});if(error){let detail;try{detail=await error.context?.json();}catch{}throw new Error(detail?.error||error.message);}if(data?.error)throw new Error(data.error);return data;};
 const refresh=async()=>setData(await call({action:'list'}));
 useEffect(()=>{refresh().catch(e=>setMessage(e.message));},[actor]);
 const run=async(action,target,value)=>{if(busy||!window.confirm(action==='choir_delete'?'Koroyu kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.':'Bu yönetici işlemini onaylıyor musunuz?'))return;setBusy(true);setMessage('');try{await call({action,target,value,title,body});setMessage('İşlem tamamlandı.');if(action==='announcement'){setTitle('');setBody('');}await refresh();}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 const btn='px-3 py-2 rounded-lg border bg-white text-sm disabled:opacity-40';
 const users=data?.users||[],choirs=data?.choirs||[];
 const sortedUsers=[...users].sort((a,b)=>(a.full_name||'').localeCompare(b.full_name||'','tr'));
 const membersByChoir=new Map(choirs.map(c=>[c.id,new Map()]));
 const userById=new Map(users.map(u=>[u.id,u]));
 for(const m of data?.members||[]){if(userById.has(m.user_id))membersByChoir.get(m.choir_id)?.set(m.user_id,m.status==='approved'?'':'Başvuru bekliyor');}
 for(const c of choirs){if(userById.has(c.conductor_id))membersByChoir.get(c.id)?.set(c.conductor_id,'Şef');}
 const groupedIds=new Set(Array.from(membersByChoir.values()).flatMap(m=>Array.from(m.keys())));
 const groups=[...choirs].sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr')).map(c=>({id:c.id,name:c.name||'İsimsiz koro',suspended:c.suspended,people:sortedUsers.filter(u=>membersByChoir.get(c.id).has(u.id)),labels:membersByChoir.get(c.id)}));
 // Üyeliği olmayan hesaplar da yönetilmeye devam edebilsin.
 const unassigned=sortedUsers.filter(u=>!groupedIds.has(u.id));
 if(unassigned.length)groups.push({id:'unassigned',name:'Korosu olmayan kullanıcılar',people:unassigned,labels:new Map()});
 const searchNorm=v=>String(v||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();
 const searchText=searchNorm(memberQuery);
 const foundUsers=searchText?sortedUsers.filter(u=>searchText.split(/\s+/).every(word=>searchNorm([u.full_name,u.email,u.username].filter(Boolean).join(' ')).includes(word))):[];
 const resetMemberDetails=()=>{setExpandedUser(null);setMemberOpen({});};
 const toggleChoir=id=>{setExpandedChoir(v=>v===id?null:id);resetMemberDetails();};
 const updateMemberQuery=value=>{setMemberQuery(value);setExpandedChoir(null);resetMemberDetails();};

 const renderUser=(u,label)=><div key={u.id} className={tab==='users'?'min-w-0':'p-3 bg-white border rounded-xl space-y-2'}>
 {tab==='users'&&<button type="button" aria-expanded={expandedUser===u.id} aria-controls={'admin-user-'+u.id} onClick={()=>{setExpandedUser(v=>v===u.id?null:u.id);setMemberOpen({});}} className={'flex w-full min-w-0 items-center justify-between gap-3 px-3.5 py-3 text-left text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600 '+(expandedUser===u.id?'bg-red-50 text-red-800':'bg-white text-slate-800 hover:bg-slate-50')}><span className="min-w-0 break-words">{u.full_name?.trim()||'İsimsiz kullanıcı'}{label&&<span className="ml-2 text-[10px] font-medium text-slate-500">{label}</span>}</span><ChevronDown aria-hidden="true" className={'h-4 w-4 shrink-0 text-red-700 transition-transform duration-200 '+(expandedUser===u.id?'rotate-180':'')}/></button>}
 {(tab!=='users'||expandedUser===u.id)&&<div id={'admin-user-'+u.id} className={tab==='users'?'space-y-3 border-t border-slate-100 bg-slate-50/60 p-3.5':'space-y-2'}>
 <div className="flex items-center gap-2.5 min-w-0"><Avatar id={u.id} name={u.full_name}/><div className="min-w-0 flex-1">{tab!=='users'&&<b className="block break-words">{u.full_name}</b>}<span className="block text-xs text-slate-600 break-all">{u.email} · {roleLabel(u)} {u.is_admin?'· Yönetici':''} {u.suspended?'· Askıda':''} {u.email_confirmed===true?'· E-posta doğrulandı':u.email_confirmed===false?'· E-posta doğrulanmadı':''}</span></div></div><div className="flex flex-wrap gap-2">
 {tab==='users'&&!u.is_admin&&u.id!==actor&&roleStatus(u)!=='pending'&&<><button disabled={busy} className={btn} onClick={()=>run('role',u.id,u.role==='conductor'?'chorister':'conductor')}>Rol değiştir</button><button disabled={busy} className={btn} onClick={()=>run(u.suspended?'restore':'suspend',u.id)}>{u.suspended?'Etkinleştir':'Askıya al'}</button><button disabled={busy} className={btn+' text-red-700'} onClick={()=>run('delete',u.id)}>Hesabı sil</button></>}
 {tab==='admins'&&u.id!==actor&&<button disabled={busy} className={btn} onClick={()=>run('admin',u.id,!u.is_admin)}>{u.is_admin?'Yetkiyi kaldır':'Yönetici yap'}</button>}
 {(tab==='requests'||tab==='users')&&roleStatus(u)==='pending'&&<><button disabled={busy||u.suspended||u.email_confirmed===false} className={btn} onClick={()=>run('approve_request',u.id)}>Şefliği Onayla</button><button disabled={busy} className={btn} onClick={()=>run('reject',u.id)}>Reddet</button></>}
 {tab==='users'&&u.role==='chorister'&&!u.suspended&&roleStatus(u)!=='pending'&&<button className={btn+' text-red-700'} disabled={busy} onClick={()=>setMemberOpen(v=>({...v,[u.id]:!v[u.id]}))}>Koroya Ekle</button>}
 </div>
 {tab==='users'&&<div className="space-y-2"><p className="text-xs font-semibold">Koro üyelikleri</p>{!(data.members||[]).some(m=>m.user_id===u.id)&&<p className="text-xs text-slate-500">Henüz üyelik yok.</p>}{(data.members||[]).filter(m=>m.user_id===u.id).map(m=><div key={m.choir_id} className="flex flex-wrap items-center gap-2 text-sm"><span>{choirs.find(c=>c.id===m.choir_id)?.name||m.choir_id} · {m.status==='approved'?'Onaylı':'Bekliyor'}</span><button className={btn+' text-red-700'} disabled={busy} onClick={()=>run('member_remove',u.id,m.choir_id)}>Korodan Çıkar</button></div>)}
 {memberOpen[u.id]&&u.role==='chorister'&&!u.suspended&&roleStatus(u)!=='pending'&&<div className="flex flex-wrap gap-2"><select className="border rounded p-2 max-w-full min-w-0" value={memberTarget[u.id]||''} onChange={e=>setMemberTarget(v=>({...v,[u.id]:e.target.value}))}><option value="">Koro seç</option>{choirs.filter(c=>!c.suspended&&!(data.members||[]).some(m=>m.user_id===u.id&&m.choir_id===c.id&&m.status==='approved')).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button className={btn} disabled={busy||!memberTarget[u.id]||!choirs.some(c=>c.id===memberTarget[u.id]&&!c.suspended&&!(data.members||[]).some(m=>m.user_id===u.id&&m.choir_id===c.id&&m.status==='approved'))} onClick={()=>run('member_add',u.id,memberTarget[u.id])}>Üyeliği Onayla</button></div>}</div>}
 </div>}
 </div>;
 return <section className="max-w-4xl mx-auto p-4 space-y-4 bg-slate-50"><h2 className="text-xl font-bold text-red-700">Sistem Yönetim Merkezi</h2>
 <div className="grid grid-cols-2 gap-2">{[['Şef',users.filter(u=>roleStatus(u)==='conductor').length],['Korist',users.filter(u=>roleStatus(u)==='chorister').length],['Koro',choirs.length],['Bekleyen şef adayı',users.filter(u=>roleStatus(u)==='pending').length],['Reddedilen başvuru',users.filter(u=>roleStatus(u)==='rejected').length]].map(([k,v])=><div key={k} className="bg-white border rounded-xl p-3">{k}<div className="text-2xl font-bold">{data?v:'—'}</div></div>)}</div>
 <div className="flex flex-wrap gap-2">{[['users','Kullanıcılar'],['choirs','Korolar'],['songs','Eser Yönetimi'],['requests','Şeflik Başvuruları'],['admins','Yöneticiler'],['announcement','Genel Duyuru'],['audit','İşlem Geçmişi']].map(([k,v])=><button key={k} className={btn+(tab===k?' !bg-red-700 text-white':'')} onClick={()=>{if(k!==tab){resetMemberDetails();setExpandedChoir(null);setMemberQuery('');}setTab(k);onTabChange?.(k);}}>{v}</button>)}<button className={btn} onClick={()=>refresh().catch(e=>setMessage(e.message))}>Yenile</button></div>
 {message&&<p role="status" className="p-3 bg-white border rounded">{message}</p>}
 {tab==='songs'?<AdminSongManager onAuditChange={()=>refresh().catch(()=>{})}/>:!data?<p>Veriler yükleniyor veya bağlantı bekleniyor.</p>:<>
 {tab==='users'&&<div className="space-y-3">
 <div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"/><input type="search" aria-label="Üye ara" placeholder="Üye ara (isim veya e-posta)" value={memberQuery} onChange={e=>updateMemberQuery(e.target.value)} className="w-full min-w-0 rounded-xl bg-white border border-slate-200 pl-9 pr-10 py-3 text-sm outline-none focus:border-red-600"/>{memberQuery&&<button type="button" aria-label="Aramayı temizle" onClick={()=>updateMemberQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500"><X className="w-4 h-4"/></button>}</div>
 {searchText?<div className="space-y-2"><p className="px-1 text-xs text-slate-500">{foundUsers.length} kullanıcı bulundu</p><div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">{foundUsers.length?foundUsers.map(u=>renderUser(u)):<p className="p-4 text-sm text-slate-500">Aramanıza uygun üye bulunamadı.</p>}</div></div>:<div className="space-y-2">
 {!groups.length&&<p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">Kayıtlı koro veya kullanıcı yok.</p>}
 {groups.map(g=><section key={g.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
 <button type="button" aria-expanded={expandedChoir===g.id} aria-controls={'admin-choir-group-'+g.id} onClick={()=>toggleChoir(g.id)} className="flex w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600">
 <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-700">{g.id==='unassigned'?<Users className="h-4 w-4"/>:<Folder className="h-4 w-4"/>}</span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-800 break-words">{g.name}</span><span className="block mt-0.5 text-xs text-slate-500">{g.people.length} kişi{g.suspended?' · Askıda':''}</span></span><ChevronDown aria-hidden="true" className={'h-4 w-4 shrink-0 text-red-700 transition-transform duration-200 '+(expandedChoir===g.id?'rotate-180':'')}/></button>
 {expandedChoir===g.id&&<div id={'admin-choir-group-'+g.id} className="border-t border-slate-200 divide-y divide-slate-100">{g.people.length?g.people.map(u=>renderUser(u,g.labels.get(u.id))):<p className="px-4 py-3 text-xs text-slate-500">Bu koroda kayıtlı kişi yok.</p>}</div>}
 </section>)}
 </div>}
 </div>}
 {['admins','requests'].includes(tab)&&<div className="space-y-3">{(tab==='requests'?users.filter(u=>roleStatus(u)==='pending'):users).map(u=>renderUser(u))}{tab==='requests'&&!users.some(u=>roleStatus(u)==='pending')&&<p className="px-3 py-4 text-sm text-slate-500">Kayıt bulunamadı.</p>}</div>}
 {tab==='choirs'&&<><input className="w-full border rounded p-2" placeholder="Koro veya şef ara" value={query} onChange={e=>setQuery(e.target.value)}/>{choirs.filter(c=>`${c.name} ${users.find(u=>u.id===c.conductor_id)?.full_name||''}`.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))).map(c=><div key={c.id} className="p-3 bg-white border rounded-xl space-y-2"><b>{c.name}</b> · {c.suspended?'Askıda':'Aktif'}<p>Şef: {users.find(u=>u.id===c.conductor_id)?.full_name||'—'} · {c.count} üye</p><div className="flex flex-wrap gap-2"><button className={btn} onClick={async()=>{try{setDetails(await call({action:'choir_details',target:c.id}));}catch(e){setMessage(e.message);}}}>Detaylar</button><button className={btn} disabled={busy} onClick={()=>run(c.suspended?'choir_restore':'choir_suspend',c.id)}>{c.suspended?'Etkinleştir':'Askıya Al'}</button><button className={btn} disabled={busy} onClick={()=>{const name=window.prompt('Yeni koro adı:',c.name);if(name===null)return;const next=name.trim();if(!next||next.length>150){setMessage('Koro adı 1–150 karakter olmalıdır.');return;}if(next!==c.name)run('choir_rename',c.id,next);}}>Koro Adını Değiştir</button><button className={btn+' text-red-700'} disabled={busy} onClick={()=>run('choir_delete',c.id)}>Koroyu Sil</button></div><select className="border rounded p-2" value={targets[c.id]||''} onChange={e=>setTargets(v=>({...v,[c.id]:e.target.value}))}><option value="">Yeni şef seç</option>{users.filter(u=>roleStatus(u)==='conductor'&&!u.suspended&&u.id!==c.conductor_id).map(u=><option key={u.id} value={u.id}>{u.full_name}</option>)}</select> <button className={btn} disabled={busy||!targets[c.id]} onClick={()=>run('choir_transfer',c.id,targets[c.id])}>Şef Değiştir</button></div>)}{details&&<div className="border rounded p-3 bg-white"><button className={btn} onClick={()=>setDetails(null)}>Kapat</button><h3 className="font-bold">{details.choir.name}</h3><h4>Üyeler</h4>{details.members.map(m=><p key={m.user_id}>{users.find(u=>u.id===m.user_id)?.full_name||m.user_id} · {m.status}</p>)}<h4>Eserler</h4>{details.songs.map(s=><p key={s.id}>{s.title} {s.archived_at?'(Arşivde)':''}</p>)}</div>}</>}
 {tab==='announcement'&&<div className="space-y-2"><input className="w-full border rounded p-2" placeholder="Başlık" value={title} maxLength={200} onChange={e=>setTitle(e.target.value)}/><textarea className="w-full border rounded p-2" placeholder="Duyuru" value={body} maxLength={10000} onChange={e=>setBody(e.target.value)}/><button className={btn} disabled={busy||!title.trim()||!body.trim()} onClick={()=>run('announcement')}>Tüm korolara yayınla</button></div>}
 {tab==='audit'&&data.audit.map(a=><div key={a.id} className="bg-white border rounded p-2 text-sm">{new Date(a.created_at).toLocaleString('tr-TR')} · {users.find(u=>u.id===a.actor)?.full_name||a.actor} · {assistantAuditLabels[a.action]||a.action} · {a.detail} · {a.target}</div>)}
 </> }</section>;
}

// Koro eserleri, ortak repertuvar kataloğundan bağımsız yönetilir.
const SONG_GROUPS=[
 {key:'sheets',label:'Nota sayfaları',bucket:'choir-sheets',accept:'.pdf,.jpg,.jpeg,.png,.webp,.gif'},
 {key:'vocal_records',label:'Ses kayıtları',bucket:'choir-media',accept:'audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.opus'},
 {key:'instrument_records',label:'Saz kayıtları ve videolar',bucket:'choir-media',accept:'audio/*,video/*,.mp3,.wav,.m4a,.aac,.mp4,.mov,.webm'}
];
const adminRecords=(s,k)=>Array.isArray(s?.[k])?s[k]:[];
const adminCheck=({data,error})=>{if(error)throw new Error(error.message||'İşlem tamamlanamadı');return data;};
const songRpc=async(name,body)=>adminCheck(await supabase.rpc(name,body));
const smallBtn='inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40';
const redBtn='inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-40';
const inputClass='w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-600';
const safeWebUrl=raw=>{try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
function adminVideoLink(raw){
 try{
  const u=new URL(raw.trim());if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  const p=u.pathname.split('/').filter(Boolean);let id;
  if(u.hostname==='youtu.be')id=p[0];
  else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=p[0]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(p[0])?p[1]:null;
  if(id&&/^[A-Za-z0-9_-]{11}$/.test(id))return {provider:'youtube',videoId:id,externalUrl:'https://www.youtube.com/watch?v='+id,mediaType:'external',title:'YouTube Videosu'};
  if(['instagram.com','www.instagram.com'].includes(u.hostname)&&['reel','reels','p','tv'].includes(p[0])&&/^[A-Za-z0-9_-]+$/.test(p[1]||''))return {provider:'instagram',externalUrl:'https://www.instagram.com/'+(p[0]==='reels'?'reel':p[0])+'/'+p[1]+'/',mediaType:'external',title:'Instagram Videosu'};
 }catch{}return null;
}
function adminFileRecord(file,group,choir){
 if(!file.size||file.size>50000000)throw new Error('Dosya boş olmamalı ve 50 MB sınırını aşmamalı.');
 const audio=/^audio\//i.test(file.type)||/\.(mp3|wav|m4a|aac|ogg|flac|opus|wma|aiff|amr)$/i.test(file.name);
 const video=/^video\//i.test(file.type)||/\.(mp4|webm|mov|mkv|avi|m4v|3gp)$/i.test(file.name);
 const sheet=/\.(pdf|jpe?g|png|webp|gif)$/i.test(file.name);
 if(!(group.key==='sheets'?sheet:group.key==='vocal_records'?audio:audio||video))throw new Error('Desteklenmeyen dosya biçimi.');
 const id=crypto.randomUUID(),ext=(file.name.split('.').pop()||'bin').replace(/[^A-Za-z0-9]/g,'')||'bin',path=choir+'/'+id+'.'+ext;
 return group.key==='sheets'?{id,path,name:file.name,mimeType:/\.pdf$/i.test(file.name)?'application/pdf':file.type}:{id,path,title:file.name,ext,part:'Tümü',duration:'Kayıt',mediaType:group.key==='instrument_records'&&video?'video':'audio'};
}
async function adminCleanup(files){
 // Sadece kaydı artık hiçbir eserde kullanılmayan dosyaları Storage API ile kaldır.
 let warnings=0;
 for(const {bucket,path} of files){
  if(!path)continue;
  try{
   const safe=await songRpc('admin_song_unreferenced',{p_bucket:bucket,p_path:path});
   if(!safe)continue; // Başka bir eser kullanıyor veya yetki artık yok.
   const removed=adminCheck(await supabase.storage.from(bucket).remove([path]));
   if(!removed?.length)warnings++;
  }catch{warnings++;}
 }
 return warnings;
}
function SongMediaPreview({record,group}){
 const [url,setUrl]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 const external=record.mediaType==='external'&&adminVideoLink(record.externalUrl||'');
 const open=async()=>{setLoading(true);setError('');try{
  const next=record.path?adminCheck(await supabase.storage.from(group.bucket).createSignedUrl(record.path,3600)).signedUrl:safeWebUrl(record.url);
  if(!next)throw new Error('Dosya bağlantısı bulunamadı.');setUrl(next);
 }catch(e){setError(e.message);}finally{setLoading(false);}};
 if(external)return <a className="text-xs font-semibold text-red-700 underline" href={external.externalUrl} target="_blank" rel="noopener noreferrer">Videoyu aç</a>;
 if(!url)return <div><button type="button" className={smallBtn} onClick={open} disabled={loading}>{loading?'Açılıyor…':'Dosyayı aç'}</button>{error&&<p role="alert" className="mt-1 text-xs text-red-700 break-words">{error}</p>}</div>;
 const pdf=record.mimeType==='application/pdf'||/\.pdf$/i.test(record.name||record.path||'');
 return <div className="w-full space-y-2">
  {group.key==='sheets'?(pdf?<iframe title={record.name||'Nota PDF'} src={url} className="h-80 w-full rounded border"/>:<img alt={record.name||'Nota'} src={url} className="w-full max-h-[70vh] object-contain rounded border"/>):record.mediaType==='video'?<video controls playsInline preload="metadata" src={url} className="w-full rounded"/>:<audio controls preload="metadata" src={url} className="w-full max-w-full"/>}
  <div className="flex flex-wrap gap-2"><a className={smallBtn} href={url} target="_blank" rel="noopener noreferrer">Yeni sekmede aç</a><button type="button" className={smallBtn} onClick={()=>setUrl('')}>Kapat</button></div>
 </div>;
}

function AdminSongManager({onAuditChange}){
 const [catalog,setCatalog]=useState({choirs:[],songs:[],total:0}),[query,setQuery]=useState(''),[choir,setChoir]=useState(''),[filter,setFilter]=useState('all'),[offset,setOffset]=useState(0),[refresh,setRefresh]=useState(0);
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[message,setMessage]=useState(''),[selected,setSelected]=useState(null),[busy,setBusy]=useState(false);
 const lock=useRef(false),editorRef=useRef(null);
 useEffect(()=>{if(selected?.song?.id)editorRef.current?.scrollIntoView({block:'start',behavior:'smooth'});},[selected?.song?.id]);
 useEffect(()=>{let alive=true;setLoading(true);setError('');
  songRpc('admin_song_list',{p_choir:choir||null,p_query:query,p_filter:filter,p_offset:offset}).then(d=>{if(alive){setCatalog(d);setLoading(false);}}).catch(e=>{if(alive){setError(e.message);setLoading(false);}});
  return()=>{alive=false;};
 },[choir,query,filter,offset,refresh]);
 const updateList=()=>{setRefresh(x=>x+1);onAuditChange?.();};
 const run=async fn=>{if(lock.current)return;lock.current=true;setBusy(true);setMessage('');setError('');try{await fn();}catch(e){setError(e.message||'İşlem başarısız.');}finally{setBusy(false);lock.current=false;}};
 const open=id=>run(async()=>{setSelected(await songRpc('admin_song_get',{p_song:id}));});
 const mutate=(snapshot,action,payload={},target=null)=>songRpc('admin_song_mutate',{p_song:snapshot.song.id,p_version:snapshot.version,p_action:action,p_payload:payload,p_target:target});
 const commit=async(action,payload,target)=>{const next=await mutate(selected,action,payload,target);if(action==='delete')setSelected(null);else if(action!=='copy')setSelected(next);updateList();return next;};
 const info=selected?.song;
 return <section className="space-y-3">
  <div className="rounded-2xl border bg-white p-4 space-y-3">
   <div className="flex items-center justify-between gap-2"><h3 className="font-bold text-red-800 flex items-center gap-2"><Music className="w-5 h-5"/>Eser Yönetimi</h3><button className={smallBtn} disabled={busy||loading} onClick={()=>{setSelected(null);setRefresh(x=>x+1);}}>Yenile</button></div>
   <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">Aktif eser <strong className="block mt-1 text-xl text-slate-900">{catalog.choirs.reduce((n,c)=>n+Number(c.active_count||0),0)}</strong></div><div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">Arşivde <strong className="block mt-1 text-xl">{catalog.choirs.reduce((n,c)=>n+Number(c.archived_count||0),0)}</strong></div></div>
   <fieldset disabled={busy} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
    <input aria-label="Eser, koro veya şef ara" className={inputClass+' sm:col-span-2'} placeholder="Eser, koro veya şef ara…" value={query} maxLength={200} onChange={e=>{setQuery(e.target.value);setOffset(0);setSelected(null);}}/>
    <select aria-label="Koro filtresi" className={inputClass} value={choir} onChange={e=>{setChoir(e.target.value);setOffset(0);setSelected(null);}}><option value="">Tüm korolar</option>{catalog.choirs.map(c=><option key={c.id} value={c.id}>{c.name}{c.suspended?' (Askıda)':''}</option>)}</select>
    <select aria-label="Arşiv filtresi" className={inputClass} value={filter} onChange={e=>{setFilter(e.target.value);setOffset(0);setSelected(null);}}><option value="all">Tüm eserler</option><option value="active">Aktif eserler</option><option value="archived">Arşivlenmiş eserler</option></select>
   </fieldset>
  </div>
  {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 break-words">{error}</p>}
  {message&&<p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 break-words">{message}</p>}
  {info&&<div ref={editorRef} className="scroll-mt-20"><AdminSongEditor key={info.id} snapshot={selected} catalog={catalog.choirs} busy={busy} run={run} commit={commit} reload={()=>open(info.id)} close={()=>setSelected(null)} notify={setMessage}/></div>}
  {loading?<p className="p-3 text-sm text-slate-500">Eserler yükleniyor…</p>:!catalog.songs.length?<p className="rounded-xl border bg-white p-4 text-sm text-slate-500">Eşleşen eser bulunamadı.</p>:catalog.choirs.filter(c=>catalog.songs.some(s=>s.choir_id===c.id)).map(c=><article key={c.id} className="rounded-2xl bg-white border overflow-hidden">
   <div className="flex items-start gap-3 p-3 bg-slate-50 border-b"><Folder className="w-5 h-5 text-red-700 shrink-0 mt-0.5"/><div className="min-w-0"><h4 className="font-bold break-words text-slate-900">{c.name}{c.suspended&&<span className="ml-2 text-xs text-red-700">Askıda</span>}</h4><p className="text-xs text-slate-500 break-words">{c.conductor||'Şef belirtilmedi'} · {c.active_count} aktif · {c.archived_count} arşiv</p></div></div>
   {catalog.songs.filter(s=>s.choir_id===c.id).map(s=><div key={s.id} className="flex items-center justify-between gap-2 px-3 py-3 border-b last:border-b-0">
    <div className="min-w-0 flex-1"><h5 className="text-sm font-semibold break-words">{s.title} {s.archived_at&&<span className="inline-block text-[10px] font-semibold text-red-700 bg-red-50 px-1.5 py-0.5 rounded">Arşivde</span>}</h5><p className="text-xs text-slate-500 mt-1">{s.sheets_count} nota · {s.vocal_count} ses · {s.instrument_count} saz/video</p></div>
    <button className={smallBtn+' shrink-0'} disabled={busy} aria-label={s.title+' düzenle'} onClick={()=>open(s.id)}><Pencil className="w-3.5 h-3.5"/>Düzenle</button>
   </div>)}
  </article>)}
  {!loading&&catalog.total>50&&<div className="flex flex-wrap justify-between items-center gap-2"><button className={smallBtn} disabled={busy||offset===0} onClick={()=>{setOffset(v=>Math.max(0,v-50));setSelected(null);}}>Önceki</button><span className="text-xs">{offset+1}–{Math.min(offset+50,catalog.total)} / {catalog.total}</span><button className={smallBtn} disabled={busy||offset+50>=catalog.total} onClick={()=>{setOffset(v=>v+50);setSelected(null);}}>Sonraki</button></div>}
 </section>;
}

function AdminSongEditor({snapshot,catalog,busy,run,commit,reload,close,notify}){
 const s=snapshot.song;
 const fields=[['title','Eser adı'],['region','Yöre'],['tone_tempo','Ton / tempo'],['status','Durum'],['note','Şef notları']];
 const values=()=>Object.fromEntries(fields.map(([k])=>[k,s[k]??'']));
 const [draft,setDraft]=useState(values),[copyTarget,setCopyTarget]=useState(''),[video,setVideo]=useState('');
 useEffect(()=>setDraft(values()),[s.title,s.region,s.tone_tempo,s.status,s.note]);
 const dirty=fields.some(([k])=>draft[k]!==String(s[k]??''));
 const saveMedia=(group,records)=>commit('media',{column:group.key,records});
 const fileList=group=>adminRecords(s,group.key);
 const upload=(group,file)=>run(async()=>{
  const record=adminFileRecord(file,group,s.choir_id);const options={upsert:false,...(/\.aac$/i.test(file.name)?{contentType:'audio/aac'}:record.mimeType?{contentType:record.mimeType}:file.type?{contentType:file.type}:{})};
  adminCheck(await supabase.storage.from(group.bucket).upload(record.path,file,options));
  try{await saveMedia(group,[...fileList(group),record]);}catch(e){await adminCleanup([{bucket:group.bucket,path:record.path}]);throw e;}
  notify('Dosya esere eklendi.');
 });
 const remove=(group,index)=>{if(!window.confirm('Bu dosya eser içinden silinsin mi?'))return;run(async()=>{
  const r=fileList(group)[index];await saveMedia(group,fileList(group).filter((_,i)=>i!==index));
  const warnings=await adminCleanup([{bucket:group.bucket,path:r.path}]);notify('Dosya eserden kaldırıldı.'+(warnings?' Depolama temizliği tamamlanamadı.':''));
 });};
 const reorder=(group,i,direction)=>run(async()=>{const records=[...fileList(group)];const j=i+direction;if(j<0||j>=records.length)return;[records[i],records[j]]=[records[j],records[i]];await saveMedia(group,records);notify('Nota sırası kaydedildi.');});
 const addOrEditVideo=(index,raw)=>run(async()=>{
  const link=adminVideoLink(raw);if(!link)throw new Error('Geçerli HTTPS YouTube veya Instagram video bağlantısı girin.');
  const group=SONG_GROUPS[2],records=[...fileList(group)];
  if(records.some((r,i)=>i!==index&&r.externalUrl===link.externalUrl))throw new Error('Bu bağlantı zaten mevcut.');
  const record={...link,id:index<0?crypto.randomUUID():records[index].id||crypto.randomUUID()};
  if(index<0)records.push(record);else records[index]=record;
  await saveMedia(group,records);setVideo('');notify('Video bağlantısı kaydedildi.');
 });
 const copy=()=>{if(!copyTarget||!window.confirm('Eser notaları ve kayıtlarıyla birlikte seçilen koroya aktif eser olarak kopyalansın mı?'))return;run(async()=>{
  const uploaded=[];let saved=false;
  try{
   const payload={};
   for(const group of SONG_GROUPS){payload[group.key]=[];for(const r of fileList(group)){
    const {url,...meta}=r,id=crypto.randomUUID();
    if(!r.path){const link=adminVideoLink(r.externalUrl||'');if(!link)throw new Error('Eski bir dosya yoluna erişilemiyor; kopyalama iptal edildi. Kaynak eser değişmedi.');payload[group.key].push({...meta,...link,id});continue;}
    const ext=(r.path.split('.').pop()||'bin').replace(/[^A-Za-z0-9]/g,'').slice(0,10)||'bin',path=copyTarget+'/'+id+'.'+ext;
    const blob=adminCheck(await supabase.storage.from(group.bucket).download(r.path));
    adminCheck(await supabase.storage.from(group.bucket).upload(path,blob,{upsert:false,...(blob.type?{contentType:blob.type}:{})}));uploaded.push({bucket:group.bucket,path});
    payload[group.key].push({...meta,id,path});
   }}
   await commit('copy',payload,copyTarget);saved=true;notify('Eser seçilen koroya kopyalandı. Kaynak eser korundu.');setCopyTarget('');
  }finally{if(!saved)await adminCleanup(uploaded);}
 });};
 const del=()=>{if(!window.confirm('Bu eseri ve kullanılmayan dosyalarını kalıcı olarak silmek istediğinize emin misiniz?'))return;run(async()=>{
  const paths=SONG_GROUPS.flatMap(g=>fileList(g).map(r=>({bucket:g.bucket,path:r.path})));await commit('delete');const warnings=await adminCleanup(paths);notify('Eser silindi.'+(warnings?' Depolamadaki bazı dosyalar temizlenemedi.':''));
 });};
 return <article className="rounded-2xl border border-red-200 bg-white p-3 sm:p-5 space-y-4">
  <div className="flex justify-between items-start gap-2"><div className="min-w-0"><h4 className="font-bold text-red-800 break-words">{s.title}</h4><p className="text-xs text-slate-500 break-words">{catalog.find(c=>c.id===s.choir_id)?.name||'Koro'} · {s.archived_at?'Arşivde':'Aktif'}</p></div><button className={smallBtn+' shrink-0'} disabled={busy} onClick={()=>{if(!dirty||window.confirm('Kaydedilmemiş değişiklikler kapatılsın mı?'))close();}}>Kapat</button></div>
  <form onSubmit={e=>{e.preventDefault();run(async()=>{await commit('save',draft);notify('Eser bilgileri kaydedildi.');});}} className="space-y-3">
   <fieldset disabled={busy} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
    {fields.map(([k,label])=><label key={k} className={'block text-xs font-semibold text-slate-600 '+(k==='title'||k==='note'?'sm:col-span-2':'')}>{label}
     {k==='note'?<textarea rows={3} className={inputClass+' mt-1'} value={draft[k]} onChange={e=>setDraft(v=>({...v,[k]:e.target.value}))}/>:k==='status'?<select className={inputClass+' mt-1'} value={draft[k]} onChange={e=>setDraft(v=>({...v,[k]:e.target.value}))}>{[...new Set(['Bu Hafta Çalışılacaklar','Konser Repertuvarı','Arşiv',draft[k]])].map(x=><option key={x}>{x}</option>)}</select>:<input className={inputClass+' mt-1'} value={draft[k]} required={k==='title'} maxLength={k==='title'?300:undefined} onChange={e=>setDraft(v=>({...v,[k]:e.target.value}))}/>}
    </label>)}
   </fieldset>
   <div className="flex flex-wrap gap-2"><button className={redBtn} disabled={busy||!dirty||!draft.title.trim()} type="submit">Bilgileri kaydet</button><button type="button" className={smallBtn} disabled={busy} onClick={()=>{if(!dirty||window.confirm('Kaydedilmemiş bilgiler yenilensin mi?')){setDraft(values());reload();}}}>Eseri yenile</button></div>
  </form>
  {SONG_GROUPS.map(group=><section className="border-t border-slate-200 pt-3 space-y-2" key={group.key}>
   <div className="flex flex-wrap items-center justify-between gap-2"><h5 className="text-sm font-bold">{group.label} ({fileList(group).length})</h5><label className={smallBtn+' cursor-pointer '+(busy?'opacity-40':'')}>+ Dosya ekle<input aria-label={group.label+' ekle'} type="file" className="sr-only" disabled={busy} accept={group.accept} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)upload(group,file);}}/></label></div>
   {!fileList(group).length&&<p className="text-xs text-slate-500">Henüz dosya yok.</p>}
   {fileList(group).map((r,i)=><div key={(r.id||r.path||'record')+'-'+i} className="rounded-xl bg-slate-50 border p-2 space-y-2">
    <p className="text-xs font-semibold break-words">{group.key==='sheets'?(i+1)+'. ':''}{r.name||r.title||'Dosya'}</p>
    <SongMediaPreview record={r} group={group}/>
    <div className="flex flex-wrap gap-2">
     {group.key==='sheets'&&<><button className={smallBtn} disabled={busy||i===0} onClick={()=>reorder(group,i,-1)} aria-label={(i+1)+'. notayı yukarı taşı'}><ArrowUp className="w-4 h-4"/></button><button className={smallBtn} disabled={busy||i===fileList(group).length-1} onClick={()=>reorder(group,i,1)} aria-label={(i+1)+'. notayı aşağı taşı'}><ArrowDown className="w-4 h-4"/></button></>}
     {r.mediaType==='external'&&<button className={smallBtn} disabled={busy} onClick={()=>{const url=window.prompt('YouTube veya Instagram bağlantısı',r.externalUrl||'');if(url!==null)addOrEditVideo(i,url);}}>Bağlantıyı düzenle</button>}
     <button className={smallBtn+' text-red-700'} disabled={busy} onClick={()=>remove(group,i)}><Trash2 className="w-3.5 h-3.5"/>Sil</button>
    </div>
   </div>)}
   {group.key==='instrument_records'&&<div className="flex flex-col sm:flex-row gap-2"><input className={inputClass} aria-label="Video bağlantısı" placeholder="YouTube veya Instagram bağlantısı" value={video} disabled={busy} onChange={e=>setVideo(e.target.value)}/><button className={smallBtn+' shrink-0'} disabled={busy||!video.trim()} onClick={()=>addOrEditVideo(-1,video)}>Bağlantı ekle</button></div>}
  </section>)}
  <section className="border-t pt-3 space-y-3">
   <div className="flex flex-wrap gap-2"><button className={smallBtn} disabled={busy} onClick={()=>{if(window.confirm(s.archived_at?'Eser arşivden çıkarılsın mı?':'Eser arşivlensin mi?'))run(async()=>{await commit(s.archived_at?'restore':'archive');notify(s.archived_at?'Eser aktif repertuvara alındı.':'Eser arşivlendi.');});}}><Archive className="w-4 h-4"/>{s.archived_at?'Arşivden getir':'Arşivle'}</button><button className={smallBtn+' text-red-700'} disabled={busy} onClick={del}><Trash2 className="w-4 h-4"/>Eseri sil</button></div>
   <label className="block text-xs font-bold text-slate-600">Başka koroya kopyala<select aria-label="Başka koroya kopyala" className={inputClass+' mt-1'} disabled={busy} value={copyTarget} onChange={e=>setCopyTarget(e.target.value)}><option value="">Hedef koro seç</option>{catalog.filter(c=>c.id!==s.choir_id).map(c=><option key={c.id} value={c.id}>{c.name}{c.suspended?' (Askıda)':''}</option>)}</select></label>
   <button className={redBtn} disabled={busy||!copyTarget} onClick={copy}><Copy className="w-4 h-4"/>Koroya kopyala</button>
   {dirty&&<p className="text-xs text-amber-700">Kaydedilmemiş eser bilgileri var. Kopyalama son kaydedilen bilgileri kullanır.</p>}
  </section>
  {busy&&<p role="status" className="text-xs font-semibold text-red-700">İşlem sürüyor, lütfen bekleyin…</p>}
 </article>;
}
