import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { IDLE_LOGOUT_FLAG } from '../auth/useIdleLogout';
import {
  DEMO_ADMIN_PASSWORD,
  DEMO_ADMIN_PHONE,
  DEMO_RIDER_PASSWORD,
  DEMO_RIDER_PHONE,
} from '../data/seed';
import PasswordField from '../components/PasswordField';
import SupabaseConnectForm from '../components/SupabaseConnectForm';
import { getDataMode } from '../data/store';
import { isValidNgPhone } from '../lib/phone';
import { IS_DEV_BUILD } from '../lib/supabase';
import { alertError, alertWarn, btnPrimary, field, label, panel } from '../ui';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [idleNotice, setIdleNotice] = useState(false);
  const mode = getDataMode();

  useEffect(() => {
    try {
      if (sessionStorage.getItem(IDLE_LOGOUT_FLAG) === '1') {
        sessionStorage.removeItem(IDLE_LOGOUT_FLAG);
        setIdleNotice(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/app/admin' : '/app/rider'} replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidNgPhone(phone)) {
      setError('Enter a valid Nigerian phone number.');
      return;
    }
    setBusy(true);
    try {
      const next = await login(phone, password);
      navigate(next.role === 'admin' ? '/app/admin' : '/app/rider');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="veygo-app veygo-auth flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="veygo-rise mb-8 text-center">
          <img
            src="/logo.png"
            alt="Kakvera"
            className="mx-auto mb-4 h-14 w-14 rounded-xl object-cover object-left ring-2 ring-veygo-sun"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-veygo-ocean">KGS</p>
          <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-veygo-ink sm:text-5xl">
            Veygo
          </h1>
          <p className="mt-2 text-sm font-medium text-veygo-ink/70">
            Rider app · Deliveries across Nigeria
          </p>
          {IS_DEV_BUILD ? (
            <p className="mt-2 text-xs font-medium text-veygo-ocean">
              {mode === 'supabase' ? 'Connected to Supabase' : 'Local demo mode'}
            </p>
          ) : null}
        </div>

        {idleNotice ? (
          <div className={`veygo-rise-delay-1 mb-4 ${alertWarn}`}>
            You were signed out after 10 minutes of inactivity. Sign in again to continue.
          </div>
        ) : null}

        {mode === 'unconfigured' ? (
          <div className={`veygo-rise-delay-1 mb-4 ${alertWarn}`}>
            Veygo is temporarily unavailable. Please try again later or contact Kakvera support.
          </div>
        ) : null}

        <form onSubmit={onSubmit} className={`veygo-rise-delay-1 space-y-4 ${panel}`}>
          <label className="block">
            <span className={label}>Phone number</span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0801 234 5678"
              className={field}
              required
            />
          </label>
          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          {error ? <p className={alertError}>{error}</p> : null}
          <button type="submit" disabled={busy} className={`w-full ${btnPrimary}`}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="veygo-rise-delay-2 mt-5 text-center text-sm text-veygo-ink/70">
          New rider?{' '}
          <Link to="/app/signup" className="font-semibold text-veygo-ocean hover:underline">
            Create account
          </Link>
        </p>

        {mode === 'demo' ? (
          <div className="mt-6 rounded-2xl border border-dashed border-veygo-line bg-white/60 p-3 text-xs text-veygo-ink/70">
            <p className="font-semibold text-veygo-ink">Demo accounts (this browser only)</p>
            <p className="mt-1">
              Admin: {DEMO_ADMIN_PHONE} / {DEMO_ADMIN_PASSWORD}
            </p>
            <p>
              Rider: {DEMO_RIDER_PHONE} / {DEMO_RIDER_PASSWORD}
            </p>
          </div>
        ) : null}

        {IS_DEV_BUILD ? <SupabaseConnectForm /> : null}

        <p className="mt-8 text-center text-sm">
          <Link to="/" className="text-veygo-ink/50 transition hover:text-veygo-ocean">
            ← Back to Kakvera website
          </Link>
        </p>
      </div>
    </div>
  );
}
