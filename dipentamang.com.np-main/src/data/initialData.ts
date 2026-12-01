import {
  User,
  PlanOption,
  PaymentRecord,
  QuestionItem,
  PublicNotification,
  TemporaryNotice,
  SystemSettings,
  AuditLog,
  TestAttempt
} from '../types/index.ts';
import { SPEAKING_ALL_QUESTIONS } from './speakingQuestionBank.ts';
import { READING_SETS_1_TO_20 } from './readingQuestionBank.ts';
import { LISTENING_SETS_1_TO_20 } from './listeningQuestionBank.ts';
import { WRITING_SETS_1_TO_20 } from './writingQuestionBank.ts';

export const INITIAL_SETTINGS: SystemSettings = {
  siteName: 'Upskill Pro',
  ownerName: 'Dipen Tamang',
  contactEmail: 'upskillprostar@gmail.com',
  contactPhone: '+977 9846764676',
  primaryDomain: 'www.dipentamang.com.np',
  defaultVoiceAccent: 'british',
  // Official NIMB QR code (Nepal Investment Mega Bank)
  officialQrCodeUrl: '/assets/aistudio/IMG-20260725-WA0000_2c488cc4.jpg',
  scoreOutOf56Formula: 'Math.round((percentage / 100) * 56)',
  bioDipenTamang: `Dipen Tamang brings a driven perspective as the creator and developer of Upskill Pro ★.
Varied background includes Student of Ex-Servicemen's Trust Boarding School and Shristi Computer Institute.
Diverse professional experience includes PHE Assistant (CARDSN) and DWSS Technician (Marsyangdi RM).
Upskilling experience with a certified B1 CEFR proficiency, B1 in all four skills (Reading, Listening, Speaking & Writing) in official assessment by University of Cambridge Press & Assessment, CIIN, Nepal.`,
  speakingTimingMode: 'scoring_document',
  sourceConflictNotes: `TEST POLICY NOTICE:
1. Speaking Duration & Weight Distribution:
   - Speaking total duration is exactly 21 minutes 50 seconds across 5 parts (Part 1: 5m/3%, Part 2: 5m/4.5%, Part 3: 5m/4.5%, Part 4: 5m/6%, Part 5: 1m 50s/12%). The Readiness Workshop describes approximate candidate completion time (~12 mins), while the full assessment timing is exactly 21m 50s.
2. Result "Out of 56":
   - The Practice Test Report scores out of 56 with mathematical scaling (weightedScore% / 100) * 56 and CEFR level mapping.
3. Affiliation Disclaimer:
   - Upskill Pro is an independent practice and assessment platform developed by Dipen Tamang to prepare adult learners for CEFR A1-B1 standards. It is not officially endorsed by Cambridge University Press & Assessment unless documented authorization is granted.`,
  soundTroubleshootingGuide: `Microphone & Voice Troubleshooting:
1. If browser microphone is blocked, click the lock icon in your address bar and toggle Microphone to 'Allow'.
2. Use wired headphones with a built-in microphone for clean audio input.
3. On mobile browsers (Safari/Chrome), ensure media volume is turned on and silent mode switch is off.
4. If Web Speech recognition is unavailable in your browser, text-entry or audio fallback recording will be used automatically.`,
  antiCheatingDisclaimer: `Test Integrity & Proctoring Notice:
Protected test screens have copy-paste deterrents, full-screen focus loss detection, and timestamped audit logs. A standard web browser cannot guarantee 100% prevention of external physical camera recordings or OS screenshots. All attempts are monitored with anomaly logs and watermark identification.`
};

