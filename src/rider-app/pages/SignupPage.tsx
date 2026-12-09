import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import PasswordField from '../components/PasswordField';
import { isValidEmail } from '../lib/email';
import { isValidNgPhone } from '../lib/phone';
import { alertError, btnSun, field, label, panel } from '../ui';

export default function SignupPage() {
  const { user, loading, signupRider } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/app/admin' : '/app/rider'} replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 3) {
      setError('Enter your full name.');
      return;
    }
    if (!isValidNgPhone(phone)) {
      setError('Enter a valid Nigerian phone number.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address for your PIN.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      const result = await signupRider({ fullName, phone, password, email });
      navigate('/app/verify-email', { state: { email: result.email } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed.');
    } finally {
      setBusy(false);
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
            Join as a rider
          </h1>
          <p className="mt-2 text-sm text-veygo-ink/70">
            Nigeria only · We’ll email you a PIN to confirm, then you submit ID for approval
          </p>
        </div>

        <form onSubmit={onSubmit} className={`veygo-rise-delay-1 space-y-4 ${panel}`}>
          <label className="block">
            <span className={label}>Full name</span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={field}
              required
            />
          </label>
          <label className="block">
            <span className={label}>Phone number</span>
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0801 234 5678"
              className={field}
              required
            />
          </label>
          <label className="block">
            <span className={label}>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={field}
              required
            />
          </label>
          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
          />
          {error ? <p className={alertError}>{error}</p> : null}
          <button type="submit" disabled={busy} className={`w-full ${btnSun}`}>
            {busy ? 'Creating…' : 'Continue to email PIN'}
          </button>
        </form>

        <p className="veygo-rise-delay-2 mt-5 text-center text-sm text-veygo-ink/70">
          Already registered?{' '}
          <Link to="/app/login" className="font-semibold text-veygo-ocean hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
