export type Role = 'candidate' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string; // YYYY-MM-DD
  profilePhoto?: string;
  role: Role;
  createdAt: string;
  activePlanId?: string;
  activePlanName?: string;
  planDurationDays?: number;
  planExpiresAt?: string; // ISO string
  planStatus: 'none' | 'pending_verification' | 'active' | 'expired';
  pendingPlanId?: string;
  pendingPlanName?: string;
  discount20Applied?: boolean;
  nextPlanDiscount10Eligible?: boolean;
  passwordRaw?: string;
  passwordHash?: string;
  joinedDate?: string;
}

export type PlanKey = 'single' | 'full' | 'exam_focus';

export interface PlanOption {
  id: string;
  key: PlanKey;
  name: string;
  subtitle: string;
  category: string;
  durationDays: number;
  priceNpr: number;
  features: string[];
  skills: ('speaking' | 'reading' | 'listening' | 'writing')[];
  isPopular?: boolean;
}

export type PaymentStatus = 'pending' | 'verified' | 'rejected';

export interface PaymentRecord {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  planId: string;
  planKey: PlanKey;
  planName: string;
  durationDays: number;
  originalPrice: number;
  discountPercent: number;
  discountAmount: number;
  finalPrice: number;
  upgradeAmount?: number;
  addedAmount?: number;
  actionType?: 'new_plan' | 'upgrade' | 'extend';
  transactionReference: string;
  paymentProofUrl?: string;
  status: PaymentStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewer?: string;
  adminNote?: string;
}

export type SkillType = 'reading' | 'listening' | 'speaking' | 'writing';

export interface QuestionItem {
  id: string;
  skill: SkillType;
  setNumber: number;
  part: number;
  questionNumber: number;
  promptTitle?: string;
  promptText: string;
  stimulusText?: string;
  audioTranscript?: string;
  options?: string[];
  correctAnswer?: string | number | (string | number)[];
  isAnswerKeyNeeded?: boolean;
  explanation?: string;
  rubric?: string;
  minWords?: number;
  prepTimeSeconds?: number;
  recordTimeSeconds?: number;
  inQuest: boolean; // "Send to Quest" toggle
  active: boolean;
  sourceTrace: string;
  lastModifiedBy?: string;
  lastModifiedAt?: string;
}

export interface ScenarioRequirement {
  requirement: string;
  fulfilled: boolean;
  notes?: string;
}

export interface CambridgeRubricSubScores {
  taskCompletion: number;
  grammar: number;
  vocabulary: number;
  organization: number;
  fluency: number;
}

export interface AIEvaluationReport {
  taskCompletion: number;
  grammar: number;
  vocabulary: number;
  organization: number;
  fluency: number;
  rubricSubScores?: CambridgeRubricSubScores;
  scenarioRequirements?: ScenarioRequirement[];
  actionableRecommendations?: string[];
  totalWeightedScore: number;
  scoreOutOf10?: number;
  cefrLevel: 'A1' | 'A2' | 'B1';
  strengths: string[];
  improvements: string[];
  detailedFeedback: string;
  polishedB1Answer: string;
  evaluatedAt: string;
  modelUsed?: string;
  partNumber?: number;
  partTitle?: string;
  promptText?: string;
  candidateAnswerVerbatim?: string;
  competenceStatus?: string;
  competenceDemonstrated?: boolean;
}

export interface TestAttempt {
  id: string;
  candidateId: string;
  candidateName: string;
  isPractice: boolean;
  planKey?: PlanKey;
  planName?: string;
  skill: SkillType | 'all';
  questionsSnapshot: QuestionItem[];
  answers: Record<string, any>;
  evaluations?: Record<string, AIEvaluationReport>;
  scoreOutOf56?: number;
  weightedScorePercentage?: number;
  overallCefrLevel?: 'A1' | 'A2' | 'B1';
  status: 'in_progress' | 'submitted' | 'cancelled' | 'expired';
  startedAt: string;
  completedAt?: string;
  durationSeconds?: number;
  certificateEligible?: boolean;
  certificateId?: string;
  archived?: boolean;
  isFullCompletedReport?: boolean;
}

export interface CertificateRecord {
  id: string;
  attemptId: string;
  candidateId: string;
  candidateName: string;
  planKey: PlanKey;
  planName: string;
  overallCefrLevel: 'A1' | 'A2' | 'B1';
  skillsBreakdown: {
    reading?: 'A1' | 'A2' | 'B1';
    listening?: 'A1' | 'A2' | 'B1';
    speaking?: 'A1' | 'A2' | 'B1';
    writing?: 'A1' | 'A2' | 'B1';
  };
  issueDate: string;
  verificationCode: string;
  isAllSkillsB1: boolean;
}

export interface PublicNotification {
  id: string;
  type: 'announcement' | 'update' | 'maintenance' | 'offer';
  message: string;
  bannerVisible: boolean;
  published: boolean;
  createdAt: string;
}

export interface TemporaryNotice {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
}

export interface SystemSettings {
  siteName: string;
  ownerName: string;
  contactEmail: string;
  contactPhone: string;
  primaryDomain: string;
  defaultVoiceAccent: 'british' | 'american';
  officialQrCodeUrl: string;
  scoreOutOf56Formula: string;
  bioDipenTamang: string;
  speakingTimingMode: 'scoring_document' | 'readiness_workshop';
  sourceConflictNotes: string;
  soundTroubleshootingGuide: string;
  antiCheatingDisclaimer: string;
}

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  details: string;
  timestamp: string;
  metadata?: Record<string, any>;
}
