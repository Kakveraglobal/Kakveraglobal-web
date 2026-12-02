import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { OrderStatusBadge, VerificationBadge } from '../../components/StatusBadge';
import * as store from '../../data/store';
import type { DeliveryOrder } from '../../types';

export default function RiderJobsPage() {
  const { user } = useAuth();
  const [myJobs, setMyJobs] = useState<DeliveryOrder[]>([]);
  const [openJobs, setOpenJobs] = useState<DeliveryOrder[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    const [mine, open] = await Promise.all([
      store.listOrdersForRider(user.id),
      user.verificationStatus === 'approved' ? store.listOpenOrders() : Promise.resolve([]),
    ]);
    setMyJobs(mine);
    setOpenJobs(open);
  }, [user]);

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load jobs.'));
  }, [load]);

  const status = user?.verificationStatus ?? 'unsubmitted';

  const onClaim = async (orderId: string) => {
    if (!user) return;
    setBusyId(orderId);
    setError('');
    try {
      await store.claimOrder(orderId, user.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not claim job.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Jobs</h1>
        <p className="text-sm text-gray-600">
          Claim open jobs when available, then wait for admin confirmation before pickup.
        </p>
      </div>

      {status !== 'approved' ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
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
          <Link to="/app/rider/verification" className="mt-2 inline-block font-semibold text-blue-800 underline">
            Go to verification
          </Link>
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {status === 'approved' ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Open jobs</h2>
          {openJobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-5 text-sm text-gray-600">
              No open jobs right now. Check back soon.
            </div>
          ) : (
            <ul className="space-y-3">
              {openJobs.map((order) => (
                <li
                  key={order.id}
                  className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-gray-900">{order.reference}</div>
                      <div className="mt-1 text-sm text-gray-600">{order.itemDescription}</div>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 grid gap-1 text-sm text-gray-700">
                    <div>
                      <span className="font-medium">Pickup:</span> {order.pickupAddress}
                    </div>
                    <div>
                      <span className="font-medium">Drop-off:</span> {order.dropoffAddress}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => onClaim(order.id)}
                    className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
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
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">My jobs</h2>
        {myJobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-5 text-sm text-gray-600">
            No jobs claimed or assigned to you yet.
          </div>
        ) : (
          <ul className="space-y-3">
            {myJobs.map((order) => (
              <li key={order.id}>
                <Link
                  to={`/app/rider/jobs/${order.id}`}
                  className="block rounded-xl border border-blue-100 bg-white p-4 shadow-sm transition hover:border-blue-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-gray-900">{order.reference}</div>
                      <div className="mt-1 text-sm text-gray-600">{order.itemDescription}</div>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 grid gap-1 text-sm text-gray-700">
                    <div>
                      <span className="font-medium">Pickup:</span> {order.pickupAddress}
                    </div>
                    <div>
                      <span className="font-medium">Drop-off:</span> {order.dropoffAddress}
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
