import { createClient } from '@supabase/supabase-js';

// RE.duvar'ın mevcut projesi. Boş, tırnaklı veya hatalı GitHub
// ortam değişkenlerinin uygulamanın başlangıcını durdurmasını önler.
const projectUrl = 'https://yqwgmgqpjzdzshiiceuz.supabase.co';
const projectRef = 'yqwgmgqpjzdzshiiceuz';
const projectPublishableKey = 'sb_publishable_xJ1UlRgVJFOJOSEoWluhRA_DQyhjTqY';

const clean = value => typeof value === 'string'
  ? value.trim().replace(/^([\"'])([\s\S]*)\1$/, '$2').trim()
  : '';

const resolveProjectUrl = value => {
  const candidate = clean(value);
  if (!candidate) return projectUrl;
  try {
    const parsed = new URL(candidate);
    // Oturum bilgileri yalnızca bu uygulamanın bilinen projesine gönderilsin.
    if (parsed.origin === projectUrl && !parsed.username && !parsed.password &&
        (parsed.pathname === '/' || parsed.pathname === '') && !parsed.search && !parsed.hash) {
      return projectUrl;
    }
  } catch { /* Geçersiz yapılandırmada bilinen proje adresini kullan. */ }
  return projectUrl;
};

const supabaseUrl = resolveProjectUrl(import.meta.env.VITE_SUPABASE_URL);
const configuredKey = clean(import.meta.env.VITE_SUPABASE_ANON_KEY);
const isPublicKey = key => {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  // Eski tip anon JWT kabul edilir, service_role ve secret anahtarlar kullanılmaz.
  try {
    const parts = key.split('.');
    if (parts.length !== 3) return false;
    const claims = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return claims.role === 'anon' && claims.ref === projectRef;
  } catch { return false; }
};
const supabaseAnonKey = isPublicKey(configuredKey) ? configuredKey : projectPublishableKey;

// Yalnızca Supabase oturum verisi saklanır; parola saklanmaz.
// Eski sürümden kalan geçerli kalıcı oturumlar korunur.
const storageKey = `sb-${projectRef}-auth-token`;
const preferenceKey = `${storageKey}-remember`;
const tabPreferenceKey = `${storageKey}-tab-only`;
const memory = { localStorage: new Map(), sessionStorage: new Map() };
const read = (kind, key) => {
  try { return window[kind].getItem(key) ?? memory[kind].get(key) ?? null; }
  catch { return memory[kind].get(key) ?? null; }
};
const write = (kind, key, value) => {
  try { window[kind].setItem(key, value); memory[kind].delete(key); }
  catch { memory[kind].set(key, value); }
};
const remove = (kind, key) => {
  memory[kind].delete(key);
  try { window[kind].removeItem(key); } catch {}
};

let rememberSession = read('sessionStorage', tabPreferenceKey) !== '1' &&
  (read('localStorage', preferenceKey) === '1' || !!read('localStorage', storageKey));

export function getRememberSession() { return rememberSession; }

// Girişten önce seçilir. Aynı Supabase istemcisi kullanılmaya devam eder.
export function setRememberSession(value) {
  rememberSession = Boolean(value);
  write('localStorage', preferenceKey, rememberSession ? '1' : '0');
  if (rememberSession) {
    remove('sessionStorage', tabPreferenceKey);
    remove('sessionStorage', storageKey);
  } else {
    write('sessionStorage', tabPreferenceKey, '1');
    remove('localStorage', storageKey);
  }
}

const sessionStore = () => rememberSession ? 'localStorage' : 'sessionStorage';
const authStorage = {
  getItem: key => read(sessionStore(), key),
  setItem: (key, value) => write(sessionStore(), key, value),
  removeItem: key => remove(sessionStore(), key)
};

export const isSupabaseConfigured = true;
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, storageKey, storage: authStorage }
});
