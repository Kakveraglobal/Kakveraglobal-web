import React from 'react';
import type { OrderStatus, VerificationStatus } from '../types';

const orderStyles: Record<OrderStatus, string> = {
  unassigned: 'bg-veygo-ink/8 text-veygo-ink/75',
  claim_pending: 'bg-veygo-coral/15 text-[#b53d2a]',
  assigned: 'bg-veygo-ocean/10 text-veygo-ocean',
  picked_up: 'bg-veygo-sun/25 text-[#8a6508]',
  delivered: 'bg-veygo-leaf/15 text-veygo-leaf',
  cancelled: 'bg-red-50 text-red-700',
};

const orderLabels: Record<OrderStatus, string> = {
  unassigned: 'Open',
  claim_pending: 'Awaiting confirm',
  assigned: 'Assigned',
  picked_up: 'Picked up',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const verifyStyles: Record<VerificationStatus, string> = {
  unsubmitted: 'bg-veygo-ink/8 text-veygo-ink/75',
  pending: 'bg-veygo-sun/25 text-[#8a6508]',
  approved: 'bg-veygo-leaf/15 text-veygo-leaf',
  rejected: 'bg-red-50 text-red-700',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold tracking-wide ${orderStyles[status]}`}
    >
      {orderLabels[status]}
    </span>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return (
    <span
      className={`inline-flex rounded-lg px-2 py-0.5 text-xs font-semibold capitalize tracking-wide ${verifyStyles[status]}`}
    >
      {status}
    </span>
  );
}
