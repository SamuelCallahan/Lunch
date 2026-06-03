declare const process: {
  env?: Record<string, string | undefined>;
};

export const env = {
  supabaseUrl: process.env?.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env?.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
