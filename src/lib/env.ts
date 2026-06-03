declare const process: {
  env?: Record<string, string | undefined>;
};

export const env = {
  supabaseUrl: process.env?.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabasePublishableKey:
    process.env?.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env?.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabasePublishableKey);
