import { hashPassword } from '../lib/crypto';
import { createId, createOrderReference } from '../lib/ids';
import { normalizeNgPhone } from '../lib/phone';
import type {
  AppUser,
  BankDetails,
  DeliveryOrder,
  OrderStatus,
  RiderAppState,
  VerificationStatus,
} from '../types';
import {
  DEMO_ADMIN_PASSWORD,
  DEMO_ADMIN_PHONE,
  DEMO_RIDER_PASSWORD,
  DEMO_RIDER_PHONE,
  STORAGE_KEY,
  emptyState,
} from './seed';

function loadRaw(): RiderAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return JSON.parse(raw) as RiderAppState;
  } catch {
    return emptyState();
  }
}

function save(state: RiderAppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function ensureSeed(state: RiderAppState): Promise<RiderAppState> {
  if (state.users.length > 0) return state;

  const adminHash = await hashPassword(DEMO_ADMIN_PASSWORD, DEMO_ADMIN_PHONE);
  const riderHash = await hashPassword(DEMO_RIDER_PASSWORD, DEMO_RIDER_PHONE);
  const now = new Date().toISOString();

  const admin: AppUser = {
    id: createId('USR'),
    role: 'admin',
    phone: DEMO_ADMIN_PHONE,
    fullName: 'Kakvera Ops Admin',
    passwordHash: adminHash,
    createdAt: now,
  };

  const rider: AppUser = {
    id: createId('USR'),
    role: 'rider',
    phone: DEMO_RIDER_PHONE,
    fullName: 'Demo Rider',
    passwordHash: riderHash,
    createdAt: now,
    verificationStatus: 'approved',
    bankDetails: {
      bankName: 'GTBank',
      accountName: 'Demo Rider',
      accountNumber: '0123456789',
    },
  };

  const order: DeliveryOrder = {
    id: createId('ORD'),
    reference: createOrderReference(),
    pickupAddress: 'Airport Road, Ikeja, Lagos',
    dropoffAddress: 'Lekki Phase 1, Lagos',
    customerName: 'Ada Okeke',
    customerPhone: '08033334444',
    itemDescription: 'Carton — phone accessories',
    notes: 'Call customer on arrival',
    status: 'assigned',
    riderId: rider.id,
    createdByAdminId: admin.id,
    createdAt: now,
    updatedAt: now,
    payoutAmountNgn: 3500,
  };

  const seeded: RiderAppState = {
    users: [admin, rider],
    orders: [order],
    session: { userId: null },
  };
  save(seeded);
  return seeded;
}

export async function getState(): Promise<RiderAppState> {
  return ensureSeed(loadRaw());
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const state = await getState();
  if (!state.session.userId) return null;
  return state.users.find((u) => u.id === state.session.userId) ?? null;
}

export async function login(phoneInput: string, password: string): Promise<AppUser> {
  const state = await getState();
  const phone = normalizeNgPhone(phoneInput);
  const user = state.users.find((u) => u.phone === phone);
  if (!user) throw new Error('No account found for that phone number.');
  const hash = await hashPassword(password, phone);
  if (hash !== user.passwordHash) throw new Error('Incorrect password.');
  // Existing seed/test accounts have no email / emailVerified flag — allow login.
  // New signups must finish email PIN first.
  if (user.email && user.emailVerified === false) {
    throw new Error('Verify the email PIN sent at signup before signing in.');
  }
  state.session.userId = user.id;
  save(state);
  return user;
}

export async function logout(): Promise<void> {
  const state = await getState();
  state.session.userId = null;
  save(state);
}

const PENDING_PIN_KEY = 'kakvera-pending-email-pin-v1';

export async function signupRider(input: {
  fullName: string;
  phone: string;
  password: string;
  email: string;
}): Promise<{ needsEmailPin: true; email: string }> {
  const state = await getState();
  const phone = normalizeNgPhone(input.phone);
  const email = input.email.trim().toLowerCase();
  if (state.users.some((u) => u.phone === phone)) {
    throw new Error('An account already exists for that phone number.');
  }
  if (state.users.some((u) => u.email && u.email.toLowerCase() === email)) {
    throw new Error('An account already exists for that email.');
  }
  const user: AppUser = {
    id: createId('USR'),
    role: 'rider',
    phone,
    email,
    fullName: input.fullName.trim(),
    passwordHash: await hashPassword(input.password, phone),
    createdAt: new Date().toISOString(),
    verificationStatus: 'unsubmitted',
    emailVerified: false,
  };
  state.users.push(user);
  // Do not log in until email PIN is verified (new signups only)
  state.session.userId = null;
  save(state);
  sessionStorage.setItem(PENDING_PIN_KEY, JSON.stringify({ email, userId: user.id }));
  return { needsEmailPin: true, email };
}

export async function verifyEmailPin(emailInput: string, pin: string): Promise<AppUser> {
  const email = emailInput.trim().toLowerCase();
  const token = pin.replace(/\s/g, '');
  if (!/^\d{6}$/.test(token)) {
    throw new Error('Enter the 6-digit PIN from your email.');
  }
  // Demo mode: any 6-digit PIN works (no real email send)
  const state = await getState();
  const user = state.users.find((u) => u.email?.toLowerCase() === email);
  if (!user) throw new Error('No pending signup found for that email.');
  user.emailVerified = true;
  state.session.userId = user.id;
  save(state);
  sessionStorage.removeItem(PENDING_PIN_KEY);
  return user;
}

export async function resendEmailPin(emailInput: string): Promise<void> {
  const email = emailInput.trim().toLowerCase();
  const state = await getState();
  const user = state.users.find((u) => u.email?.toLowerCase() === email);
  if (!user) throw new Error('No pending signup found for that email.');
  // Demo: nothing to send — PIN page will accept any 6 digits
  sessionStorage.setItem(PENDING_PIN_KEY, JSON.stringify({ email, userId: user.id }));
}

export async function submitVerification(input: {
  userId: string;
  idDocName: string;
  idDocDataUrl: string;
  selfieName: string;
  selfieDataUrl: string;
}): Promise<AppUser> {
  const state = await getState();
  const user = state.users.find((u) => u.id === input.userId);
  if (!user || user.role !== 'rider') throw new Error('Rider not found.');
  user.idDocName = input.idDocName;
  user.idDocDataUrl = input.idDocDataUrl;
  user.selfieName = input.selfieName;
  user.selfieDataUrl = input.selfieDataUrl;
  user.verificationStatus = 'pending';
  user.verificationNote = undefined;
  save(state);
  return user;
}

export async function setVerificationStatus(input: {
  riderId: string;
  status: Extract<VerificationStatus, 'approved' | 'rejected'>;
  note?: string;
}): Promise<AppUser> {
  const state = await getState();
  const user = state.users.find((u) => u.id === input.riderId);
  if (!user || user.role !== 'rider') throw new Error('Rider not found.');
  user.verificationStatus = input.status;
  user.verificationNote = input.note?.trim() || undefined;
  save(state);
  return user;
}

export async function saveBankDetails(userId: string, details: BankDetails): Promise<AppUser> {
  const state = await getState();
  const user = state.users.find((u) => u.id === userId);
  if (!user || user.role !== 'rider') throw new Error('Rider not found.');
  user.bankDetails = {
    bankName: details.bankName.trim(),
    accountName: details.accountName.trim(),
    accountNumber: details.accountNumber.replace(/\D/g, ''),
  };
  save(state);
  return user;
}

export async function listRiders(): Promise<AppUser[]> {
  const state = await getState();
  return state.users
    .filter((u) => u.role === 'rider')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listOrders(): Promise<DeliveryOrder[]> {
  const state = await getState();
  return [...state.orders].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listOrdersForRider(riderId: string): Promise<DeliveryOrder[]> {
  const orders = await listOrders();
  return orders.filter((o) => o.riderId === riderId);
}

export async function listOpenOrders(): Promise<DeliveryOrder[]> {
  const orders = await listOrders();
  return orders.filter(
    (o) => o.status === 'unassigned' && !o.riderId && o.visibleToRiders !== false
  );
}

export async function getOrder(orderId: string): Promise<DeliveryOrder | null> {
  const state = await getState();
  return state.orders.find((o) => o.id === orderId) ?? null;
}

export async function createOrder(input: {
  adminId: string;
  pickupAddress: string;
  dropoffAddress: string;
  customerName: string;
  customerPhone: string;
  itemDescription: string;
  notes?: string;
  riderId?: string;
  payoutAmountNgn?: number;
}): Promise<DeliveryOrder> {
  const state = await getState();
  const now = new Date().toISOString();
  const order: DeliveryOrder = {
    id: createId('ORD'),
    reference: createOrderReference(),
    pickupAddress: input.pickupAddress.trim(),
    dropoffAddress: input.dropoffAddress.trim(),
    customerName: input.customerName.trim(),
    customerPhone: normalizeNgPhone(input.customerPhone),
    itemDescription: input.itemDescription.trim(),
    notes: input.notes?.trim() || undefined,
    status: input.riderId ? 'assigned' : 'unassigned',
    riderId: input.riderId,
    createdByAdminId: input.adminId,
    createdAt: now,
    updatedAt: now,
    payoutAmountNgn: input.payoutAmountNgn,
    visibleToRiders: true,
  };
  state.orders.unshift(order);
  save(state);
  return order;
}

export async function assignOrder(orderId: string, riderId: string): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  const rider = state.users.find((u) => u.id === riderId && u.role === 'rider');
  if (!order) throw new Error('Order not found.');
  if (!rider) throw new Error('Rider not found.');
  if (rider.verificationStatus !== 'approved') {
    throw new Error('Only approved riders can be assigned.');
  }
  order.riderId = riderId;
  if (
    order.status === 'unassigned' ||
    order.status === 'claim_pending' ||
    order.status === 'cancelled'
  ) {
    order.status = 'assigned';
  }
  order.updatedAt = new Date().toISOString();
  save(state);
  return order;
}

export async function claimOrder(orderId: string, riderId: string): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  const rider = state.users.find((u) => u.id === riderId && u.role === 'rider');
  if (!order) throw new Error('Order not found.');
  if (!rider) throw new Error('Rider not found.');
  if (rider.verificationStatus !== 'approved') {
    throw new Error('Only approved riders can claim jobs.');
  }
  if (order.status !== 'unassigned' || order.riderId || order.visibleToRiders === false) {
    throw new Error('This job is no longer open.');
  }
  order.riderId = riderId;
  order.status = 'claim_pending';
  order.updatedAt = new Date().toISOString();
  save(state);
  return order;
}

export async function confirmClaim(orderId: string): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  if (order.status !== 'claim_pending' || !order.riderId) {
    throw new Error('No pending claim to confirm.');
  }
  order.status = 'assigned';
  order.updatedAt = new Date().toISOString();
  save(state);
  return order;
}

