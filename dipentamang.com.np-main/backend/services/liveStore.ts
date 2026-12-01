// backend/services/liveStore.ts
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE_PATH = path.join(__dirname, '../../server-live-data.json');

export interface ServerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob?: string;
  profilePhoto?: string;
  role: 'candidate' | 'admin';
  createdAt: string;
  joinedDate?: string;
  passwordRaw?: string;
  passwordHash?: string;
  planStatus: 'none' | 'pending_verification' | 'active' | 'expired';
  activePlanId?: string;
  activePlanName?: string;
  planDurationDays?: number;
  planExpiresAt?: string;
  pendingPlanId?: string;
  pendingPlanName?: string;
  discount20Applied?: boolean;
  nextPlanDiscount10Eligible?: boolean;
}

export interface ServerPayment {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  planId: string;
  planKey: 'single' | 'full' | 'exam_focus';
  planName: string;
  durationDays: number;
  originalPrice: number;
  discountPercent: number;
  discountAmount: number;
  finalPrice: number;
  transactionReference: string;
  paymentProofUrl?: string;
  actionType?: 'new_plan' | 'upgrade' | 'extend';
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
}

export function resolveCanonicalPlanDays(planId?: string, originalPrice?: number, fallbackDays?: number): number {
  if (planId === 'plan_single_10') return 10;
  if (planId === 'plan_single_20') return 20;
  if (planId === 'plan_full_5') return 5;
  if (planId === 'plan_full_10') return 10;
  if (planId === 'plan_full_15') return 15;
  if (planId === 'plan_exam_focus_15') return 15;
  if (originalPrice === 1200) return 10;
  if (originalPrice === 2000) return 20;
  if (originalPrice === 1500) return 5;
  if (originalPrice === 2500) return 10;
  if (originalPrice === 3500) return 15;
  if (originalPrice === 5000) return 15;
  return Number(fallbackDays) || 15;
}

interface ServerData {
  users: ServerUser[];
  payments: ServerPayment[];
}

const DEFAULT_USERS: ServerUser[] = [
  {
    id: 'user_admin_dipen',
    name: 'Dipen Tamang (Owner/Admin)',
    email: 'dipentmg4676@gmail.com',
    phone: '+977 9846764676',
    dob: '1998-11-25',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
    joinedDate: '2026-01-01',
    passwordRaw: 'Upgrade2B1',
    passwordHash: '$2b$10$UpgB1.DipenTamangAdminHash9846764676',
    planStatus: 'active',
    activePlanId: 'plan_full_15',
    activePlanName: 'Full Plan (With Offers)',
    planDurationDays: 365,
    planExpiresAt: '2027-01-01T00:00:00.000Z'
  }
];

let inMemoryData: ServerData = {
  users: [...DEFAULT_USERS],
  payments: []
};

// Load initial data from disk if exists
try {
  if (fs.existsSync(DATA_FILE_PATH)) {
    const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.users)) {
      // Ensure admin exists and DOB is up to date
      const migratedUsers = parsed.users.map((u: ServerUser) =>
        (u.id === 'user_admin_dipen' || u.email === 'dipentmg4676@gmail.com') && u.dob === '1999-05-15'
          ? { ...u, dob: '1998-11-25' }
          : u
      );
      const hasAdmin = migratedUsers.some((u: ServerUser) => u.email === 'dipentmg4676@gmail.com');
      inMemoryData = {
        users: hasAdmin ? migratedUsers : [...DEFAULT_USERS, ...migratedUsers],
        payments: Array.isArray(parsed.payments) ? parsed.payments : []
      };
    }
  } else {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(inMemoryData, null, 2), 'utf-8');
  }
} catch (e) {
  console.warn('Could not load server-live-data.json, starting with fresh in-memory data:', e);
}

