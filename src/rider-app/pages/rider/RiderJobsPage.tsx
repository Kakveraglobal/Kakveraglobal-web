import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import EmptyState from '../../components/EmptyState';
import RefreshButton from '../../components/RefreshButton';
import RiderSetupTip from '../../components/RiderSetupTip';
import { OrderStatusBadge, VerificationBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/ToastProvider';
import * as store from '../../data/store';
import type { DeliveryOrder } from '../../types';
import {
  alertError,
  alertWarn,
  btnPrimary,
  jobLink,
  pageSub,
  pageTitle,
  panel,
  sectionLabel,
} from '../../ui';

export default function RiderJobsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [myJobs, setMyJobs] = useState<DeliveryOrder[]>([]);
  const [openJobs, setOpenJobs] = useState<DeliveryOrder[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setError('');
    const mine = await store.listOrdersForRider(user.id);
    setMyJobs(mine);

    if (user.verificationStatus !== 'approved') {
      setOpenJobs([]);
      return;
    }

    try {
      setOpenJobs(await store.listOpenOrders());
    } catch (err) {
      setOpenJobs([]);
      setError(err instanceof Error ? err.message : 'Failed to load open jobs.');
    }
  }, [user]);

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load jobs.'));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
      toast.success('Jobs updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not refresh.');
    } finally {
      setRefreshing(false);
    }
  };

  const status = user?.verificationStatus ?? 'unsubmitted';

  const onClaim = async (orderId: string) => {
    if (!user) return;
    if (!navigator.onLine) {
      toast.error('You’re offline. Reconnect to claim a job.');
      return;
    }
    setBusyId(orderId);
    setError('');
    try {
      await store.claimOrder(orderId, user.id);
      await load();
      toast.success('Job claimed — waiting for admin confirmation');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not claim job.';
      setError(message);
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="rounded-2xl border border-veygo-sun/40 bg-gradient-to-br from-veygo-sun/25 via-white/70 to-veygo-ocean/10 px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-veygo-ocean">
              KGS Veygo
            </p>
            <h1 className={`${pageTitle} mt-1`}>Jobs</h1>
            <p className={pageSub}>
              Claim open jobs when you’re free, then wait for admin confirmation before pickup.
            </p>
          </div>
          <RefreshButton onRefresh={onRefresh} busy={refreshing} />
        </div>
      </div>

      <RiderSetupTip user={user} />

      {status !== 'approved' ? (
        <div className={alertWarn}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Verification:</span>
            <VerificationBadge status={status} />
          </div>
          <p className="mt-2">
            {status === 'pending'
              ? 'Your documents are waiting for admin approval. You can view jobs after approval.'
              : status === 'rejected'
                ? `Rejected${user?.verificationNote ? `: ${user.verificationNote}` : ''}. Please resubmit.`
                : 'Submit your ID and selfie to get approved before taking jobs.'}
          </p>
          <Link
            to="/app/rider/verification"
            className="mt-3 inline-block font-semibold text-veygo-ocean underline decoration-veygo-sun underline-offset-2"
          >
            Go to verification
          </Link>
        </div>
      ) : null}

      {error ? <p className={alertError}>{error}</p> : null}

      {status === 'approved' ? (
        <section className="space-y-3">
          <h2 className={sectionLabel}>Open jobs</h2>
          {openJobs.length === 0 ? (
            <EmptyState
              title="No open jobs right now"
              message="Check back soon, or tap Refresh after ops posts a new delivery. Open jobs only appear when admin chooses “Leave open for riders to claim”."
              actionLabel="Refresh jobs"
              onAction={() => void onRefresh()}
            />
          ) : (
            <ul className="space-y-3">
              {openJobs.map((order, i) => (
                <li
                  key={order.id}
                  className={panel}
                  style={{ animationDelay: `${Math.min(i, 5) * 0.05}s` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-lg font-bold text-veygo-ink">
                        {order.reference}
                      </div>
                      <div className="mt-1 text-sm text-veygo-ink/65">{order.itemDescription}</div>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 grid gap-1.5 text-sm text-veygo-ink/85">
                    <div>
                      <span className="font-semibold text-veygo-coral">Pickup</span> ·{' '}
                      {order.pickupAddress}
                    </div>
                    <div>
                      <span className="font-semibold text-veygo-ocean">Drop-off</span> ·{' '}
                      {order.dropoffAddress}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => onClaim(order.id)}
                    className={`mt-4 ${btnPrimary}`}
                  >
                    {busyId === order.id ? 'Claiming…' : 'Accept job'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className={sectionLabel}>My jobs</h2>
        {myJobs.length === 0 ? (
          <EmptyState
            title="No jobs yet"
            message={
              status === 'approved'
                ? 'When you claim an open job or admin assigns you one, it will show here.'
                : 'Finish verification first so you can claim open jobs.'
            }
            actionLabel={status === 'approved' ? undefined : 'Go to verification'}
            actionTo={status === 'approved' ? undefined : '/app/rider/verification'}
          />
        ) : (
          <ul className="space-y-3">
            {myJobs.map((order) => (
              <li key={order.id}>
                <Link to={`/app/rider/jobs/${order.id}`} className={jobLink}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-lg font-bold text-veygo-ink">
                        {order.reference}
                      </div>
                      <div className="mt-1 text-sm text-veygo-ink/65">{order.itemDescription}</div>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 grid gap-1.5 text-sm text-veygo-ink/85">
                    <div>
                      <span className="font-semibold text-veygo-coral">Pickup</span> ·{' '}
                      {order.pickupAddress}
                    </div>
                    <div>
                      <span className="font-semibold text-veygo-ocean">Drop-off</span> ·{' '}
                      {order.dropoffAddress}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
