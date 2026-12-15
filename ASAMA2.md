# REduvar ŞEF — Aşama 2 test sürümü
Mevcut Supabase projesi ve React arayüzü korunmuştur. Bu paket yayınlanmış değildir.

- Profil tablosundan rol ve yönetici yetkisi okunur. Yönetim paneli aynı oturumdan açılır.
- Korolar, üyelikler, eserler ve duyurular Supabase üzerinden okunur/yazılır. 30 saniyede bir yenilenir.
- Nota ve ses/saz dosyaları özel bucket'lara yüklenir; veritabanında dosya yolu, ekranda bir saatlik imzalı URL kullanılır.
- Duyuru okundu ve rol değiştirme işlemleri daha önce oluşturulan RPC fonksiyonlarını kullanır.
- Eski yerel örnek veriler taşınmaz. Push bildirimi henüz entegre değildir. Genel repertuvar yönetim paneli korunmuştur; korist için ayrı genel repertuvar ekranı henüz yoktur.

## Test
Node.js 20+ ile `npm ci`, `npm run build`, `npm run dev` çalıştırın. Mevcut Supabase bağlantı ayarları korunmuştur; gerekirse VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY kullanın. Service role anahtarı kullanmayın.
Önce test ortamında yönetici/şef girişi, koro oluşturma, ikinci korist hesabı ile talep, onay, doğrudan üye ekleme, nota/ses/saz yükleme, başka koroya erişim reddi, duyuru okundu ve üye çıkarma işlemlerini deneyin. Supabase RLS ve bucket politikaları canlı hesaplarla doğrulanmalıdır. Üye çıkarıldıktan sonra önceden verilmiş imzalı URL süresi dolana kadar çalışabilir. Koro silme işleminin ilişkili dosya temizliği ayrıca ele alınmalıdır.

Bu ortamda npm bağımlılıkları indirilemediğinden üretim derlemesi ve canlı uçtan uca test tamamlanmadı. JSX sözdizimi TypeScript ayrıştırıcısı ile kontrol edildi. GitHub main dalına doğrudan yüklemeden önce test edin; mevcut workflow main push ile yayın yapar.
