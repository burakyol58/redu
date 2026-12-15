import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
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

export default function AdminPanel({ onClose, onDataChange }) {
  const [isAdmin,setIsAdmin]=useState(null);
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
    <><section className="max-w-5xl mx-auto p-4 bg-white"><h2 className="font-bold">Kullanıcı yönetimi</h2>{users.map(u=><div key={u.id} className="flex justify-between p-2 border-b"><span>{u.full_name} {u.is_admin?'(Yönetici)':''}</span><select disabled={u.is_admin} value={u.role} onChange={e=>changeRole(u.id,e.target.value)}><option value="chorister">Korist</option><option value="conductor">Şef</option></select></div>)}</section><div className="min-h-screen bg-slate-50 pb-12 text-slate-900">
      {/* Üst Bar */}
      <header className="sticky top-0 z-20 border-b border-red-900/10 bg-red-700 text-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-extrabold text-red-700">
              YÖNETİM
            </span>
            <h1 className="text-base font-bold tracking-tight">REduvar ŞEF Stüdyo</h1>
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

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-5">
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
      </main>
    </div>
</>
  );
}