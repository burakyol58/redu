import { supabase, isSupabaseConfigured } from '../lib/supabase';

const BUCKET_NAME = 'sheet-music';

export async function fetchRepertoire() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('repertoire')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function uploadSheetImage(file) {
  if (!isSupabaseConfigured || !file) return null;

  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png';
  const cleanName = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);
  const filePath = `${Date.now()}-${cleanName}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  return data?.publicUrl || null;
}

export async function createRepertoireItem(payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase yapılandırması eksik.');

  const { data, error } = await supabase
    .from('repertoire')
    .insert([{
      ...payload,
      updated_at: new Date().toISOString(),
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRepertoireItem(id, payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase yapılandırması eksik.');

  const { data, error } = await supabase
    .from('repertoire')
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteRepertoireItem(id) {
  if (!isSupabaseConfigured) throw new Error('Supabase yapılandırması eksik.');

  const { error } = await supabase
    .from('repertoire')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function importRepertoireItems(items = []) {
  if (!isSupabaseConfigured) throw new Error('Supabase yapılandırması eksik.');
  if (!Array.isArray(items) || items.length === 0) return [];

  const sanitized = items.map((item, idx) => ({
    title: item.title || 'İsimsiz Eser',
    region: item.region || '',
    makam_or_ton: item.makam_or_ton || '',
    time_signature: item.time_signature || '',
    measures: item.measures ? Number(item.measures) : null,
    conductor_notes: item.conductor_notes || '',
    sheet_music_url: item.sheet_music_url || '',
    sort_order: typeof item.sort_order === 'number' ? item.sort_order : idx,
  }));

  const { data, error } = await supabase
    .from('repertoire')
    .insert(sanitized)
    .select();

  if (error) throw error;
  return data || [];
}