export const INITIAL_PLANS: PlanOption[] = [
  {
    id: 'plan_single_10',
    key: 'single',
    name: 'Single Plan (VIP Room)',
    subtitle: 'Cambridge Portal (Speaking Only)',
    category: 'Single Self-Study Solution',
    durationDays: 10,
    priceNpr: 1200,
    isPopular: false,
    skills: ['speaking'],
    features: [
      'Speaking Only (Parts 1 to 5)',
      'Real-Exam Style Timed Test',
      'AI Feedback & instant scoring',
      'B1 Level Answer Suggestions',
      'Proper Certificates upon completion',
      'Live Scoreboard rankings'
    ]
  },
  {
    id: 'plan_single_20',
    key: 'single',
    name: 'Single Plan (VIP Room)',
    subtitle: 'Cambridge Portal (Speaking Only)',
    category: 'Single Self-Study Solution',
    durationDays: 20,
    priceNpr: 2000,
    isPopular: false,
    skills: ['speaking'],
    features: [
      'Speaking Only (Parts 1 to 5)',
      'Extended 20-Day Access Window',
      'Real-Exam Style Timed Test',
      'AI Feedback & instant scoring',
      'B1 Level Answer Suggestions',
      'Proper Certificates upon completion',
      'Live Scoreboard rankings'
    ]
  },
  {
    id: 'plan_full_5',
    key: 'full',
    name: 'Full Plan (With Offers)',
    subtitle: 'Cambridge Portal (Paid Group Join)',
    category: 'The complete online learning experience',
    durationDays: 5,
    priceNpr: 1500,
    isPopular: false,
    skills: ['speaking', 'reading', 'listening', 'writing'],
    features: [
      'Everything in Cambridge Portal',
      'All 4 Skills: Reading, Listening, Speaking & Writing',
      'Randomized Exam Quest sets',
      '10% Discount on Next Full Plan',
      '20% Discount on 5 Friends Invite',
      'B1 All-Skills Recognition Certificate'
    ]
  },
  {
    id: 'plan_full_10',
    key: 'full',
    name: 'Full Plan (With Offers)',
    subtitle: 'Cambridge Portal (Paid Group Join)',
    category: 'The complete online learning experience',
    durationDays: 10,
    priceNpr: 2500,
    isPopular: true,
    skills: ['speaking', 'reading', 'listening', 'writing'],
    features: [
      'Best value for most students',
      'Everything in Cambridge Portal',
      'Reading, Listening, Speaking and Writing',
      '10% Discount on Next Full Plan',
      '20% Discount on 5 Friends Invite (Group Plan)',
      'B1 All-Skills Recognition Certificate'
    ]
  },
  {
    id: 'plan_full_15',
    key: 'full',
    name: 'Full Plan (With Offers)',
    subtitle: 'Cambridge Portal (Paid Group Join)',
    category: 'The complete online learning experience',
    durationDays: 15,
    priceNpr: 3500,
    isPopular: false,
    skills: ['speaking', 'reading', 'listening', 'writing'],
    features: [
      '15 Days Full Access',
      'Everything in Cambridge Portal',
      'Reading, Listening, Speaking and Writing',
      '10% Discount on Next Full Plan',
      '20% Discount on 5 Friends Invite (Group Plan)',
      'B1 All-Skills Recognition Certificate'
    ]
  },
  {
    id: 'plan_exam_focus_15',
    key: 'exam_focus',
    name: 'Exam Focus Plan',
    subtitle: 'Portal + Online Class',
    category: 'In-person & online learning for maximum support',
    durationDays: 15,
    priceNpr: 5000,
    isPopular: false,
    skills: ['speaking', 'reading', 'listening', 'writing'],
    features: [
      'Teacher Live Guidance & Coaching',
      'Speaking, Reading, Listening & Writing',
      '1 Full Speaking Test (Online) for newcomer per day',
      'Unlimited B1 level Answer Suggestions',
      'Personal Feedback on Test Report',
      'Paid Group + Exam Focus Join'
    ]
  }
];

export const INITIAL_USERS: User[] = [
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
    planExpiresAt: '2027-01-01T00:00:00.000Z',
  }
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [];

export const INITIAL_NOTIFICATIONS: PublicNotification[] = [
  {
    id: 'notif_1',
    type: 'announcement',
    message: 'Welcome to Upskill Pro ★! New B1 question sets added across Reading, Listening, Speaking and Writing. Test your workplace readiness today.',
    bannerVisible: true,
    published: true,
    createdAt: '2026-02-01T08:00:00.000Z'
  },
  {
    id: 'notif_2',
    type: 'offer',
    message: 'Limited Offer: Invite 5 friends to join Full Plan and receive an instant 20% discount!',
    bannerVisible: true,
    published: true,
    createdAt: '2026-02-05T09:00:00.000Z'
  }
];

export const INITIAL_TEMPORARY_NOTICE: TemporaryNotice = {
  id: 'temp_notice_1',
  title: 'Welcome to Upskill Pro Active Learn',
  message: 'Please review your microphone setup in Sound Settings before starting timed Speaking assessments. Wired headsets are strongly recommended.',
  imageUrl: '',
  active: true,
  createdAt: '2026-02-01T00:00:00.000Z'
};

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_1',
    action: 'SYSTEM_INIT',
    performedBy: 'System Engine',
    details: 'Initial question banks, weightings and blueprints seeded.',
    timestamp: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'log_2',
    action: 'PAYMENT_VERIFIED',
    performedBy: 'Dipen Tamang',
    details: 'Verified payment for Daya Rai (Full Plan 10 Days).',
    timestamp: '2026-02-10T11:00:00.000Z'
  }
];

// Test attempts initialized empty (reset condition)
export const INITIAL_TEST_ATTEMPTS: TestAttempt[] = [];

// ==========================================
// CANONICAL QUESTION BANKS
// Sourced strictly from supplied Question Banks & MP4s
// ==========================================

export const INITIAL_SPEAKING_QUESTIONS: QuestionItem[] = SPEAKING_ALL_QUESTIONS;

export const INITIAL_READING_QUESTIONS: QuestionItem[] = READING_SETS_1_TO_20;

export const INITIAL_LISTENING_QUESTIONS: QuestionItem[] = LISTENING_SETS_1_TO_20;

export const INITIAL_WRITING_QUESTIONS: QuestionItem[] = WRITING_SETS_1_TO_20;
