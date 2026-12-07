import React from 'react';
import { Link } from 'react-router-dom';
import type { AppUser } from '../types';

/** Nudge riders to finish verification + payout so they can access more jobs. */
export default function RiderSetupTip({ user }: { user: AppUser | null | undefined }) {
  if (!user || user.role !== 'rider') return null;

  const verificationDone = user.verificationStatus === 'approved';
  const payoutDone = Boolean(
    user.bankDetails?.bankName &&
      user.bankDetails?.accountName &&
      user.bankDetails?.accountNumber
  );

  if (verificationDone && payoutDone) return null;

  const needsVerification = !verificationDone;
  const needsPayout = !payoutDone;

  return (
    <aside
      className="rounded-2xl border border-veygo-coral/35 bg-gradient-to-br from-veygo-coral/15 via-veygo-sun/15 to-white/80 p-4 text-sm text-veygo-ink shadow-[0_1px_0_rgba(12,35,64,0.04)]"
      role="note"
    >
      <p className="font-display text-base font-bold text-veygo-ink">Get more rides</p>
      <p className="mt-1.5 text-veygo-ink/80">
        Complete your setup so admins can approve you faster and pay you on time. Riders with
        verification and a payout account get more jobs available to them.
      </p>
      <ul className="mt-3 space-y-2">
        {needsVerification ? (
          <li className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-veygo-sun/30 px-2 py-0.5 text-xs font-semibold text-[#8a6508]">
              Needed
            </span>
            <span>
              ID + selfie verification
              {user.verificationStatus === 'pending' ? ' (waiting for admin review)' : ''}
            </span>
            <Link
              to="/app/rider/verification"
              className="font-semibold text-veygo-ocean underline decoration-veygo-sun underline-offset-2"
            >
              {user.verificationStatus === 'pending' ? 'View status' : 'Complete verification'}
            </Link>
          </li>
        ) : null}
        {needsPayout ? (
          <li className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-veygo-sun/30 px-2 py-0.5 text-xs font-semibold text-[#8a6508]">
              Needed
            </span>
            <span>Bank payout details</span>
            <Link
              to="/app/rider/payout"
              className="font-semibold text-veygo-ocean underline decoration-veygo-sun underline-offset-2"
            >
              Add payment account
            </Link>
          </li>
        ) : null}
      </ul>
    </aside>
  );
}
