import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import RiderSetupTip from '../../components/RiderSetupTip';
import { useToast } from '../../components/ToastProvider';
import {
  alertError,
  alertOk,
  btnPrimary,
  field,
  label,
  pageSub,
  pageTitle,
  panel,
} from '../../ui';

export default function RiderPayoutPage() {
  const { user, saveBankDetails } = useAuth();
  const toast = useToast();
  const [bankName, setBankName] = useState(user?.bankDetails?.bankName ?? '');
  const [accountName, setAccountName] = useState(user?.bankDetails?.accountName ?? '');
  const [accountNumber, setAccountNumber] = useState(user?.bankDetails?.accountNumber ?? '');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    if (!bankName.trim() || !accountName.trim()) {
      setError('Bank name and account name are required.');
      return;
    }
    if (!/^\d{10}$/.test(accountNumber.replace(/\D/g, ''))) {
      setError('Enter a 10-digit NUBAN account number.');
      return;
    }
    if (!navigator.onLine) {
      toast.error('You’re offline. Reconnect to save payout details.');
      return;
    }
    setBusy(true);
    try {
      await saveBankDetails({ bankName, accountName, accountNumber });
      setOk('Payout account saved. Admin can use this to pay you.');
      toast.success('Payout account saved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className={pageTitle}>Payout account</h1>
        <p className={pageSub}>
          Save your Nigerian bank details so ops can pay you. Auto-payout comes later.
        </p>
      </div>

      <RiderSetupTip user={user} />

      <form onSubmit={onSubmit} className={`space-y-4 ${panel}`}>
        <label className="block">
          <span className={label}>Bank name</span>
          <input
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="e.g. GTBank"
            className={field}
            required
          />
        </label>
        <label className="block">
          <span className={label}>Account name</span>
          <input
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            className={field}
            required
          />
        </label>
        <label className="block">
          <span className={label}>Account number</span>
          <input
            inputMode="numeric"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            className={field}
            required
          />
        </label>
        {error ? <p className={alertError}>{error}</p> : null}
        {ok ? <p className={alertOk}>{ok}</p> : null}
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? 'Saving…' : 'Save account'}
        </button>
      </form>
    </div>
  );
}
