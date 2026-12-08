import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import RiderSetupTip from '../../components/RiderSetupTip';
import { VerificationBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/ToastProvider';
import { readFileAsDataUrl } from '../../lib/files';
import {
  alertError,
  alertOk,
  btnPrimary,
  label,
  pageSub,
  pageTitle,
  panel,
} from '../../ui';

export default function RiderVerificationPage() {
  const { user, submitVerification } = useAuth();
  const toast = useToast();
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const status = user?.verificationStatus ?? 'unsubmitted';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    if (!idFile || !selfieFile) {
      setError('Upload both ID and selfie photos.');
      return;
    }
    if (!navigator.onLine) {
      toast.error('You’re offline. Reconnect to submit verification.');
      return;
    }
    setBusy(true);
    try {
      const id = await readFileAsDataUrl(idFile);
      const selfie = await readFileAsDataUrl(selfieFile);
      await submitVerification({
        idDocName: id.name,
        idDocDataUrl: id.dataUrl,
        selfieName: selfie.name,
        selfieDataUrl: selfie.dataUrl,
      });
      setOk('Submitted. Admin will review and approve.');
      toast.success('Verification submitted for review');
      setIdFile(null);
      setSelfieFile(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Submit failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className={pageTitle}>Verification</h1>
        <p className={pageSub}>
          Upload a clear photo of your ID and a selfie for admin approval.
        </p>
      </div>

      <RiderSetupTip user={user} />

      <div className={panel}>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-veygo-ink/70">Status:</span>
          <VerificationBadge status={status} />
        </div>
        {user?.verificationNote ? (
          <p className="mt-2 text-sm text-red-700">Note: {user.verificationNote}</p>
        ) : null}

        {status === 'approved' ? (
          <p className={`mt-4 ${alertOk}`}>You’re approved and can receive delivery jobs.</p>
        ) : (
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <label className="block">
              <span className={label}>Government ID photo</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-veygo-ink/80 file:mr-3 file:rounded-lg file:border-0 file:bg-veygo-mist file:px-3 file:py-2 file:text-sm file:font-semibold file:text-veygo-ocean"
              />
            </label>
            <label className="block">
              <span className={label}>Selfie</span>
              <input
                type="file"
                accept="image/*"
                capture="user"
                onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-veygo-ink/80 file:mr-3 file:rounded-lg file:border-0 file:bg-veygo-mist file:px-3 file:py-2 file:text-sm file:font-semibold file:text-veygo-ocean"
              />
            </label>
            {error ? <p className={alertError}>{error}</p> : null}
            {ok ? <p className={alertOk}>{ok}</p> : null}
            <button
              type="submit"
              disabled={busy || status === 'pending'}
              className={btnPrimary}
            >
              {status === 'pending' ? 'Waiting for review…' : busy ? 'Submitting…' : 'Submit for approval'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
