import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useConfirm } from '../../components/ConfirmDialog';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/ToastProvider';
import * as store from '../../data/store';
import { formatNgPhoneDisplay } from '../../lib/phone';
import type { DeliveryOrder } from '../../types';
import {
  alertError,
  alertOk,
  backLink,
  btnLeaf,
  btnPrimary,
  panel,
} from '../../ui';

export default function RiderJobDetailPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!orderId) return;
      try {
        const next = await store.getOrder(orderId);
        if (alive) setOrder(next);
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : 'Failed to load order.');
      }
    })();
    return () => {
      alive = false;
    };
  }, [orderId]);

  const updateStatus = async (status: 'picked_up' | 'delivered') => {
    if (!order || !user) return;

    if (status === 'delivered') {
      const ok = await confirm({
        title: 'Mark as delivered?',
        message: 'Only confirm if the parcel has been handed to the customer.',
        confirmLabel: 'Yes, delivered',
      });
      if (!ok) return;
    }

    if (!navigator.onLine) {
      toast.error('You’re offline. Reconnect to update this job.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const next = await store.updateOrderStatus(order.id, status, user.id);
      setOrder(next);
      toast.success(status === 'picked_up' ? 'Marked as picked up' : 'Delivery marked complete');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Update failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  if (!order) {
    return (
      <div className="space-y-3">
        <Link to="/app/rider" className={backLink}>
          ← Back to jobs
        </Link>
        <p className="text-sm text-veygo-ink/60">{error || 'Loading…'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link to="/app/rider" className={backLink}>
        ← Back to jobs
      </Link>

      <div className={panel}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-veygo-ink">{order.reference}</h1>
            <p className="mt-1 text-sm text-veygo-ink/65">{order.itemDescription}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <dl className="mt-6 grid gap-4 text-sm">
          <div className="rounded-xl bg-veygo-coral/10 px-3.5 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-veygo-coral">Pickup</dt>
            <dd className="mt-1 font-medium text-veygo-ink">{order.pickupAddress}</dd>
          </div>
          <div className="rounded-xl bg-veygo-ocean/10 px-3.5 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-veygo-ocean">
              Drop-off
            </dt>
            <dd className="mt-1 font-medium text-veygo-ink">{order.dropoffAddress}</dd>
          </div>
          <div>
            <dt className="font-medium text-veygo-ink/50">Customer</dt>
            <dd className="text-veygo-ink">
              {order.customerName} · {formatNgPhoneDisplay(order.customerPhone)}
            </dd>
          </div>
          {order.notes ? (
            <div>
              <dt className="font-medium text-veygo-ink/50">Notes</dt>
              <dd className="text-veygo-ink">{order.notes}</dd>
            </div>
          ) : null}
          {typeof order.payoutAmountNgn === 'number' ? (
            <div>
              <dt className="font-medium text-veygo-ink/50">Payout</dt>
              <dd className="font-display text-lg font-bold text-veygo-ink">
                ₦{order.payoutAmountNgn.toLocaleString('en-NG')}
              </dd>
            </div>
          ) : null}
        </dl>

        {error ? <p className={`mt-4 ${alertError}`}>{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {order.status === 'claim_pending' ? (
            <p className="rounded-xl bg-veygo-coral/15 px-3 py-2 text-sm font-medium text-[#b53d2a]">
              Waiting for admin to confirm your claim. You can start the job after confirmation.
            </p>
          ) : null}
          {order.status === 'assigned' ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateStatus('picked_up')}
              className={btnPrimary}
            >
              Mark picked up
            </button>
          ) : null}
          {order.status === 'picked_up' ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateStatus('delivered')}
              className={btnLeaf}
            >
              Mark delivered
            </button>
          ) : null}
          {order.status === 'delivered' ? (
            <p className={alertOk}>This delivery is complete.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
