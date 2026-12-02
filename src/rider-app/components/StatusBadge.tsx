import React from 'react';
import type { OrderStatus, VerificationStatus } from '../types';

const orderStyles: Record<OrderStatus, string> = {
  unassigned: 'bg-gray-100 text-gray-700',
  claim_pending: 'bg-purple-50 text-purple-800',
  assigned: 'bg-blue-50 text-blue-800',
  picked_up: 'bg-amber-50 text-amber-800',
  delivered: 'bg-green-50 text-green-800',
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
  unsubmitted: 'bg-gray-100 text-gray-700',
  pending: 'bg-amber-50 text-amber-800',
  approved: 'bg-green-50 text-green-800',
  rejected: 'bg-red-50 text-red-700',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${orderStyles[status]}`}>
      {orderLabels[status]}
    </span>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return (
    <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold capitalize ${verifyStyles[status]}`}>
      {status}
    </span>
  );
}
