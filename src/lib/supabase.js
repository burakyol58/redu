import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://yqwgmgqpjzdzshiiceuz.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_xJ1UlRgVJFOJOSEoWluhRA_DQyhjTqY';

// Yalnızca Supabase oturum verisi saklanır; parola saklanmaz.
// Eski sürümden kalan geçerli kalıcı oturumlar korunur.
const storageKey = `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token`;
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
