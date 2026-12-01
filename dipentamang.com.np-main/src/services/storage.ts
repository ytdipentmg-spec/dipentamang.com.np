import {
  User,
  PlanOption,
  PaymentRecord,
  QuestionItem,
  TestAttempt,
  PublicNotification,
  TemporaryNotice,
  SystemSettings,
  AuditLog,
  CertificateRecord,
  SkillType,
  PlanKey
} from '../types/index.ts';
import { validateSignupForm } from '../utils/signupValidation.ts';
import {
  INITIAL_SETTINGS,
  INITIAL_PLANS,
  INITIAL_USERS,
  INITIAL_PAYMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEMPORARY_NOTICE,
  INITIAL_AUDIT_LOGS,
  INITIAL_TEST_ATTEMPTS,
  INITIAL_SPEAKING_QUESTIONS,
  INITIAL_READING_QUESTIONS,
  INITIAL_LISTENING_QUESTIONS,
  INITIAL_WRITING_QUESTIONS
} from '../data/initialData.ts';

const STORAGE_KEYS = {
  CURRENT_USER: 'upskillpro_current_user_v1',
  USERS: 'upskillpro_users_v1',
  PLANS: 'upskillpro_plans_v1',
  PAYMENTS: 'upskillpro_payments_v1',
  ATTEMPTS: 'upskillpro_attempts_v1',
  NOTIFICATIONS: 'upskillpro_notifications_v1',
  TEMP_NOTICE: 'upskillpro_temp_notice_v1',
  TEMP_NOTICE_DISMISSED: 'upskillpro_temp_notice_dismissed_v1',
  SETTINGS: 'upskillpro_settings_v1',
  AUDIT_LOGS: 'upskillpro_audit_logs_v1',
  THEME: 'upskillpro_theme_mode_v1',
  VOICE_ACCENT: 'upskillpro_voice_accent_v1',
  QUESTIONS_SPEAKING: 'upskillpro_questions_spk_v1',
  QUESTIONS_READING: 'upskillpro_questions_rdg_v1',
  QUESTIONS_LISTENING: 'upskillpro_questions_lst_v1',
  QUESTIONS_WRITING: 'upskillpro_questions_wrt_v1',
};

// Safe getItem with fallback
function getStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // Asynchronously dispatch event so it never triggers synchronous setState during another component's render
    setTimeout(() => {
      window.dispatchEvent(new Event('upskillpro_storage_changed'));
    }, 0);
  } catch (err) {
    console.error(`Error writing ${key} to storage:`, err);
  }
}

// ----------------------------------------------------------------------
// INITIALIZATION
// ----------------------------------------------------------------------
export function initializeStorageIfNeeded(): void {
  // Purge all candidates from storage so only admin accounts remain
  try {
    const storedUsers = getStored<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const adminUsers = storedUsers
      .filter(u => u.role === 'admin')
      .map(u =>
        (u.id === 'user_admin_dipen' || u.email === 'dipentmg4676@gmail.com') && u.dob === '1999-05-15'
          ? { ...u, dob: '1998-11-25' }
          : u
      );
    const finalUsers = adminUsers.length > 0 ? adminUsers : INITIAL_USERS;
    setStored(STORAGE_KEYS.USERS, finalUsers);
  } catch {
    setStored(STORAGE_KEYS.USERS, INITIAL_USERS);
  }

  // If current logged-in user in session is a candidate, log them out
  try {
    const currUser = getStored<User | null>(STORAGE_KEYS.CURRENT_USER, null);
    if (currUser && currUser.role !== 'admin') {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  } catch {
    // ignore
  }

  // Reset My Reports (all test attempts cleared to fresh 0 condition)
  setStored(STORAGE_KEYS.ATTEMPTS, []);

  // Reset payments (candidate payments cleared)
  setStored(STORAGE_KEYS.PAYMENTS, []);

  // Always keep canonical plans (durations & prices) synchronized
  setStored(STORAGE_KEYS.PLANS, INITIAL_PLANS);
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    setStored(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    setStored(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.TEMP_NOTICE)) {
    setStored(STORAGE_KEYS.TEMP_NOTICE, INITIAL_TEMPORARY_NOTICE);
  }
  if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
    setStored(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  }
  // Ensure all questions for Speaking, Reading, Listening, and Writing are in localStorage
  const storedSpk = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_SPEAKING, []);
  if (storedSpk.length < INITIAL_SPEAKING_QUESTIONS.length) {
    const existingIds = new Set(storedSpk.map(q => q.id));
    const missing = INITIAL_SPEAKING_QUESTIONS.filter(q => !existingIds.has(q.id));
    setStored(STORAGE_KEYS.QUESTIONS_SPEAKING, [...storedSpk, ...missing]);
  }

  // Ensure all 20 sets of Reading, Listening, and Writing questions are in localStorage
  const storedRdg = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_READING, []);
  if (storedRdg.length < INITIAL_READING_QUESTIONS.length) {
    const existingIds = new Set(storedRdg.map(q => q.id));
    const missing = INITIAL_READING_QUESTIONS.filter(q => !existingIds.has(q.id));
    setStored(STORAGE_KEYS.QUESTIONS_READING, [...storedRdg, ...missing]);
  }

  const storedLst = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_LISTENING, []);
  if (storedLst.length < INITIAL_LISTENING_QUESTIONS.length) {
    const existingIds = new Set(storedLst.map(q => q.id));
    const missing = INITIAL_LISTENING_QUESTIONS.filter(q => !existingIds.has(q.id));
    setStored(STORAGE_KEYS.QUESTIONS_LISTENING, [...storedLst, ...missing]);
  }

  const storedWrt = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_WRITING, []);
  if (storedWrt.length < INITIAL_WRITING_QUESTIONS.length) {
    const existingIds = new Set(storedWrt.map(q => q.id));
    const missing = INITIAL_WRITING_QUESTIONS.filter(q => !existingIds.has(q.id));
    setStored(STORAGE_KEYS.QUESTIONS_WRITING, [...storedWrt, ...missing]);
  }

  // Webpage start requires candidate / admin sign-in to get access
  // Do not default to Daya Rai or pre-authenticate
}

