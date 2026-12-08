import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useConfirm } from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import RefreshButton from '../../components/RefreshButton';
import { VerificationBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/ToastProvider';
import * as store from '../../data/store';
import { formatNgPhoneDisplay } from '../../lib/phone';
import type { AppUser } from '../../types';
import {
  alertError,
  btnDanger,
  btnLeaf,
  field,
  pageSub,
  pageTitle,
  panel,
} from '../../ui';

export default function AdminRidersPage() {
  const { setVerificationStatus } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [riders, setRiders] = useState<AppUser[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const list = await store.listRiders();
    setRiders(list);
  }, []);

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load riders.'));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      await load();
      toast.success('Riders updated');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not refresh.';
      setError(message);
      toast.error(message);
    } finally {
      setRefreshing(false);
    }
  };

  const act = async (riderId: string, status: 'approved' | 'rejected') => {
    if (status === 'rejected') {
      const ok = await confirm({
        title: 'Reject this rider?',
        message: 'They can resubmit ID and selfie afterward.',
        confirmLabel: 'Reject',
        danger: true,
      });
      if (!ok) return;
    }

    setBusyId(riderId);
    setError('');
    try {
      await setVerificationStatus(riderId, status, status === 'rejected' ? rejectNotes[riderId] : undefined);
      await load();
      toast.success(status === 'approved' ? 'Rider approved' : 'Rider rejected');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Update failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={pageTitle}>Riders</h1>
          <p className={pageSub}>Review ID/selfie submissions and approve riders.</p>
        </div>
        <RefreshButton onRefresh={onRefresh} busy={refreshing} />
      </div>

      {error ? <p className={alertError}>{error}</p> : null}

      {riders.length === 0 ? (
        <EmptyState
          title="No riders yet"
          message="When riders sign up in Veygo, they’ll appear here for verification review."
          actionLabel="Refresh list"
          onAction={() => void onRefresh()}
        />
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
