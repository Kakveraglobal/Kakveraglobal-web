import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OrderStatusBadge } from '../../components/StatusBadge';
import * as store from '../../data/store';
import type { AppUser, DeliveryOrder } from '../../types';
import {
  alertError,
  btnSun,
  emptyState,
  jobLink,
  pageSub,
  pageTitle,
} from '../../ui';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [riders, setRiders] = useState<AppUser[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([store.listOrders(), store.listRiders()])
      .then(([o, r]) => {
        setOrders(o);
        setRiders(r);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load.'));
  }, []);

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
        <Link to="/app/admin/orders/new" className={btnSun}>
          New order
        </Link>
      </div>

      {error ? <p className={alertError}>{error}</p> : null}

      {orders.length === 0 ? (
        <div className={emptyState}>No orders yet. Create one to assign a rider.</div>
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
                    </div>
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
    </div>
  );
}
