import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useConfirm } from '../../components/ConfirmDialog';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/ToastProvider';
import * as store from '../../data/store';
import { formatNgPhoneDisplay } from '../../lib/phone';
import type { AppUser, DeliveryOrder } from '../../types';
import {
  alertError,
  backLink,
  btnDanger,
  btnGhost,
  btnLeaf,
  btnPrimary,
  field,
  label,
  panel,
} from '../../ui';

export default function AdminOrderDetailPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  const [riders, setRiders] = useState<AppUser[]>([]);
  const [riderId, setRiderId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!orderId) return;
      try {
        const [next, riderList] = await Promise.all([store.getOrder(orderId), store.listRiders()]);
        if (!alive) return;
        const approved = riderList.filter(
          (r) => r.verificationStatus === 'approved' || r.id === next?.riderId
        );
        setOrder(next);
        setRiders(approved);
        setRiderId(next?.riderId ?? '');
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : 'Failed to load.');
      }
    })();
    return () => {
      alive = false;
    };
  }, [orderId]);

  const assignedRider = riders.find((r) => r.id === order?.riderId) ?? null;

  const onAssign = async () => {
    if (!order || !riderId) return;
    setBusy(true);
    setError('');
    try {
      const next = await store.assignOrder(order.id, riderId);
      setOrder(next);
      toast.success('Rider assignment saved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Assign failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const onConfirmClaim = async () => {
    if (!order) return;
    setBusy(true);
    setError('');
    try {
      const next = await store.confirmClaim(order.id);
      setOrder(next);
      toast.success('Claim confirmed');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Confirm failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const onRejectClaim = async () => {
    if (!order) return;
    const ok = await confirm({
      title: 'Reject this claim?',
      message: 'The job will reopen so other riders can accept it.',
      confirmLabel: 'Reject claim',
      danger: true,
    });
    if (!ok) return;

    setBusy(true);
    setError('');
    try {
      const next = await store.rejectClaim(order.id);
      setOrder(next);
      setRiderId('');
      toast.success('Claim rejected — job is open again');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Reject failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const onMarkPaid = async (paid: boolean) => {
    if (!order) return;
    setBusy(true);
    setError('');
    try {
      const next = await store.markPayoutPaid(order.id, paid);
      setOrder(next);
      toast.success(paid ? 'Marked as paid' : 'Payment mark undone');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Update failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const onCancel = async () => {
    if (!order || !user) return;
    const ok = await confirm({
      title: 'Cancel this order?',
      message: 'Riders will no longer be able to work this delivery.',
      confirmLabel: 'Cancel order',
      danger: true,
    });
    if (!ok) return;

    setBusy(true);
    setError('');
    try {
      const next = await store.updateOrderStatus(order.id, 'cancelled', user.id);
      setOrder(next);
      toast.success('Order cancelled');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Cancel failed.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  if (!order) {
    return (
      <div className="space-y-3">
        <Link to="/app/admin" className={backLink}>
          ← Back to orders
        </Link>
        <p className="text-sm text-veygo-ink/60">{error || 'Loading…'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link to="/app/admin" className={backLink}>
        ← Back to orders
      </Link>

      <div className={panel}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-veygo-ink">{order.reference}</h1>
            <p className="mt-1 text-sm text-veygo-ink/65">{order.itemDescription}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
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
          <div>
            <dt className="font-medium text-veygo-ink/50">Rider</dt>
            <dd className="text-veygo-ink">
              {assignedRider
                ? `${assignedRider.fullName} (${assignedRider.phone})`
                : order.status === 'unassigned'
                  ? 'Open — waiting for a rider claim'
                  : 'Unassigned'}
            </dd>
          </div>
          {order.notes ? (
            <div className="sm:col-span-2">
              <dt className="font-medium text-veygo-ink/50">Notes</dt>
              <dd className="text-veygo-ink">{order.notes}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-medium text-veygo-ink/50">Picked up</dt>
            <dd className="text-veygo-ink">
              {order.pickedUpAt ? new Date(order.pickedUpAt).toLocaleString() : '—'}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-veygo-ink/50">Delivered</dt>
            <dd className="text-veygo-ink">
              {order.deliveredAt ? new Date(order.deliveredAt).toLocaleString() : '—'}
            </dd>
          </div>
        </dl>

        {error ? <p className={`mt-4 ${alertError}`}>{error}</p> : null}

        {order.status === 'claim_pending' ? (
          <div className="mt-5 rounded-xl border border-veygo-coral/30 bg-veygo-coral/10 p-4 text-sm">
            <p className="font-semibold text-[#b53d2a]">
              {assignedRider
                ? `${assignedRider.fullName} claimed this job`
                : 'A rider claimed this job'}
            </p>
            <p className="mt-1 text-veygo-ink/75">
              Confirm to assign them, or reject to reopen the job.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={onConfirmClaim} className={btnLeaf}>
                Confirm rider
              </button>
              <button type="button" disabled={busy} onClick={onRejectClaim} className={btnDanger}>
                Reject claim
              </button>
            </div>
          </div>
        ) : null}

        {order.status !== 'delivered' && order.status !== 'cancelled' ? (
          <div className="mt-5 flex flex-wrap items-end gap-2 border-t border-veygo-line/70 pt-4">
            <label className="block text-sm">
              <span className={label}>Assign / reassign rider</span>
              <select
                value={riderId}
                onChange={(e) => setRiderId(e.target.value)}
                className={`min-w-[220px] ${field}`}
              >
                <option value="">Select rider</option>
                {riders.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName} ({r.phone})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={busy || !riderId}
              onClick={onAssign}
              className={btnPrimary}
            >
              Save assignment
            </button>
            <button type="button" disabled={busy} onClick={onCancel} className={btnDanger}>
              Cancel order
            </button>
          </div>
        ) : null}

        {typeof order.payoutAmountNgn === 'number' ? (
          <div className="mt-5 rounded-xl bg-veygo-mist/80 p-4 text-sm">
            <div className="font-display text-base font-bold text-veygo-ink">
              Rider payout: ₦{order.payoutAmountNgn.toLocaleString('en-NG')}
            </div>
            {assignedRider?.bankDetails ? (
              <div className="mt-2 text-veygo-ink/80">
                <div>
                  {assignedRider.bankDetails.bankName} · {assignedRider.bankDetails.accountNumber}
                </div>
                <div>{assignedRider.bankDetails.accountName}</div>
              </div>
            ) : (
              <p className="mt-2 text-veygo-ink/60">Rider has not saved bank details yet.</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {order.payoutMarkedPaid ? (
                <>
                  <span className="rounded-lg bg-veygo-leaf/15 px-2 py-1 text-xs font-semibold text-veygo-leaf">
                    Marked paid
                    {order.payoutPaidAt ? ` · ${new Date(order.payoutPaidAt).toLocaleString()}` : ''}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onMarkPaid(false)}
                    className={`${btnGhost} text-xs`}
                  >
                    Undo
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={busy || order.status !== 'delivered'}
                  onClick={() => onMarkPaid(true)}
                  className={btnLeaf}
                >
                  Mark paid
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
