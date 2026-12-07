import React, { useState } from 'react';
import {
  clearSupabaseConfig,
  getSupabaseConfig,
  isSupabaseConfigured,
  saveSupabaseConfig,
} from '../lib/supabase';
import { btnGhost, btnPrimary, field, label } from '../ui';

export default function SupabaseConnectForm() {
  const existing = getSupabaseConfig();
  const [url, setUrl] = useState(existing?.url ?? '');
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
      className="mt-6 space-y-3 rounded-2xl border border-dashed border-veygo-line bg-white/70 p-3 text-left text-xs text-veygo-ink/80"
    >
      <p className="font-semibold text-veygo-ink">Connect Supabase (dev only)</p>
      <p className="text-veygo-ink/60">
        Paste from Supabase → Project Settings → API. Dashboard links are OK — we’ll convert them.
      </p>
      <label className="block">
        <span className={label}>Project URL</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://xxxx.supabase.co"
          className={field}
        />
      </label>
      <label className="block">
        <span className={label}>anon public key</span>
        <textarea
          value={anonKey}
          onChange={(e) => setAnonKey(e.target.value)}
          rows={3}
          placeholder="eyJhbGciOi..."
          className={`${field} font-mono text-[11px]`}
        />
      </label>
      {error ? <p className="text-red-600">{error}</p> : null}
      {ok ? <p className="text-veygo-leaf">{ok}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={btnPrimary}>
          {isSupabaseConfigured() ? 'Update connection' : 'Save & connect'}
        </button>
        {isSupabaseConfigured() ? (
          <button type="button" onClick={onClear} className={btnGhost}>
            Disconnect
          </button>
        ) : null}
      </div>
    </form>
  );
}
