import React from 'react';
import { Link } from 'react-router-dom';
import { emptyState } from '../ui';

export default function EmptyState({
  title,
  message,
  actionLabel,
  actionTo,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}) {
  return (
    <div className={emptyState}>
      <p className="font-display text-base font-bold text-veygo-ink">{title}</p>
      <p className="mt-1.5 text-veygo-ink/65">{message}</p>
      {actionLabel && actionTo ? (
        <Link
          to={actionTo}
          className="mt-4 inline-flex font-semibold text-veygo-ocean underline decoration-veygo-sun underline-offset-2"
        >
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && onAction && !actionTo ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex font-semibold text-veygo-ocean underline decoration-veygo-sun underline-offset-2"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
