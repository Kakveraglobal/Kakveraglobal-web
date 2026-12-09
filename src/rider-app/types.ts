export type UserRole = 'rider' | 'admin';

export type VerificationStatus = 'unsubmitted' | 'pending' | 'approved' | 'rejected';

export type OrderStatus =
  | 'unassigned'
  | 'claim_pending'
  | 'assigned'
  | 'picked_up'
  | 'delivered'
  | 'cancelled';

export interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface AppUser {
  id: string;
  role: UserRole;
  phone: string;
  fullName: string;
  /** Real contact email (new signups). Older test accounts may omit this. */
  email?: string;
  /** Present in local demo mode only */
  passwordHash?: string;
  /** Local demo: email PIN completed (new signups only) */
  emailVerified?: boolean;
  createdAt: string;
  /** Rider-only fields */
  verificationStatus?: VerificationStatus;
  verificationNote?: string;
  idDocName?: string;
  idDocDataUrl?: string;
  selfieName?: string;
  selfieDataUrl?: string;
  bankDetails?: BankDetails;
}

export type SignupStartResult = {
  needsEmailPin: true;
  email: string;
};

export interface DeliveryOrder {
  id: string;
  reference: string;
  pickupAddress: string;
  dropoffAddress: string;
  customerName: string;
  customerPhone: string;
  itemDescription: string;
  notes?: string;
  status: OrderStatus;
  riderId?: string;
  createdByAdminId: string;
  createdAt: string;
  updatedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  payoutAmountNgn?: number;
  payoutMarkedPaid?: boolean;
  payoutPaidAt?: string;
  /** When false, open jobs stay hidden from the rider claim board. */
  visibleToRiders?: boolean;
}

export interface SessionState {
  userId: string | null;
}

export interface RiderAppState {
  users: AppUser[];
  orders: DeliveryOrder[];
  session: SessionState;
}
