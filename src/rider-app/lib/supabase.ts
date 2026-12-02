import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'kakvera-supabase-config-v1';

export type SupabaseConfig = {
  url: string;
  anonKey: string;
};

function readStoredConfig(): SupabaseConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
    if (!parsed.url || !parsed.anonKey) return null;
    return { url: parsed.url, anonKey: parsed.anonKey };
  } catch {
    return null;
  }
}

/** Accept API URL or dashboard URL and normalize to https://<ref>.supabase.co */
export function normalizeSupabaseUrl(input: string): string {
  const trimmed = input.trim().replace(/^["']|["']$/g, '');

  const dashboardMatch = trimmed.match(
    /supabase\.com\/dashboard\/project\/([a-z0-9]+)/i
  );
  if (dashboardMatch?.[1]) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }

  const refOnly = trimmed.match(/^([a-z0-9]{15,})$/i);
  if (refOnly?.[1]) {
    return `https://${refOnly[1]}.supabase.co`;
  }

  return trimmed.replace(/\/+$/, '');
}

export function isValidSupabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname.endsWith('.supabase.co')
    );
  } catch {
    return false;
  }
}

function readEnvConfig(): SupabaseConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !anonKey || url.includes('YOUR_') || anonKey.includes('YOUR_')) {
    return null;
  }
  const normalized = normalizeSupabaseUrl(url);
  if (!isValidSupabaseUrl(normalized)) return null;
  return { url: normalized, anonKey: anonKey.trim() };
}

/** Browser-saved connection and local demo mode exist for development only. */
export const IS_DEV_BUILD = import.meta.env.DEV;

export function getSupabaseConfig(): SupabaseConfig | null {
  const fromEnv = readEnvConfig();
  if (fromEnv) return fromEnv;

  if (!IS_DEV_BUILD) return null;

  const stored = readStoredConfig();
  if (stored) {
    const normalized = normalizeSupabaseUrl(stored.url);
    if (isValidSupabaseUrl(normalized) && stored.anonKey.trim()) {
      return { url: normalized, anonKey: stored.anonKey.trim() };
    }
  }
  return null;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function saveSupabaseConfig(input: { url: string; anonKey: string }): SupabaseConfig {
  const url = normalizeSupabaseUrl(input.url);
  const anonKey = input.anonKey.trim();
  if (!isValidSupabaseUrl(url)) {
    throw new Error(
      'Invalid Supabase URL. Use https://YOUR_REF.supabase.co (or paste the dashboard project link).'
    );
  }
  if (!anonKey || anonKey.length < 20) {
    throw new Error('Paste the anon public key from Supabase → Project Settings → API.');
  }
  const config = { url, anonKey };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  resetSupabaseClient();
  return config;
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
  resetSupabaseClient();
}

let client: SupabaseClient | null = null;

export function resetSupabaseClient(): void {
  client = null;
}

export function getSupabase(): SupabaseClient {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error('Supabase is not configured yet.');
  }
  if (!client) {
    client = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

/** Auth uses email under the hood; riders still sign in with phone. */
export function phoneToAuthEmail(phone: string): string {
  // Must be a normal email domain — Supabase rejects fake TLDs like ".auth"
  return `${phone}@riders.kakveraglobal.com`;
}
