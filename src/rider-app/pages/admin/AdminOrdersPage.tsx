import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/EmptyState';
import RefreshButton from '../../components/RefreshButton';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/ToastProvider';
import * as store from '../../data/store';
import type { AppUser, DeliveryOrder } from '../../types';
import { alertError, btnSun, jobLink, pageSub, pageTitle } from '../../ui';

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [riders, setRiders] = useState<AppUser[]>([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [o, r] = await Promise.all([store.listOrders(), store.listRiders()]);
    setOrders(o);
    setRiders(r);
  }, []);

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load.'));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      await load();
      toast.success('Orders updated');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not refresh.';
      setError(message);
      toast.error(message);
    } finally {
      setRefreshing(false);
    }
  };

  const riderName = (order: { riderId?: string; status: string }) => {
    if (order.riderId) return riders.find((r) => r.id === order.riderId)?.fullName ?? 'Rider';
    if (order.status === 'unassigned') return 'Open';
    return 'Unassigned';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={pageTitle}>Orders</h1>
          <p className={pageSub}>Track pickup, drop-off, and delivery status by order.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <RefreshButton onRefresh={onRefresh} busy={refreshing} />
          <Link to="/app/admin/orders/new" className={btnSun}>
            New order
          </Link>
        </div>
      </div>

      {error ? <p className={alertError}>{error}</p> : null}

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          message="Create a delivery and leave it open for riders to claim, or assign someone directly."
          actionLabel="Create first order"
          actionTo="/app/admin/orders/new"
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/app/admin/orders/${order.id}`} className={jobLink}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-bold text-veygo-ink">
                      {order.reference}
                    </div>
                    <div className="mt-1 text-sm text-veygo-ink/65">{order.itemDescription}</div>
                    <div className="mt-2 text-sm text-veygo-ink/80">
                      Rider: {riderName(order)}
                      {order.status === 'unassigned' && order.visibleToRiders === false
                        ? ' · Hidden from riders'
                        : ''}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <OrderStatusBadge status={order.status} />
                    {order.status === 'unassigned' && order.visibleToRiders === false ? (
                      <span className="inline-flex rounded-lg bg-veygo-ink/10 px-2 py-0.5 text-[11px] font-semibold text-veygo-ink/70">
                        Hidden
                      </span>
                    ) : null}
                  </div>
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
    </div>
  );
}
