import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useToast } from '../../components/ToastProvider';
import * as store from '../../data/store';
import { isValidNgPhone } from '../../lib/phone';
import type { AppUser } from '../../types';
import {
  alertError,
  backLink,
  btnSun,
  field,
  label,
  pageSub,
  pageTitle,
  panel,
} from '../../ui';

export default function AdminNewOrderPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [riders, setRiders] = useState<AppUser[]>([]);
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [riderId, setRiderId] = useState('');
  const [payoutAmountNgn, setPayoutAmountNgn] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    store.listRiders().then((list) => {
      setRiders(list.filter((r) => r.verificationStatus === 'approved'));
    });
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    if (!isValidNgPhone(customerPhone)) {
      setError('Enter a valid customer phone number.');
      return;
    }
    setBusy(true);
    try {
      const order = await store.createOrder({
        adminId: user.id,
        pickupAddress,
        dropoffAddress,
        customerName,
        customerPhone,
        itemDescription,
        notes,
        riderId: riderId || undefined,
        payoutAmountNgn: payoutAmountNgn ? Number(payoutAmountNgn) : undefined,
      });
      toast.success(riderId ? 'Order created and assigned' : 'Open order created');
      navigate(`/app/admin/orders/${order.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not create order.';
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link to="/app/admin" className={backLink}>
        ← Back to orders
      </Link>
      <div>
        <h1 className={pageTitle}>New order</h1>
        <p className={pageSub}>
          Create a delivery. Leave it open for any approved rider to claim, or assign someone now.
        </p>
      </div>

      <form onSubmit={onSubmit} className={`space-y-4 ${panel}`}>
        <label className="block">
          <span className={label}>Pickup address</span>
          <input
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            className={field}
            required
          />
        </label>
        <label className="block">
          <span className={label}>Drop-off address</span>
          <input
            value={dropoffAddress}
            onChange={(e) => setDropoffAddress(e.target.value)}
            className={field}
            required
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Customer name</span>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className={field}
              required
            />
          </label>
          <label className="block">
            <span className={label}>Customer phone</span>
            <input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className={field}
              required
            />
          </label>
        </div>
        <label className="block">
          <span className={label}>Item description</span>
          <input
            value={itemDescription}
            onChange={(e) => setItemDescription(e.target.value)}
            className={field}
            required
          />
        </label>
        <label className="block">
          <span className={label}>Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className={field}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Assign rider (optional)</span>
            <select
              value={riderId}
              onChange={(e) => setRiderId(e.target.value)}
              className={field}
            >
              <option value="">Leave open for riders to claim</option>
              {riders.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.fullName} ({r.phone})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>Rider payout ₦ (optional)</span>
            <input
              type="number"
              min={0}
              value={payoutAmountNgn}
              onChange={(e) => setPayoutAmountNgn(e.target.value)}
              className={field}
            />
          </label>
        </div>
        {error ? <p className={alertError}>{error}</p> : null}
        <button type="submit" disabled={busy} className={btnSun}>
          {busy ? 'Creating…' : 'Create order'}
        </button>
      </form>
    </div>
  );
}
