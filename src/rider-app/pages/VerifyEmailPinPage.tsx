import React, { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { getDataMode } from '../data/store';
import { alertError, btnGhost, btnSun, field, label, panel } from '../ui';

type LocationState = { email?: string } | null;

export default function VerifyEmailPinPage() {
  const { user, loading, verifyEmailPin, resendEmailPin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const emailFromQuery = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('email') || '';
  }, [location.search]);
  const email = (state?.email || emailFromQuery || '').trim().toLowerCase();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const mode = getDataMode();

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/app/admin' : '/app/rider/verification'} replace />;
  }

  if (!email) {
    return <Navigate to="/app/signup" replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!/^\d{6}$/.test(pin.replace(/\s/g, ''))) {
      setError('Enter the 6-digit PIN from your email.');
      return;
    }
    setBusy(true);
    try {
      await verifyEmailPin(email, pin);
      navigate('/app/rider/verification');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PIN verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const onResend = async () => {
    setError('');
    setInfo('');
    setResending(true);
    try {
      await resendEmailPin(email);
      setInfo(mode === 'demo' ? 'Demo mode: enter any 6-digit PIN.' : 'A new PIN was sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend PIN.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="veygo-app veygo-auth flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="veygo-rise mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-veygo-ocean">
            KGS Veygo
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-veygo-ink sm:text-4xl">
            Enter email PIN
          </h1>
          <p className="mt-2 text-sm text-veygo-ink/70">
            We sent a 6-digit code to <span className="font-semibold text-veygo-ink">{email}</span>
          </p>
        </div>

        <form onSubmit={onSubmit} className={`veygo-rise-delay-1 space-y-4 ${panel}`}>
          <label className="block">
            <span className={label}>PIN</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
              placeholder="123456"
              className={`${field} tracking-[0.3em]`}
              required
            />
          </label>
          {error ? <p className={alertError}>{error}</p> : null}
          {info ? <p className="text-sm font-medium text-veygo-leaf">{info}</p> : null}
          {mode === 'demo' ? (
            <p className="text-xs text-veygo-ink/60">Local demo: use any 6-digit PIN (no real email).</p>
          ) : null}
          <button type="submit" disabled={busy} className={`w-full ${btnSun}`}>
            {busy ? 'Verifying…' : 'Verify PIN'}
          </button>
          <button
            type="button"
            disabled={resending}
            onClick={onResend}
            className={`w-full ${btnGhost}`}
          >
            {resending ? 'Sending…' : 'Resend PIN'}
          </button>
        </form>

        <p className="veygo-rise-delay-2 mt-5 text-center text-sm text-veygo-ink/70">
          <Link to="/app/signup" className="font-semibold text-veygo-ocean hover:underline">
            ← Back to signup
          </Link>
        </p>
      </div>
    </div>
  );
}
