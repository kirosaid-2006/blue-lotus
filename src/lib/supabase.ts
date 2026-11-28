import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Supabase Project Credentials (Publishable anon credentials for browser and cloud)
const DEFAULT_SUPABASE_URL = 'https://fwvgqvnclgeqpcdttynd.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_2hZmpSz0nSeirsJDfJgMMQ_PQrFnAUu';

// Retrieve credentials from environment variables or fallback to project configuration
export const getSupabaseCredentials = () => {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
  let anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_KEY;

  if (typeof window !== 'undefined') {
    const localUrl = localStorage.getItem('blue_lotus_supabase_url');
    const localKey = localStorage.getItem('blue_lotus_supabase_key');
    if (localUrl && localKey) {
      url = localUrl;
      anonKey = localKey;
    }
  }

  return { url: url.trim(), anonKey: anonKey.trim() };
};

export const isSupabaseConfigured = (): boolean => {
  const { url, anonKey } = getSupabaseCredentials();
  return Boolean(url && anonKey && url.startsWith('http'));
};

let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  const { url, anonKey } = getSupabaseCredentials();
  if (!url || !anonKey || !url.startsWith('http')) {
    return null;
  }

  if (!supabaseInstance) {
    supabaseInstance = createClient(url, anonKey, {
      auth: {
        persistSession: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
  }
  return supabaseInstance;
};

// Reset instance if user updates credentials
export const resetSupabaseClient = () => {
  supabaseInstance = null;
  return getSupabaseClient();
};
