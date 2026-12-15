import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yqwgmgqpjzdzshiiceuz.supabase.co';

const supabaseAnonKey = 'sb_publishable_xJ1UlRgVJFOJOSEoWluhRA_DQyhjTqY';

export const isSupabaseConfigured = true;

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