// ----------------------------------------------------------------------
// AUDIT LOGGING
// ----------------------------------------------------------------------
export function logAuditEvent(action: string, performedBy: string, details: string, metadata?: Record<string, any>): void {
  const logs = getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  const newLog: AuditLog = {
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    action,
    performedBy,
    details,
    timestamp: new Date().toISOString(),
    metadata
  };
  setStored(STORAGE_KEYS.AUDIT_LOGS, [newLog, ...logs]);
}

export function getAuditLogs(): AuditLog[] {
  return getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
}

// ----------------------------------------------------------------------
// USER & AUTH
// ----------------------------------------------------------------------
export function getCurrentUser(): User | null {
  return getStored<User | null>(STORAGE_KEYS.CURRENT_USER, null);
}

export function setCurrentUser(user: User | null): void {
  setStored(STORAGE_KEYS.CURRENT_USER, user);
}

export function getAllUsers(): User[] {
  const users = getStored<User[]>(STORAGE_KEYS.USERS, []);
  return users.map(u => {
    const copy = { ...u };
    if (!copy.joinedDate) {
      copy.joinedDate = copy.createdAt ? copy.createdAt.substring(0, 10) : '2026-02-15';
    }
    if (!copy.passwordRaw) {
      copy.passwordRaw = copy.role === 'admin' ? 'Upgrade2B1' : `Candidate@${copy.dob ? copy.dob.substring(0, 4) : '2026'}`;
    }
    if (!copy.passwordHash) {
      const pseudoSalt = (copy.email + 'salt_upskill_b1').split('').reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1000000007, 7);
      copy.passwordHash = `$2b$12$${Math.abs(pseudoSalt).toString(36).padEnd(12, 'x')}${Math.abs(pseudoSalt * 7).toString(36).padEnd(16, 'z')}`;
    }
    return copy;
  });
}

