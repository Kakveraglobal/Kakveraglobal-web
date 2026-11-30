import React, { useState } from 'react';
import {
  clearSupabaseConfig,
  getSupabaseConfig,
  isSupabaseConfigured,
  saveSupabaseConfig,
} from '../lib/supabase';

export default function SupabaseConnectForm() {
  const existing = getSupabaseConfig();
  const [url, setUrl] = useState(existing?.url ?? 'https://fmwptslgpugkycjlmvbu.supabase.co');
  const [anonKey, setAnonKey] = useState(existing?.anonKey ?? '');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    try {
      const saved = saveSupabaseConfig({ url, anonKey });
      setUrl(saved.url);
      setOk('Saved. Reloading…');
      window.setTimeout(() => window.location.reload(), 400);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save config.');
    }
  };

  const onClear = () => {
    clearSupabaseConfig();
    setOk('Cleared. Reloading…');
    window.setTimeout(() => window.location.reload(), 400);
  };

  return (
    <form
      onSubmit={onSave}
      className="mt-6 space-y-3 rounded-lg border border-dashed border-blue-200 bg-white p-3 text-left text-xs text-gray-700"
    >
      <p className="font-semibold text-gray-900">Connect Supabase (easier than .env)</p>
      <p className="text-gray-600">
        Paste from Supabase → Project Settings → API. Dashboard links are OK — we’ll convert them.
      </p>
      <label className="block">
        <span className="mb-1 block font-medium">Project URL</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://xxxx.supabase.co"
          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm outline-none focus:border-blue-600"
        />
      </label>
      <label className="block">
        <span className="mb-1 block font-medium">anon public key</span>
        <textarea
          value={anonKey}
          onChange={(e) => setAnonKey(e.target.value)}
          rows={3}
          placeholder="eyJhbGciOi..."
          className="w-full rounded-md border border-gray-300 px-2 py-1.5 font-mono text-[11px] outline-none focus:border-blue-600"
        />
      </label>
      {error ? <p className="text-red-600">{error}</p> : null}
      {ok ? <p className="text-green-700">{ok}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
        >
          {isSupabaseConfigured() ? 'Update connection' : 'Save & connect'}
        </button>
        {isSupabaseConfigured() ? (
          <button
            type="button"
            onClick={onClear}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Disconnect
          </button>
        ) : null}
      </div>
    </form>
  );
}
