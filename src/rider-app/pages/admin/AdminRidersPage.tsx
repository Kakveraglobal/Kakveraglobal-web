import React, { useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { VerificationBadge } from '../../components/StatusBadge';
import * as store from '../../data/store';
import { formatNgPhoneDisplay } from '../../lib/phone';
import type { AppUser } from '../../types';
import {
  alertError,
  btnDanger,
  btnLeaf,
  emptyState,
  field,
  pageSub,
  pageTitle,
  panel,
} from '../../ui';

export default function AdminRidersPage() {
  const { setVerificationStatus } = useAuth();
  const [riders, setRiders] = useState<AppUser[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});

  const load = async () => {
    const list = await store.listRiders();
    setRiders(list);
  };

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load riders.'));
  }, []);

  const act = async (riderId: string, status: 'approved' | 'rejected') => {
    setBusyId(riderId);
    setError('');
    try {
      await setVerificationStatus(riderId, status, status === 'rejected' ? rejectNotes[riderId] : undefined);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className={pageTitle}>Riders</h1>
        <p className={pageSub}>Review ID/selfie submissions and approve riders.</p>
      </div>

      {error ? <p className={alertError}>{error}</p> : null}

      {riders.length === 0 ? (
        <div className={emptyState}>No riders yet.</div>
      ) : (
        <ul className="space-y-4">
          {riders.map((rider) => {
            const status = rider.verificationStatus ?? 'unsubmitted';
            return (
              <li key={rider.id} className={panel}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-bold text-veygo-ink">
                      {rider.fullName}
                    </div>
                    <div className="text-sm text-veygo-ink/65">
                      {formatNgPhoneDisplay(rider.phone)}
                    </div>
                  </div>
                  <VerificationBadge status={status} />
                </div>

                {rider.bankDetails ? (
                  <p className="mt-2 text-sm text-veygo-ink/80">
                    Bank: {rider.bankDetails.bankName} · {rider.bankDetails.accountNumber} ·{' '}
                    {rider.bankDetails.accountName}
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-veygo-ink/50">No payout account saved yet.</p>
                )}

                {(rider.idDocDataUrl || rider.selfieDataUrl) && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {rider.idDocDataUrl ? (
                      <div>
                        <div className="mb-1 text-xs font-medium text-veygo-ink/50">ID</div>
                        <img
                          src={rider.idDocDataUrl}
                          alt="Rider ID"
                          className="max-h-40 w-full rounded-xl border border-veygo-line object-contain"
                        />
                      </div>
                    ) : null}
                    {rider.selfieDataUrl ? (
                      <div>
                        <div className="mb-1 text-xs font-medium text-veygo-ink/50">Selfie</div>
                        <img
                          src={rider.selfieDataUrl}
                          alt="Rider selfie"
                          className="max-h-40 w-full rounded-xl border border-veygo-line object-contain"
                        />
                      </div>
                    ) : null}
                  </div>
                )}

                {status === 'pending' || status === 'rejected' || status === 'unsubmitted' ? (
                  <div className="mt-4 space-y-2 border-t border-veygo-line/70 pt-3">
                    <input
                      value={rejectNotes[rider.id] ?? ''}
                      onChange={(e) =>
                        setRejectNotes((prev) => ({ ...prev, [rider.id]: e.target.value }))
                      }
                      placeholder="Reject reason (optional)"
                      className={field}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === rider.id || status === 'unsubmitted'}
                        onClick={() => act(rider.id, 'approved')}
                        className={btnLeaf}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === rider.id || status === 'unsubmitted'}
                        onClick={() => act(rider.id, 'rejected')}
                        className={btnDanger}
                      >
                        Reject
                      </button>
                    </div>
                    {status === 'unsubmitted' ? (
                      <p className="text-xs text-veygo-ink/50">
                        Waiting for rider to upload documents.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