export function updateUser(updated: User, performedBy: string = 'Dipen Tamang'): void {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === updated.id);
  if (idx !== -1) {
    users[idx] = updated;
  } else {
    users.push(updated);
  }
  setStored(STORAGE_KEYS.USERS, users);
  const curr = getCurrentUser();
  if (curr && curr.id === updated.id) {
    setCurrentUser(updated);
  }
  // Sync with live server API
  try {
    fetch(`/api/users/${updated.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    }).catch(() => {});
  } catch {}
  logAuditEvent('USER_UPDATE', performedBy, `Updated details for ${updated.name} (${updated.email})`);
}

export function deleteUser(userId: string, performedBy: string = 'Dipen Tamang'): boolean {
  const users = getAllUsers();
  const target = users.find(u => u.id === userId);

  // Protect administrator account from deletion
  if (target && (target.email === 'dipentmg4676@gmail.com' || target.role === 'admin')) {
    return false;
  }

  const updatedUsers = users.filter(u => u.id !== userId);
  setStored(STORAGE_KEYS.USERS, updatedUsers);

  // If deleted candidate was logged in, log out
  const curr = getCurrentUser();
  if (curr && curr.id === userId) {
    setCurrentUser(null);
  }

  // Remove candidate's attempts and payment records
  const attempts = getAllAttempts().filter(a => a.candidateId !== userId);
  setStored(STORAGE_KEYS.ATTEMPTS, attempts);

  const payments = getAllPayments().filter(p => p.candidateId !== userId);
  setStored(STORAGE_KEYS.PAYMENTS, payments);

  // Sync deletion with live server API
  try {
    fetch(`/api/users/${userId}`, { method: 'DELETE' }).catch(() => {});
  } catch {}

  logAuditEvent('USER_DELETE', performedBy, `Deleted candidate account: ${target ? target.name + ' (' + target.email + ')' : userId}`);
  return true;
}

export function expireUserPlan(userId: string): void {
  const users = getAllUsers();
  const u = users.find(x => x.id === userId);
  if (u && u.planStatus === 'active') {
    u.planStatus = 'expired';
    setStored(STORAGE_KEYS.USERS, users);
    const curr = getCurrentUser();
    if (curr && curr.id === userId) {
      curr.planStatus = 'expired';
      setCurrentUser(curr);
    }
    try {
      fetch(`/api/users/${userId}/deactivate-plan`, { method: 'POST' }).catch(() => {});
    } catch {
      // offline fallback
    }
    logAuditEvent('PLAN_EXPIRED', u.name, `Active plan countdown finished for ${u.name}. Plan automatically transitioned to unactive.`);
  }
}

export function matchUserByEmailOrPhone(u: User, input: string): boolean {
  const cleanInput = input.trim();
  const cleanLower = cleanInput.toLowerCase();
  if (u.email && u.email.trim().toLowerCase() === cleanLower) return true;
  if (u.phone) {
    const uPhoneClean = u.phone.trim();
    if (uPhoneClean === cleanInput) return true;
    const inputDigits = cleanInput.replace(/\D/g, '').slice(-10);
    const uPhoneDigits = u.phone.replace(/\D/g, '').slice(-10);
    if (inputDigits.length >= 7 && uPhoneDigits.length >= 7 && uPhoneDigits === inputDigits) {
      return true;
    }
  }
  return false;
}

export function loginUser(emailOrPhone: string, passwordInput?: string): { success: boolean; user?: User; message?: string } {
  const users = getAllUsers();
  const found = users.find(u => matchUserByEmailOrPhone(u, emailOrPhone));

  if (!found) {
    return { success: false, message: 'Account not found. Please check your credentials or create an account.' };
  }

  if (passwordInput && passwordInput.trim()) {
    const expected = found.passwordRaw || (found as any).password || (found.role === 'admin' ? 'Upgrade2B1' : `Candidate@${found.dob ? found.dob.substring(0, 4) : '2026'}`);
    if (expected && expected !== passwordInput.trim()) {
      return { success: false, message: 'Invalid password. Please check your credentials and try again.' };
    }
  }

  setCurrentUser(found);
  logAuditEvent('LOGIN', found.name, `User signed in: ${found.email}`);
  return { success: true, user: found };
}

export async function loginUserAsync(emailOrPhone: string, passwordInput: string): Promise<{ success: boolean; user?: User; message?: string }> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrPhone, password: passwordInput })
    });
    const data = await res.json();
    if (data.success && data.user) {
      const users = getAllUsers();
      const idx = users.findIndex(u => u.id === data.user.id || u.email.toLowerCase() === data.user.email.toLowerCase());
      if (idx !== -1) {
        users[idx] = data.user;
      } else {
        users.push(data.user);
      }
      setStored(STORAGE_KEYS.USERS, users);
      setCurrentUser(data.user);
      logAuditEvent('LOGIN', data.user.name, `User signed in live: ${data.user.email}`);
      return { success: true, user: data.user };
    } else if (res.status === 401) {
      return { success: false, message: data.message || 'Invalid password. Please check your credentials and try again.' };
    }
  } catch {
    // network fallback to local storage
  }

  return loginUser(emailOrPhone, passwordInput);
}

export function registerUser(data: {
  name: string;
  dob: string;
  phone: string;
  email: string;
  password?: string;
  profilePhoto?: string;
}): { success: boolean; user?: User; message?: string } {
  // Validate email domain and phone format via standard validation rules
  const validation = validateSignupForm({ email: data.email, phone: data.phone });
  if (!validation.isValid) {
    const errorMsg = validation.errors.email || validation.errors.phone || 'Invalid registration details.';
    return { success: false, message: errorMsg };
  }

  // 18+ eligibility check
  const birthYear = new Date(data.dob).getFullYear();
  const currentYear = new Date().getFullYear();
  const age = currentYear - birthYear;

  if (isNaN(age) || age < 18) {
    return {
      success: false,
      message: 'Per Terms & Conditions, candidates must be at least 18 years of age to register for Upskill Pro.'
    };
  }

  const users = getAllUsers();
  const cleanPhone = data.phone.trim();
  const cleanEmail = data.email.trim().toLowerCase();

  // Prevent duplicate phone number
  const existingPhone = users.find(u => u.phone && u.phone.trim() === cleanPhone);
  if (existingPhone) {
    return {
      success: false,
      message: 'This phone number is already registered to an existing account.'
    };
  }

  // Prevent duplicate email
  const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    return { success: false, message: 'This email address is already registered.' };
  }

  const rawPassword = data.password && data.password.trim() ? data.password.trim() : `Upskill@${birthYear || '2026'}`;
  const pseudoSalt = (data.email + 'salt_upskill_b1').split('').reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1000000007, 7);
  const hash = `$2b$12$${Math.abs(pseudoSalt).toString(36).padEnd(12, 'x')}${Math.abs(pseudoSalt * 7).toString(36).padEnd(16, 'z')}`;
  const today = new Date().toISOString().substring(0, 10);

  const newUser: User = {
    id: 'user_' + Date.now(),
    name: data.name.trim(),
    dob: data.dob,
    phone: data.phone.trim(),
    email: data.email.trim().toLowerCase(),
    profilePhoto: data.profilePhoto,
    role: 'candidate',
    createdAt: new Date().toISOString(),
    joinedDate: today,
    passwordRaw: rawPassword,
    passwordHash: hash,
    planStatus: 'none',
  };

  users.push(newUser);
  setStored(STORAGE_KEYS.USERS, users);
  setCurrentUser(newUser);
  logAuditEvent('SIGNUP', newUser.name, `New candidate account registered: ${newUser.name} (${newUser.email})`);

  return { success: true, user: newUser };
}

// ----------------------------------------------------------------------
// PLANS & REMAINING TIME ENGINE
// ----------------------------------------------------------------------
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

export function getAllPlans(): PlanOption[] {
  return getStored<PlanOption[]>(STORAGE_KEYS.PLANS, INITIAL_PLANS);
}

export function updatePlan(updatedPlan: PlanOption, performedBy: string): void {
  const plans = getAllPlans();
  const idx = plans.findIndex(p => p.id === updatedPlan.id);
  if (idx !== -1) {
    plans[idx] = updatedPlan;
    setStored(STORAGE_KEYS.PLANS, plans);
    logAuditEvent('PLAN_UPDATE', performedBy, `Updated plan ${updatedPlan.name} (${updatedPlan.durationDays} days) - NRS ${updatedPlan.priceNpr}`);
  }
}

/**
 * Resolve canonical plan key ('single' | 'full' | 'exam_focus') from a user's active plan ID and name.
 */
export function resolveUserPlanKey(user: User | null): PlanKey {
  if (!user) return 'full';
  const idLower = (user.activePlanId || '').toLowerCase();
  const nameLower = (user.activePlanName || '').toLowerCase();
  if (idLower.includes('single') || nameLower.includes('single') || nameLower.includes('vip room')) {
    return 'single';
  }
  if (idLower.includes('exam_focus') || nameLower.includes('exam focus')) {
    return 'exam_focus';
  }
  return 'full';
}

/**
 * Server-authoritative remaining time calculation.
 * Ensures client system clock and stale expiry timestamps cannot bypass admin planStatus.
 */
export function getPlanRemainingTime(user: User | null): {
  active: boolean;
  expired: boolean;
  remainingSeconds: number;
  formatted: string;
} {
  if (!user) {
    return { active: false, expired: true, remainingSeconds: 0, formatted: '00d 00h 00m 00s' };
  }

  if (user.role === 'admin') {
    return { active: true, expired: false, remainingSeconds: 31536000, formatted: '365d Active' };
  }

  if (user.planStatus !== 'active') {
    if (user.planStatus === 'pending_verification') {
      return { active: false, expired: false, remainingSeconds: 0, formatted: 'Verification Pending' };
    }
    if (user.planStatus === 'expired') {
      return { active: false, expired: true, remainingSeconds: 0, formatted: 'Expired' };
    }
    return { active: false, expired: true, remainingSeconds: 0, formatted: '00d 00h 00m 00s' };
  }

  if (!user.planExpiresAt) {
    return { active: false, expired: true, remainingSeconds: 0, formatted: '00d 00h 00m 00s' };
  }

  const expiresTime = new Date(user.planExpiresAt).getTime();
  const now = Date.now();
  const diffMs = expiresTime - now;

  if (diffMs <= 0) {
    return { active: false, expired: true, remainingSeconds: 0, formatted: 'Expired' };
  }

  // User has active remaining time to finish
  const totalSeconds = Math.ceil(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');
  const formatted = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

  return {
    active: true,
    expired: false,
    remainingSeconds: totalSeconds,
    formatted
  };
}

// ----------------------------------------------------------------------
// PAYMENTS & DISCOUNTS
// ----------------------------------------------------------------------
// PAYMENTS & DISCOUNTS
// ----------------------------------------------------------------------
export function getAllPayments(): PaymentRecord[] {
  const payments = getStored<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  return payments.map(p => ({
    ...p,
    addedAmount: p.addedAmount ?? (p.upgradeAmount ?? 0),
    actionType: p.actionType || (p.planName?.toLowerCase().includes('upgrade') ? 'upgrade' : p.planName?.toLowerCase().includes('extend') ? 'extend' : 'new_plan')
  }));
}

export function deletePaymentRecord(paymentId: string, performedBy: string = 'Dipen Tamang'): void {
  const payments = getAllPayments();
  const target = payments.find(p => p.id === paymentId);
  const updated = payments.filter(p => p.id !== paymentId);
  setStored(STORAGE_KEYS.PAYMENTS, updated);
  try {
    fetch(`/api/payments/${paymentId}`, { method: 'DELETE' }).catch(() => {});
  } catch {}
  logAuditEvent(
    'PAYMENT_DELETED',
    performedBy,
    `Deleted payment record ${paymentId} (${target ? target.candidateName + ' - ' + target.transactionReference : ''})`
  );
}

export function createPayment(params: {
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  planId: string;
  planKey: PlanKey;
  planName: string;
  durationDays: number;
  originalPrice: number;
  applyDiscount20?: boolean;
  applyPromo10NextPlan?: boolean;
  addedAmount?: number;
  upgradeAmount?: number;
  actionType?: 'new_plan' | 'upgrade' | 'extend';
  transactionReference: string;
  paymentProofUrl?: string;
}): PaymentRecord {
  let discountPercent = 0;
  if (params.applyDiscount20) {
    discountPercent = 20;
  } else if (params.applyPromo10NextPlan) {
    discountPercent = 10;
  }

  const discountAmount = Math.round((params.originalPrice * discountPercent) / 100);
  const finalPrice = params.originalPrice - discountAmount;
  const canonicalDays = resolveCanonicalPlanDays(params.planId, params.originalPrice, params.durationDays);

  const record: PaymentRecord = {
    id: 'pay_' + Date.now(),
    candidateId: params.candidateId,
    candidateName: params.candidateName,
    candidateEmail: params.candidateEmail,
    candidatePhone: params.candidatePhone,
    planId: params.planId,
    planKey: params.planKey,
    planName: params.planName,
    durationDays: canonicalDays,
    originalPrice: params.originalPrice,
    discountPercent,
    discountAmount,
    finalPrice,
    addedAmount: params.addedAmount ?? (params.upgradeAmount ?? 0),
    upgradeAmount: params.upgradeAmount,
    actionType: params.actionType || 'new_plan',
    transactionReference: params.transactionReference,
    paymentProofUrl: params.paymentProofUrl,
    status: 'pending',
    submittedAt: new Date().toISOString()
  };

  const payments = getAllPayments();
  payments.unshift(record);
  setStored(STORAGE_KEYS.PAYMENTS, payments);

  // Submit payment live to server API so Admin anywhere receives it in real-time
  try {
    fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: record.id,
        candidateId: params.candidateId,
        candidateName: params.candidateName,
        candidateEmail: params.candidateEmail,
        candidatePhone: params.candidatePhone,
        planId: params.planId,
        planKey: params.planKey,
        planName: params.planName,
        durationDays: canonicalDays,
        originalPrice: params.originalPrice,
        discountPercent,
        finalPrice,
        actionType: record.actionType,
        transactionReference: params.transactionReference,
        paymentProofUrl: params.paymentProofUrl
      })
    }).catch(() => {});
  } catch {}

  // Update user state to pending_verification unless they already have an active unexpired plan being upgraded/extended
  const users = getAllUsers();
  const u = users.find(x => x.id === params.candidateId);
  if (u) {
    const currentExpiry = u.planExpiresAt ? new Date(u.planExpiresAt).getTime() : 0;
    const hasRemaining = u.planStatus === 'active' && currentExpiry > Date.now();
    if (!hasRemaining) {
      u.planStatus = 'pending_verification';
      u.activePlanId = params.planId;
      u.activePlanName = params.planName;
      u.planDurationDays = canonicalDays;
      u.pendingPlanId = params.planId;
      u.pendingPlanName = params.planName;
    } else {
      // Candidate has active remaining time to finish; preserve active access while upgrade/extend is pending
      u.pendingPlanId = params.planId;
      u.pendingPlanName = params.planName;
    }
    updateUser(u, 'System');
  }

  logAuditEvent(
    'PAYMENT_SUBMITTED',
    params.candidateName,
    `Submitted payment ref ${params.transactionReference} for ${params.planName}. NRS ${finalPrice}`
  );

  return record;
}

export function verifyPaymentAction(paymentId: string, verify: boolean, reviewer: string, adminNote?: string): void {
  const payments = getAllPayments();
  const existing = payments.find(x => x.id === paymentId);
  let p: PaymentRecord;
  if (existing) {
    p = existing;
  } else {
    p = {
      id: paymentId,
      candidateId: '',
      candidateName: 'Candidate',
      candidateEmail: '',
      candidatePhone: '',
      planId: 'plan_full_15',
      planKey: 'full',
      planName: 'Full Plan (With Offers)',
      originalPrice: 1000,
      discountPercent: 0,
      discountAmount: 0,
      finalPrice: 1000,
      durationDays: 15,
      transactionReference: '',
      status: verify ? 'verified' : 'rejected',
      submittedAt: new Date().toISOString()
    };
    payments.unshift(p);
  }

  p.status = verify ? 'verified' : 'rejected';
  p.reviewedAt = new Date().toISOString();
  p.reviewer = reviewer;
  if (adminNote) p.adminNote = adminNote;
  setStored(STORAGE_KEYS.PAYMENTS, payments);

  // Update User active plan
  const users = getAllUsers();
  let u = users.find(x => x.id === p.candidateId);
  if (!u && p.candidateEmail) {
    u = users.find(x => x.email.toLowerCase() === p.candidateEmail.toLowerCase());
  }
  if (!u && p.candidatePhone) {
    const pDigits = p.candidatePhone.replace(/\D/g, '').slice(-10);
    u = users.find(x => x.phone && x.phone.replace(/\D/g, '').slice(-10) === pDigits);
  }

  if (u) {
    if (verify) {
      const currentExpiry = u.planExpiresAt ? new Date(u.planExpiresAt).getTime() : 0;
      const now = Date.now();
      const shouldExtend =
        u.planStatus === 'active' &&
        currentExpiry > now &&
        (p.actionType === 'extend' || p.actionType === 'upgrade');
      const baseTime = shouldExtend ? currentExpiry : now;
      const extraDays = resolveCanonicalPlanDays(p.planId, p.originalPrice, p.durationDays);
      p.durationDays = extraDays;
      const newExpiry = new Date(baseTime + extraDays * 24 * 3600 * 1000);

      u.planStatus = 'active';
      u.activePlanId = p.planId;
      u.activePlanName = p.planName;
      u.planExpiresAt = newExpiry.toISOString();
      u.planDurationDays = shouldExtend ? (u.planDurationDays || 0) + extraDays : extraDays;
      delete u.pendingPlanId;
      delete u.pendingPlanName;

      // If candidate finished full plan, they become eligible for 10% next plan discount
      if (p.planKey === 'full' || p.planKey === 'exam_focus') {
        u.nextPlanDiscount10Eligible = true;
      }
    } else {
      // If payment rejected, preserve active status only if they genuinely had an active unexpired plan
      const currentExpiry = u.planExpiresAt ? new Date(u.planExpiresAt).getTime() : 0;
      if (u.planStatus === 'active' && currentExpiry > Date.now()) {
        u.planStatus = 'active';
      } else if (u.planStatus === 'pending_verification') {
        u.planStatus = 'none';
      }
      delete u.pendingPlanId;
      delete u.pendingPlanName;
    }
    updateUser(u, reviewer);
  }

  // Live synchronization with server verify endpoint
  try {
    fetch(`/api/payments/${paymentId}/verify`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: verify ? 'verified' : 'rejected',
        rejectionReason: adminNote,
        verifiedBy: reviewer
      })
    }).catch(() => {});
  } catch {}

  logAuditEvent(
    verify ? 'PAYMENT_VERIFIED' : 'PAYMENT_REJECTED',
    reviewer,
    `${verify ? 'Approved' : 'Rejected'} payment ID ${paymentId} for ${p.candidateName}. Extra time added: ${p.durationDays} days. Note: ${adminNote || 'None'}`
  );
}

// ----------------------------------------------------------------------
// QUESTION BANKS & QUEST
// ----------------------------------------------------------------------
export function getQuestionsBySkill(skill: SkillType): QuestionItem[] {
  switch (skill) {
    case 'speaking': {
      const stored = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_SPEAKING, INITIAL_SPEAKING_QUESTIONS);
      if (stored.length < INITIAL_SPEAKING_QUESTIONS.length) {
        const existingIds = new Set(stored.map(q => q.id));
        const missing = INITIAL_SPEAKING_QUESTIONS.filter(q => !existingIds.has(q.id));
        const merged = [...stored, ...missing];
        setStored(STORAGE_KEYS.QUESTIONS_SPEAKING, merged);
        return merged;
      }
      return stored;
    }
    case 'reading': {
      const stored = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_READING, INITIAL_READING_QUESTIONS);
      if (stored.length < INITIAL_READING_QUESTIONS.length) {
        const existingIds = new Set(stored.map(q => q.id));
        const missing = INITIAL_READING_QUESTIONS.filter(q => !existingIds.has(q.id));
        const merged = [...stored, ...missing];
        setStored(STORAGE_KEYS.QUESTIONS_READING, merged);
        return merged;
      }
      return stored;
    }
    case 'listening': {
      const stored = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_LISTENING, INITIAL_LISTENING_QUESTIONS);
      if (stored.length < INITIAL_LISTENING_QUESTIONS.length) {
        const existingIds = new Set(stored.map(q => q.id));
        const missing = INITIAL_LISTENING_QUESTIONS.filter(q => !existingIds.has(q.id));
        const merged = [...stored, ...missing];
        setStored(STORAGE_KEYS.QUESTIONS_LISTENING, merged);
        return merged;
      }
      return stored;
    }
    case 'writing': {
      const stored = getStored<QuestionItem[]>(STORAGE_KEYS.QUESTIONS_WRITING, INITIAL_WRITING_QUESTIONS);
      if (stored.length < INITIAL_WRITING_QUESTIONS.length) {
        const existingIds = new Set(stored.map(q => q.id));
        const missing = INITIAL_WRITING_QUESTIONS.filter(q => !existingIds.has(q.id));
        const merged = [...stored, ...missing];
        setStored(STORAGE_KEYS.QUESTIONS_WRITING, merged);
        return merged;
      }
      return stored;
    }
  }
}

export function saveQuestionItem(item: QuestionItem, performedBy: string): void {
  const list = getQuestionsBySkill(item.skill);
  const idx = list.findIndex(q => q.id === item.id);
  item.lastModifiedBy = performedBy;
  item.lastModifiedAt = new Date().toISOString();

  if (idx !== -1) {
    list[idx] = item;
    logAuditEvent('QUESTION_UPDATE', performedBy, `Updated ${item.skill} Part ${item.part} Q${item.questionNumber}`);
  } else {
    list.push(item);
    logAuditEvent('QUESTION_CREATE', performedBy, `Created ${item.skill} Part ${item.part} Q${item.questionNumber}`);
  }

  saveQuestionsBySkill(item.skill, list);
}

export function deleteQuestionItem(id: string, skill: SkillType, performedBy: string): void {
  const list = getQuestionsBySkill(skill);
  const filtered = list.filter(q => q.id !== id);
  saveQuestionsBySkill(skill, filtered);
  logAuditEvent('QUESTION_DELETE', performedBy, `Deleted question ID ${id} from ${skill}`);
}

export function toggleQuestStatus(id: string, skill: SkillType, performedBy: string): boolean {
  const list = getQuestionsBySkill(skill);
  const q = list.find(x => x.id === id);
  if (!q) return false;
  q.inQuest = !q.inQuest;
  saveQuestionsBySkill(skill, list);
  logAuditEvent(
    'QUEST_TOGGLE',
    performedBy,
    `${q.inQuest ? 'Sent to' : 'Removed from'} Quest: ${skill} Part ${q.part} Q${q.questionNumber}`
  );
  return q.inQuest;
}

export function clearQuestPool(skill: SkillType, performedBy: string): void {
  const list = getQuestionsBySkill(skill);
  list.forEach(q => { q.inQuest = false; });
  saveQuestionsBySkill(skill, list);
  logAuditEvent('QUEST_CLEAR', performedBy, `Cleared all questions from Quest pool for ${skill}`);
}

function saveQuestionsBySkill(skill: SkillType, list: QuestionItem[]): void {
  switch (skill) {
    case 'speaking':
      setStored(STORAGE_KEYS.QUESTIONS_SPEAKING, list);
      break;
    case 'reading':
      setStored(STORAGE_KEYS.QUESTIONS_READING, list);
      break;
    case 'listening':
      setStored(STORAGE_KEYS.QUESTIONS_LISTENING, list);
      break;
    case 'writing':
      setStored(STORAGE_KEYS.QUESTIONS_WRITING, list);
      break;
  }
}

/**
 * SNAPSHOT SELECTION:
 * Practice tests: NEVER randomized. Must match demonstration standard exactly.
 * Paid assessments: Randomized from active & Quest pool, EXCEPT Speaking Part 1 which is always fixed (4 questions).
 */
export function getTestQuestionsSnapshot(skill: SkillType, isPractice: boolean): QuestionItem[] {
  const all = getQuestionsBySkill(skill).filter(q => q.active);

  if (isPractice) {
    if (skill === 'speaking') {
      // Speaking practice test takes canonical items: Part 1 (4 questions), Part 2 (Q1-4), Part 3 (Q1-4), Part 4 (Q1-4), Part 5 (Q1)
      return all.filter(q =>
        (q.part === 1 && q.questionNumber <= 4) ||
        (q.part === 2 && q.questionNumber <= 4) ||
        (q.part === 3 && q.questionNumber <= 4) ||
        (q.part === 4 && q.questionNumber <= 4) ||
        (q.part === 5 && q.questionNumber === 1)
      ).sort((a, b) => {
        if (a.part !== b.part) return a.part - b.part;
        return a.questionNumber - b.questionNumber;
      });
    }

    // Return canonical Set 1 in exact deterministic order
    return all.filter(q => q.setNumber === 1).sort((a, b) => {
      if (a.part !== b.part) return a.part - b.part;
      return a.questionNumber - b.questionNumber;
    });
  }

  // Active paid assessment:
  // Randomize from Quest pool in each part, except Speaking Part 1
  const questPool = all.filter(q => q.inQuest);
  const poolToUse = questPool.length > 0 ? questPool : all; // fallback if quest empty

  const parts = Array.from(new Set(poolToUse.map(q => q.part))).sort((a, b) => a - b);
  const selected: QuestionItem[] = [];

  for (const partNum of parts) {
    const partQuestions = poolToUse.filter(q => q.part === partNum);
    if (skill === 'speaking' && partNum === 1) {
      // Rule: Speaking Part 1 is ALWAYS fixed (only 4 questions)
      selected.push(...partQuestions.sort((a, b) => a.questionNumber - b.questionNumber).slice(0, 4));
    } else {
      // Other Parts are NOT fixed - randomized through Quest pool for paid plan active candidates
      const shuffled = [...partQuestions].sort(() => 0.5 - Math.random());
      // Pick matching count (4 for reading/listening, 4 for speaking p2/p3/p4, 1 for p5, 1 for writing)
      const count = (skill === 'writing' || (skill === 'speaking' && partNum === 5)) ? 1 : 4;
      selected.push(...shuffled.slice(0, count));
    }
  }

  return selected;
}

// ----------------------------------------------------------------------
// TEST ATTEMPTS & PROGRESS ANALYTICS
// ----------------------------------------------------------------------
export function getAllAttempts(): TestAttempt[] {
  return getStored<TestAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
}

export function saveAttempt(attempt: TestAttempt): void {
  const list = getAllAttempts();
  const idx = list.findIndex(a => a.id === attempt.id);
  if (idx !== -1) {
    list[idx] = attempt;
  } else {
    list.unshift(attempt);
  }
  setStored(STORAGE_KEYS.ATTEMPTS, list);
  logAuditEvent(
    'TEST_SUBMISSION',
    attempt.candidateName,
    `Submitted ${attempt.isPractice ? 'Practice Test' : 'Assessment'}: Score ${attempt.scoreOutOf56 || 0}/56, Level ${attempt.overallCefrLevel || 'A2'}`
  );
}

export function setAllAttempts(attempts: TestAttempt[]): void {
  setStored(STORAGE_KEYS.ATTEMPTS, attempts);
  window.dispatchEvent(new Event('upskillpro_storage_changed'));
}

export function deleteAttempt(id: string, performedBy: string): void {
  const list = getAllAttempts();
  const filtered = list.filter(a => a.id !== id);
  setStored(STORAGE_KEYS.ATTEMPTS, filtered);
  logAuditEvent('TEST_DELETED', performedBy, `Deleted evaluation record ID ${id}`);
}

export function resetPracticeAttempts(candidateId?: string, performedBy: string = 'Candidate'): void {
  const list = getAllAttempts();
  const filtered = list.filter(a => {
    // Keep paid assessment attempts
    if (!a.isPractice) return true;
    // Clear practice attempts so test starts completely fresh from beginning
    return false;
  });
  setStored(STORAGE_KEYS.ATTEMPTS, filtered);
  logAuditEvent('PRACTICE_RESET', performedBy, 'Reset practice test attempts to start fresh from beginning (0/5 and 0/2 Complete)');
  window.dispatchEvent(new Event('upskillpro_storage_changed'));
}

export function resetPaidPlanSession(candidateId?: string, performedBy: string = 'Candidate'): void {
  const list = getAllAttempts();
  const updated = list.map(a => {
    // Archive active paid assessment attempts so active session auto-resets to start fresh from beginning
    if (!a.isPractice && (!candidateId || a.candidateId === candidateId)) {
      return { ...a, archived: true };
    }
    return a;
  });
  setStored(STORAGE_KEYS.ATTEMPTS, updated);
  logAuditEvent('PAID_PLAN_RESET', performedBy, 'Auto-reset paid plan session to start fresh from beginning (0/5 and 0/2 Complete)');
  window.dispatchEvent(new Event('upskillpro_storage_changed'));
}

export function getActivePaidSessionAttempts(candidateId?: string): TestAttempt[] {
  const list = getAllAttempts();
  return list.filter(a => !a.isPractice && !a.archived && (!candidateId || a.candidateId === candidateId));
}

export function deleteTaskEvaluation(attemptId: string, taskKey: string, performedBy: string): void {
  const list = getAllAttempts();
  const att = list.find(a => a.id === attemptId);
  if (att && att.evaluations && att.evaluations[taskKey]) {
    delete att.evaluations[taskKey];
    setStored(STORAGE_KEYS.ATTEMPTS, list);
    logAuditEvent('TASK_EVALUATION_DELETED', performedBy, `Deleted task evaluation ${taskKey} for attempt ID ${attemptId}`);
  }
}

export function getProgressStatsForCandidate(candidateId: string, planKey?: PlanKey): {
  b1Count: number;
  a2Count: number;
  a1Count: number;
  cancelledCount: number;
  totalTests: number;
} {
  const attempts = getAllAttempts().filter(a => a.candidateId === candidateId);
  const filtered = planKey ? attempts.filter(a => a.planKey === planKey) : attempts;

  let b1Count = 0;
  let a2Count = 0;
  let a1Count = 0;
  let cancelledCount = 0;

  for (const att of filtered) {
    if (att.status === 'cancelled') {
      cancelledCount++;
    } else if (att.overallCefrLevel === 'B1') {
      b1Count++;
    } else if (att.overallCefrLevel === 'A2') {
      a2Count++;
    } else if (att.overallCefrLevel === 'A1') {
      a1Count++;
    }
  }

  return {
    b1Count,
    a2Count,
    a1Count,
    cancelledCount,
    totalTests: filtered.length
  };
}

// ----------------------------------------------------------------------
// NOTICES & NOTIFICATIONS
// ----------------------------------------------------------------------
export function getNotifications(): PublicNotification[] {
  return getStored<PublicNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}

export function saveNotification(notif: PublicNotification, performedBy: string): void {
  const list = getNotifications();
  const idx = list.findIndex(n => n.id === notif.id);
  if (idx !== -1) {
    list[idx] = notif;
  } else {
    list.unshift(notif);
  }
  setStored(STORAGE_KEYS.NOTIFICATIONS, list);
  logAuditEvent('NOTIFICATION_SAVED', performedBy, `Updated public notice: ${notif.message.substring(0, 40)}...`);
}

export function deleteNotification(id: string, performedBy: string): void {
  const list = getNotifications();
  const target = list.find(n => n.id === id);
  const filtered = list.filter(n => n.id !== id);
  setStored(STORAGE_KEYS.NOTIFICATIONS, filtered);
  logAuditEvent('NOTIFICATION_DELETED', performedBy, `Deleted announcement: ${target ? target.message.substring(0, 40) : id}`);
}

export function getTemporaryNotice(): TemporaryNotice {
  return getStored<TemporaryNotice>(STORAGE_KEYS.TEMP_NOTICE, INITIAL_TEMPORARY_NOTICE);
}

export function saveTemporaryNotice(notice: TemporaryNotice, performedBy: string): void {
  setStored(STORAGE_KEYS.TEMP_NOTICE, notice);
  logAuditEvent('TEMP_NOTICE_UPDATE', performedBy, `Updated login temporary notice: ${notice.title}`);
}

export function isTemporaryNoticeDismissed(noticeId: string, userId: string): boolean {
  const map = getStored<Record<string, boolean>>(STORAGE_KEYS.TEMP_NOTICE_DISMISSED, {});
  return Boolean(map[`${noticeId}_${userId}`]);
}

export function dismissTemporaryNotice(noticeId: string, userId: string): void {
  const map = getStored<Record<string, boolean>>(STORAGE_KEYS.TEMP_NOTICE_DISMISSED, {});
  map[`${noticeId}_${userId}`] = true;
  setStored(STORAGE_KEYS.TEMP_NOTICE_DISMISSED, map);
}

// ----------------------------------------------------------------------
// SYSTEM SETTINGS
// ----------------------------------------------------------------------
export function getSystemSettings(): SystemSettings {
  return getStored<SystemSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
}

export function saveSystemSettings(settings: SystemSettings, performedBy: string): void {
  setStored(STORAGE_KEYS.SETTINGS, settings);
  logAuditEvent('SETTINGS_UPDATE', performedBy, 'System settings updated');
}

// ----------------------------------------------------------------------
// THEME & SOUND SETTINGS
// ----------------------------------------------------------------------
let systemThemeMediaQueryListener: ((e: MediaQueryListEvent) => void) | null = null;

export function getThemeMode(): 'light' | 'dark' | 'system' {
  return getStored<'light' | 'dark' | 'system'>(STORAGE_KEYS.THEME, 'light');
}

export function setThemeMode(mode: 'light' | 'dark' | 'system'): void {
  setStored(STORAGE_KEYS.THEME, mode);
  applyThemeToDocument(mode);
}

export function applyThemeToDocument(mode: 'light' | 'dark' | 'system'): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const root = document.documentElement;
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // Clean up existing system theme listener
  if (systemThemeMediaQueryListener) {
    mediaQuery.removeEventListener('change', systemThemeMediaQueryListener);
    systemThemeMediaQueryListener = null;
  }

  const isDark =
    mode === 'dark' ||
    (mode === 'system' && mediaQuery.matches);

  if (isDark) {
    root.classList.add('dark');
    document.body?.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    document.body?.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
    root.style.colorScheme = 'light';
  }

  // If in 'system' mode, attach live listener for OS theme shifts
  if (mode === 'system') {
    systemThemeMediaQueryListener = (e: MediaQueryListEvent) => {
      const systemDark = e.matches;
      if (systemDark) {
        root.classList.add('dark');
        document.body?.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
      } else {
        root.classList.remove('dark');
        document.body?.classList.remove('dark');
        root.setAttribute('data-theme', 'light');
        root.style.colorScheme = 'light';
      }
      window.dispatchEvent(
        new CustomEvent('upskillpro_theme_changed', {
          detail: { mode: 'system', isDark: systemDark }
        })
      );
    };
    mediaQuery.addEventListener('change', systemThemeMediaQueryListener);
  }

  window.dispatchEvent(
    new CustomEvent('upskillpro_theme_changed', {
      detail: { mode, isDark }
    })
  );
}

export function getVoiceAccent(): 'british' | 'american' {
  return getStored<'british' | 'american'>(STORAGE_KEYS.VOICE_ACCENT, 'british');
}

export function setVoiceAccent(accent: 'british' | 'american'): void {
  setStored(STORAGE_KEYS.VOICE_ACCENT, accent);
}