function persistToDisk() {
  try {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(inMemoryData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist server live data to disk:', err);
  }
}

// ----------------------------------------------------
// USERS CRUD
// ----------------------------------------------------
export function getLiveUsers(): ServerUser[] {
  return inMemoryData.users;
}

export function findLiveUser(predicate: (u: ServerUser) => boolean): ServerUser | undefined {
  return inMemoryData.users.find(predicate);
}

export function addLiveUser(user: ServerUser): ServerUser {
  inMemoryData.users.push(user);
  persistToDisk();
  return user;
}

export function updateLiveUser(id: string, updates: Partial<ServerUser>): ServerUser | null {
  let idx = inMemoryData.users.findIndex(u => u.id === id);
  if (idx === -1 && updates.email) {
    idx = inMemoryData.users.findIndex(u => u.email.toLowerCase() === updates.email!.toLowerCase());
  }
  if (idx === -1) return null;
  inMemoryData.users[idx] = { ...inMemoryData.users[idx], ...updates };
  persistToDisk();
  return inMemoryData.users[idx];
}

export function deleteLiveUser(id: string): boolean {
  const target = inMemoryData.users.find(u => u.id === id);
  if (!target) return false;
  if (target.email === 'dipentmg4676@gmail.com' || target.role === 'admin') {
    return false; // protect admin
  }
  inMemoryData.users = inMemoryData.users.filter(u => u.id !== id);
  inMemoryData.payments = inMemoryData.payments.filter(p => p.candidateId !== id);
  persistToDisk();
  return true;
}

export function deactivateLiveUserPlan(id: string): ServerUser | null {
  const user = inMemoryData.users.find(u => u.id === id);
  if (!user) return null;
  user.planStatus = 'expired';
  persistToDisk();
  return user;
}

// ----------------------------------------------------
// PAYMENTS CRUD
// ----------------------------------------------------
export function getLivePayments(): ServerPayment[] {
  return inMemoryData.payments;
}

export function addLivePayment(payment: ServerPayment): ServerPayment {
  inMemoryData.payments.unshift(payment);

  // Update candidate status to pending_verification
  let cand = inMemoryData.users.find(u => u.id === payment.candidateId);
  if (!cand && payment.candidateEmail) {
    cand = inMemoryData.users.find(u => u.email.toLowerCase() === payment.candidateEmail.toLowerCase());
  }
  if (!cand && payment.candidatePhone) {
    const pDigits = payment.candidatePhone.replace(/\D/g, '').slice(-10);
    cand = inMemoryData.users.find(u => u.phone && u.phone.replace(/\D/g, '').slice(-10) === pDigits);
  }

  if (cand) {
    payment.candidateId = cand.id; // align candidateId
    const currentExpiry = cand.planExpiresAt ? new Date(cand.planExpiresAt).getTime() : 0;
    const hasActiveRemaining = cand.planStatus === 'active' && currentExpiry > Date.now();

    if (hasActiveRemaining && (payment.actionType === 'extend' || payment.actionType === 'upgrade')) {
      // Preserve active plan access while upgrade/extend payment awaits admin verification
      cand.pendingPlanId = payment.planId;
      cand.pendingPlanName = payment.planName;
    } else {
      cand.planStatus = 'pending_verification';
      cand.pendingPlanId = payment.planId;
      cand.pendingPlanName = payment.planName;
    }
  }

  persistToDisk();
  return payment;
}

export function verifyLivePayment(
  paymentId: string,
  action: 'verified' | 'rejected',
  rejectionReason?: string,
  verifiedBy: string = 'Dipen Tamang'
): { payment: ServerPayment | null; user: ServerUser | null } {
  const payment = inMemoryData.payments.find(p => p.id === paymentId);
  if (!payment) return { payment: null, user: null };

  payment.status = action;
  payment.verifiedAt = new Date().toISOString();
  payment.verifiedBy = verifiedBy;
  if (action === 'rejected') {
    payment.rejectionReason = rejectionReason || 'Payment verification failed';
  }

  // Find candidate by ID, email, or phone
  let user = inMemoryData.users.find(u => u.id === payment.candidateId);
  if (!user && payment.candidateEmail) {
    user = inMemoryData.users.find(u => u.email.toLowerCase() === payment.candidateEmail.toLowerCase());
  }
  if (!user && payment.candidatePhone) {
    const pDigits = payment.candidatePhone.replace(/\D/g, '').slice(-10);
    user = inMemoryData.users.find(u => u.phone && u.phone.replace(/\D/g, '').slice(-10) === pDigits);
  }

  if (user) {
    payment.candidateId = user.id; // ensure ID is synced
    if (action === 'verified') {
      const now = Date.now();
      const currentExpiry = user.planExpiresAt ? new Date(user.planExpiresAt).getTime() : 0;
      const shouldExtend =
        user.planStatus === 'active' &&
        currentExpiry > now &&
        (payment.actionType === 'extend' || payment.actionType === 'upgrade');
      const baseTime = shouldExtend ? currentExpiry : now;
      const durationDays = resolveCanonicalPlanDays(payment.planId, payment.originalPrice, payment.durationDays);
      payment.durationDays = durationDays;
      const addedMs = durationDays * 24 * 60 * 60 * 1000;
      const newExpiry = new Date(baseTime + addedMs);

      user.planStatus = 'active';
      user.activePlanId = payment.planId;
      user.activePlanName = payment.planName;
      user.planDurationDays = shouldExtend ? (user.planDurationDays || 0) + durationDays : durationDays;
      user.planExpiresAt = newExpiry.toISOString();
      delete user.pendingPlanId;
      delete user.pendingPlanName;

      // Group discount / offer eligibility
      if (payment.planKey === 'full' || payment.planKey === 'exam_focus') {
        user.nextPlanDiscount10Eligible = true;
      }
    } else {
      if (user.planStatus === 'pending_verification') {
        user.planStatus = 'none';
      }
      delete user.pendingPlanId;
      delete user.pendingPlanName;
    }
  }

  persistToDisk();
  return { payment, user: user || null };
}

export function deleteLivePayment(paymentId: string): boolean {
  const beforeLen = inMemoryData.payments.length;
  inMemoryData.payments = inMemoryData.payments.filter(p => p.id !== paymentId);
  persistToDisk();
  return inMemoryData.payments.length < beforeLen;
}