export async function rejectClaim(orderId: string): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  if (order.status !== 'claim_pending') {
    throw new Error('No pending claim to reject.');
  }
  order.riderId = undefined;
  order.status = 'unassigned';
  order.updatedAt = new Date().toISOString();
  save(state);
  return order;
}

export async function updateOrderStatus(
  orderId: string,
  status: Extract<OrderStatus, 'picked_up' | 'delivered' | 'cancelled'>,
  actorUserId: string
): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  const actor = state.users.find((u) => u.id === actorUserId);
  if (!order) throw new Error('Order not found.');
  if (!actor) throw new Error('User not found.');

  if (actor.role === 'rider' && order.riderId !== actor.id) {
    throw new Error('This order is not assigned to you.');
  }

  const now = new Date().toISOString();
  if (status === 'picked_up') {
    if (order.status !== 'assigned') throw new Error('Order must be assigned before pickup.');
    order.status = 'picked_up';
    order.pickedUpAt = now;
  } else if (status === 'delivered') {
    if (order.status !== 'picked_up') throw new Error('Mark picked up before delivered.');
    order.status = 'delivered';
    order.deliveredAt = now;
  } else {
    order.status = 'cancelled';
  }
  order.updatedAt = now;
  save(state);
  return order;
}

export async function markPayoutPaid(orderId: string, paid: boolean): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  order.payoutMarkedPaid = paid;
  order.payoutPaidAt = paid ? new Date().toISOString() : undefined;
  order.updatedAt = new Date().toISOString();
  save(state);
  return order;
}

export async function setOrderVisibleToRiders(
  orderId: string,
  visible: boolean
): Promise<DeliveryOrder> {
  const state = await getState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  if (order.status !== 'unassigned') {
    throw new Error('Only open (unassigned) jobs can be shown or hidden from riders.');
  }
  order.visibleToRiders = visible;
  order.updatedAt = new Date().toISOString();
  save(state);
  return order;
}

export async function deleteOrder(orderId: string): Promise<void> {
  const state = await getState();
  const next = state.orders.filter((o) => o.id !== orderId);
  if (next.length === state.orders.length) throw new Error('Order not found.');
  state.orders = next;
  save(state);
}
