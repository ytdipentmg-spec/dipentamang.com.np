import React, { useState, useMemo, useEffect } from 'react';
import {
  Trophy,
  Crown,
  Flame,
  RotateCcw,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Search,
  PlayCircle,
  UserPlus,
  Award,
  AlertCircle,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { User, TestAttempt } from '../../types/index.ts';
import { getAllAttempts, getAllUsers, getPlanRemainingTime, resolveUserPlanKey } from '../../services/storage.ts';

export interface LeaderboardCandidate {
  id: string;
  name: string;
  avatar: string;
  speakingGrade: 'B1' | 'A2' | 'A1';
  recentScore: number; // out of 50
  completedMockTests: number;
  isActive: boolean;
  isCurrentUser: boolean;
  hasFinishedQualifying: boolean;
  qualificationMethod?: 'practice_speaking_all' | 'single_plan_overall' | 'full_plan_speaking';
  registeredEmail?: string;
}

// Initial state has NO dummy candidates - clean fresh scoreboard
export const INITIAL_LEADERBOARD_DATA: LeaderboardCandidate[] = [];

// Helper: Check if a test attempt satisfies qualifying criteria:
// 1. Practice Test's Speaking all Parts
// 2. Single Plan Overall Test
// 3. Full Plan's Speaking Overall Test
export function isQualifyingAttempt(attempt: TestAttempt): boolean {
  if (attempt.status !== 'submitted') return false;

  // 1. Practice Test Speaking all parts
  if (attempt.isPractice && (attempt.skill === 'speaking' || attempt.skill === 'all')) {
    return true;
  }

  // 2. Single Plan Overall Test (Speaking)
  if (!attempt.isPractice && (attempt.planKey === 'single' || attempt.planName?.toLowerCase().includes('single'))) {
    return true;
  }

  // 3. Full Plan Speaking Overall Test
  if (
    !attempt.isPractice &&
    (attempt.planKey === 'full' || attempt.planKey === 'exam_focus' || attempt.planName?.toLowerCase().includes('full') || attempt.planName?.toLowerCase().includes('exam focus')) &&
    (attempt.skill === 'speaking' || attempt.skill === 'all')
  ) {
    return true;
  }

  return false;
}

// Helper: Calculate Tier Badge and Level from completed mock tests
export function getTierInfo(mockTestsCount: number) {
  const lvl = `LVL ${mockTestsCount}`;
  if (mockTestsCount >= 250) {
    return {
      lvl,
      tierName: 'Master (B1 Achiever)',
      fullTag: `${lvl} - Master (B1 Achiever)`,
      nextTierName: null,
      testsToNextTier: 0,
      badgeClass: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
      pillClass: 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white'
    };
  } else if (mockTestsCount >= 150) {
    return {
      lvl,
      tierName: 'Intermediate (B1 Achiever)',
      fullTag: `${lvl} - Intermediate (B1 Achiever)`,
      nextTierName: 'Master (B1 Achiever)',
      testsToNextTier: 250 - mockTestsCount,
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
      pillClass: 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white'
    };
  } else if (mockTestsCount >= 50) {
    return {
      lvl,
      tierName: 'Beginner (B1 Achiever)',
      fullTag: `${lvl} - Beginner (B1 Achiever)`,
      nextTierName: 'Intermediate (B1 Achiever)',
      testsToNextTier: 150 - mockTestsCount,
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      pillClass: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
    };
  } else {
    return {
      lvl,
      tierName: 'Novice',
      fullTag: `${lvl}`,
      nextTierName: 'Beginner (B1 Achiever)',
      testsToNextTier: 50 - mockTestsCount,
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      pillClass: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
    };
  }
}

// Sorting logic: B1 > A2 > A1, then highest recentScore (out of 50) descending
export function sortCandidates(list: LeaderboardCandidate[]): LeaderboardCandidate[] {
  const gradeWeight: Record<string, number> = { B1: 300, A2: 200, A1: 100 };
  return [...list].sort((a, b) => {
    const gradeDiff = (gradeWeight[b.speakingGrade] || 0) - (gradeWeight[a.speakingGrade] || 0);
    if (gradeDiff !== 0) return gradeDiff;
    if (b.recentScore !== a.recentScore) return b.recentScore - a.recentScore;
    return b.completedMockTests - a.completedMockTests;
  });
}

// Build candidates from real registrations & test attempts in storage
export function buildRealLeaderboardCandidates(currentUser?: User | null): {
  qualified: LeaderboardCandidate[];
  pending: LeaderboardCandidate[];
} {
  const allUsers = getAllUsers();
  const allAttempts = getAllAttempts();

  const qualifiedList: LeaderboardCandidate[] = [];
  const pendingList: LeaderboardCandidate[] = [];

  allUsers.forEach((u) => {
    // Collect all qualifying test attempts
    const qualifyingAttempts = allAttempts.filter(
      (a) =>
        (a.candidateId === u.id || a.candidateName?.toLowerCase() === u.name.toLowerCase()) &&
        isQualifyingAttempt(a)
    );

    const isOnline = Boolean(
      currentUser && (currentUser.id === u.id || currentUser.email === u.email)
    );
    const isCurrentUser = Boolean(
      currentUser && (currentUser.id === u.id || currentUser.email === u.email)
    );
    const hasFinishedQualifying = qualifyingAttempts.length > 0;

    const defaultAvatar =
      u.email === 'dipentmg4676@gmail.com'
        ? '/assets/aistudio/20250921_110359_000ba124.jpg'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    if (hasFinishedQualifying) {
      // Latest qualifying test gives their current earned grade and score
      const latestAttempt = qualifyingAttempts[qualifyingAttempts.length - 1];

      let speakingGrade: 'B1' | 'A2' | 'A1' = 'B1';
      if (latestAttempt.overallCefrLevel === 'B1' || latestAttempt.overallCefrLevel === 'A2' || latestAttempt.overallCefrLevel === 'A1') {
        speakingGrade = latestAttempt.overallCefrLevel;
      } else if (latestAttempt.weightedScorePercentage) {
        speakingGrade = latestAttempt.weightedScorePercentage >= 70 ? 'B1' : latestAttempt.weightedScorePercentage >= 45 ? 'A2' : 'A1';
      }

      // Compute score out of 50
      const scorePct = latestAttempt.weightedScorePercentage ?? 80;
      const recentScore = Math.min(50, Math.max(0, Math.round((scorePct / 100) * 50)));

      let qualificationMethod: 'practice_speaking_all' | 'single_plan_overall' | 'full_plan_speaking' = 'practice_speaking_all';
      if (!latestAttempt.isPractice && (latestAttempt.planKey === 'single' || latestAttempt.planName?.toLowerCase().includes('single'))) {
        qualificationMethod = 'single_plan_overall';
      } else if (!latestAttempt.isPractice) {
        qualificationMethod = 'full_plan_speaking';
      }

      qualifiedList.push({
        id: u.id,
        name: isCurrentUser ? `${u.name} (you)` : u.name,
        avatar: u.profilePhoto || defaultAvatar,
        speakingGrade,
        recentScore,
        completedMockTests: qualifyingAttempts.length,
        isActive: isOnline,
        isCurrentUser,
        hasFinishedQualifying: true,
        qualificationMethod,
        registeredEmail: u.email
      });
    } else {
      // Candidate is registered but hasn't finished a qualifying speaking test yet:
      // Status: Starting grade A1 (0/50), Offline (unless currently logged in session)
      pendingList.push({
        id: u.id,
        name: isCurrentUser ? `${u.name} (you)` : u.name,
        avatar: u.profilePhoto || defaultAvatar,
        speakingGrade: 'A1',
        recentScore: 0,
        completedMockTests: 0,
        isActive: isOnline,
        isCurrentUser,
        hasFinishedQualifying: false,
        registeredEmail: u.email
      });
    }
  });

  // If currentUser is active in session and not yet found in allUsers:
  if (currentUser && !qualifiedList.some((c) => c.id === currentUser.id) && !pendingList.some((c) => c.id === currentUser.id)) {
    const qualifyingAttempts = allAttempts.filter(
      (a) =>
        (a.candidateId === currentUser.id || a.candidateName?.toLowerCase() === currentUser.name.toLowerCase()) &&
        isQualifyingAttempt(a)
    );

    const defaultAvatar =
      currentUser.email === 'dipentmg4676@gmail.com'
        ? '/assets/aistudio/20250921_110359_000ba124.jpg'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    if (qualifyingAttempts.length > 0) {
      const latestAttempt = qualifyingAttempts[qualifyingAttempts.length - 1];
      const speakingGrade: 'B1' | 'A2' | 'A1' =
        latestAttempt.overallCefrLevel || (latestAttempt.weightedScorePercentage && latestAttempt.weightedScorePercentage >= 70 ? 'B1' : 'A2');
      const recentScore = Math.min(50, Math.max(0, Math.round(((latestAttempt.weightedScorePercentage || 80) / 100) * 50)));

      qualifiedList.push({
        id: currentUser.id,
        name: `${currentUser.name} (you)`,
        avatar: currentUser.profilePhoto || defaultAvatar,
        speakingGrade,
        recentScore,
        completedMockTests: qualifyingAttempts.length,
        isActive: true,
        isCurrentUser: true,
        hasFinishedQualifying: true,
        registeredEmail: currentUser.email
      });
    } else {
      pendingList.push({
        id: currentUser.id,
        name: `${currentUser.name} (you)`,
        avatar: currentUser.profilePhoto || defaultAvatar,
        speakingGrade: 'A1',
        recentScore: 0,
        completedMockTests: 0,
        isActive: true,
        isCurrentUser: true,
        hasFinishedQualifying: false,
        registeredEmail: currentUser.email
      });
    }
  }

  return {
    qualified: sortCandidates(qualifiedList),
    pending: pendingList
  };
}

interface GamifiedLeaderboardProps {
  currentUser?: User | null;
  className?: string;
  onNavigate?: (tab: string) => void;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  onStartAssessment?: (planKey: string) => void;
}

export const GamifiedLeaderboard: React.FC<GamifiedLeaderboardProps> = ({
  currentUser,
  className = '',
  onNavigate,
  onOpenAuth,
  onStartAssessment
}) => {
  // Clear any pre-existing hardcoded dummy cache on load
  useEffect(() => {
    const raw = localStorage.getItem('upskillpro_leaderboard_v1');
    if (raw && (raw.includes('Sarah Khan') || raw.includes('cand_sarah'))) {
      localStorage.removeItem('upskillpro_leaderboard_v1');
    }
  }, []);

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<'all' | 'B1' | 'A2' | 'A1'>('all');
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [resetPasswordError, setResetPasswordError] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Check if current user has an active, verified paid plan (or is admin)
  const timeState = getPlanRemainingTime(currentUser || null);
  const isPaidPlanActive = Boolean(
    currentUser &&
      (currentUser.role === 'admin' ||
        (currentUser.planStatus === 'active' &&
          timeState.active &&
          !timeState.expired &&
          timeState.remainingSeconds > 0))
  );

  // Handler for Start Assessment: Only Paid Plan users have access to start test from scoreboard
  const handleStartAssessmentClick = () => {
    if (!currentUser) {
      if (onOpenAuth) {
        onOpenAuth('signin');
      } else if (onNavigate) {
        onNavigate('plans');
      }
      return;
    }

    if (!isPaidPlanActive) {
      setToastMsg('Only Paid Plan users have access to start assessment from the scoreboard. Please activate a Single or Full Plan.');
      setTimeout(() => setToastMsg(null), 4000);
      if (onNavigate) {
        onNavigate('plans');
      }
      return;
    }

    // Active paid plan user or admin -> open chosen plan only
    const planKey = resolveUserPlanKey(currentUser);

    if (onStartAssessment) {
      onStartAssessment(planKey);
    } else if (onNavigate) {
      onNavigate('plans');
    }
  };

  // Compute live candidates from real storage
  const { qualified: sortedCandidates, pending: pendingCandidates } = useMemo(() => {
    return buildRealLeaderboardCandidates(currentUser);
  }, [currentUser, refreshTrigger]);

  // Filter candidates for podium search/tier tabs
  const filteredList = useMemo(() => {
    return sortedCandidates.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier = filterTier === 'all' || c.speakingGrade === filterTier;
      return matchesSearch && matchesTier;
    });
  }, [sortedCandidates, searchQuery, filterTier]);

  // Podium candidates (Rank 1, 2, 3)
  const podiumSource = filterTier !== 'all' || searchQuery.trim() ? filteredList : sortedCandidates;
  const rank1 = podiumSource[0] || null;
  const rank2 = podiumSource[1] || null;
  const rank3 = podiumSource[2] || null;

  // Current logged in candidate standing
  const currentCandidateIndex = sortedCandidates.findIndex((c) => c.isCurrentUser);
  const currentQualifiedCandidate = currentCandidateIndex !== -1 ? sortedCandidates[currentCandidateIndex] : null;
  const currentPendingCandidate = pendingCandidates.find((c) => c.isCurrentUser) || null;
  const currentRank = currentCandidateIndex !== -1 ? currentCandidateIndex + 1 : null;

  // Next candidate ahead for progress calculation
  const candidateAhead = currentCandidateIndex > 0 ? sortedCandidates[currentCandidateIndex - 1] : null;
  const pointsToAhead =
    candidateAhead && currentQualifiedCandidate
      ? Math.max(0, candidateAhead.recentScore - currentQualifiedCandidate.recentScore + 1)
      : 0;

  // Handle Scoreboard Reset (Locked with password)
  const handleResetScoreboard = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (resetPasswordInput !== 'upgrade2B1') {
      setResetPasswordError('Incorrect password.');
      return;
    }
    localStorage.removeItem('upskillpro_leaderboard_v1');
    setRefreshTrigger((prev) => prev + 1);
    setResetPasswordInput('');
    setResetPasswordError('');
    setShowResetPassword(false);
    setShowResetModal(false);
    setToastMsg('Scoreboard reset: No candidates. Finish a qualifying speaking test to rank!');
    setTimeout(() => setToastMsg(null), 3500);
  };

  return (
    <div
      className={`rounded-3xl bg-[#f4f6f8] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col relative ${className}`}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-2 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Area & Controls */}
      <div className="p-5 sm:p-7 bg-white dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/20">
            <Trophy className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-slate-900 dark:text-white text-base sm:text-lg tracking-tight">
                LIVE SCOREBOARD / LEADERBOARD
              </h3>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ranked by Speaking Grade (B1 &gt; A2 &gt; A1) and Full Mock Test Score (/50)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs shadow-2xs">
            {sortedCandidates.length} Qualified • {pendingCandidates.length} Starting
          </div>

          <button
            type="button"
            onClick={() => {
              setResetPasswordInput('');
              setResetPasswordError('');
              setShowResetPassword(false);
              setShowResetModal(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Reset Scoreboard"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Reset Scoreboard</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="px-5 sm:px-7 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Tier filter tabs */}
        <div className="flex items-center gap-1.5 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setFilterTier('all')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              filterTier === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Tiers
          </button>
          <button
            onClick={() => setFilterTier('B1')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              filterTier === 'B1'
                ? 'bg-emerald-500 text-white shadow-2xs'
                : 'text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400'
            }`}
          >
            Grade B1 (Top)
          </button>
          <button
            onClick={() => setFilterTier('A2')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              filterTier === 'A2'
                ? 'bg-blue-500 text-white shadow-2xs'
                : 'text-slate-500 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            Grade A2
          </button>
          <button
            onClick={() => setFilterTier('A1')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              filterTier === 'A1'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'text-slate-500 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            Grade A1
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[180px] max-w-[240px] flex-1 sm:flex-initial">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search candidate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 sm:p-6 space-y-6 flex-1 overflow-hidden">
        {/* ========================================================================= */}
        {/* TOP 3 PODIUM SECTION (HEADER AREA) */}
        {/* Side-by-side: Rank 2 (Left), Rank 1 (Center Elevated), Rank 3 (Right) */}
        {/* ========================================================================= */}
        <div className="pt-4 pb-2">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end max-w-2xl mx-auto">
            {/* RANK 2 (LEFT PODIUM - SILVER ACCENT) */}
            {rank2 ? (
              <div className="relative p-3.5 sm:p-4 rounded-3xl bg-white dark:bg-slate-800/90 border-2 border-slate-300 dark:border-slate-600 shadow-md flex flex-col items-center text-center transition-all hover:-translate-y-1">
                <div className="absolute -top-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-b from-slate-200 to-slate-400 text-slate-900 font-black text-xs sm:text-sm flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                  2
                </div>

                <div className="relative mt-2 mb-2">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-slate-300 dark:border-slate-500 shadow-sm bg-slate-100">
                    <img src={rank2.avatar} alt={rank2.name} className="w-full h-full object-cover" />
                  </div>
                  {rank2.isActive && (
                    <span
                      className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 shadow-xs"
                      title="Online"
                    />
                  )}
                </div>

                <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate max-w-full">
                  {rank2.name}
                </h4>

                <div className="mt-1 font-black text-xs sm:text-sm text-blue-600 dark:text-blue-400">
                  Grade {rank2.speakingGrade} ({rank2.recentScore}/50)
                </div>

                <div className="mt-1.5">
                  <span
                    className={`inline-block text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      getTierInfo(rank2.completedMockTests).badgeClass
                    }`}
                  >
                    {getTierInfo(rank2.completedMockTests).fullTag}
                  </span>
                </div>

                <div className="mt-2">
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    rank2.isActive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${rank2.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    <span>{rank2.isActive ? 'Online' : 'Offline'}</span>
                  </span>
                </div>
              </div>
            ) : (
              /* Open Podium Slot 2 */
              <div className="relative p-3.5 sm:p-4 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center text-center">
                <div className="absolute -top-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 font-black text-xs flex items-center justify-center border-2 border-white dark:border-slate-800">
                  2
                </div>
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center mt-2 mb-2 text-slate-400 text-lg">
                  🥈
                </div>
                <h4 className="font-bold text-xs text-slate-500 dark:text-slate-400">
                  Rank 2 Open
                </h4>
                <div className="mt-1 font-semibold text-[10px] text-slate-400">
                  Starting Grade (0/50)
                </div>
                <div className="mt-2 text-[9px] font-bold text-slate-400 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-full">
                  Offline • Untested
                </div>
              </div>
            )}

            {/* RANK 1 (CENTER PODIUM - ELEVATED WITH GOLDEN CROWN) */}
            {rank1 ? (
              <div className="relative p-4 sm:p-5 rounded-3xl bg-gradient-to-b from-amber-50/90 via-white to-amber-50/50 dark:from-amber-950/40 dark:via-slate-800 dark:to-slate-800 border-2 border-amber-400 dark:border-amber-500 shadow-xl flex flex-col items-center text-center -translate-y-3 z-10 transition-all hover:-translate-y-4">
                <div className="absolute -top-7 text-amber-500 dark:text-amber-400 drop-shadow-md animate-bounce">
                  <Crown className="w-8 h-8 fill-amber-400 stroke-amber-600" />
                </div>

                <div className="absolute -top-3.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-lg ring-2 ring-amber-300/60">
                  1
                </div>

                <div className="relative mt-3 mb-2">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-3 border-amber-400 shadow-md bg-amber-100 ring-4 ring-amber-200/50 dark:ring-amber-950/80">
                    <img src={rank1.avatar} alt={rank1.name} className="w-full h-full object-cover" />
                  </div>
                  {rank1.isActive && (
                    <span
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 shadow-xs"
                      title="Online"
                    />
                  )}
                </div>

                <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-0.5">
                  <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>Champion</span>
                </div>

                <h4 className="font-black text-sm sm:text-base text-slate-900 dark:text-white truncate max-w-full">
                  {rank1.name}
                </h4>

                <div className="mt-1 font-black text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">
                  Grade {rank1.speakingGrade} ({rank1.recentScore}/50)
                </div>

                <div className="mt-1.5">
                  <span
                    className={`inline-block text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      getTierInfo(rank1.completedMockTests).badgeClass
                    }`}
                  >
                    {getTierInfo(rank1.completedMockTests).fullTag}
                  </span>
                </div>

                <div className="mt-2">
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                    rank1.isActive ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${rank1.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    <span>{rank1.isActive ? 'Online • Active' : 'Offline'}</span>
                  </span>
                </div>
              </div>
            ) : (
              /* Open Podium Slot 1 */
              <div className="relative p-4 sm:p-5 rounded-3xl bg-amber-50/40 dark:bg-amber-950/20 border-2 border-dashed border-amber-400/70 dark:border-amber-600/70 shadow-sm flex flex-col items-center text-center -translate-y-3 z-10">
                <div className="absolute -top-7 text-amber-400 drop-shadow-xs">
                  <Crown className="w-8 h-8 fill-amber-300 stroke-amber-500" />
                </div>
                <div className="absolute -top-3.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-amber-400 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                  1
                </div>
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-700 flex items-center justify-center mt-3 mb-2 text-amber-500 text-2xl">
                  👑
                </div>
                <h4 className="font-black text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                  Podium Open
                </h4>
                <div className="mt-1 font-black text-xs text-amber-600 dark:text-amber-400">
                  Target: Grade B1
                </div>
                <div className="mt-2 text-[9px] font-black text-amber-800 dark:text-amber-300 px-2 py-0.5 bg-amber-100 dark:bg-amber-950/80 rounded-full border border-amber-300">
                  Awaiting 1st Finisher
                </div>
              </div>
            )}

            {/* RANK 3 (RIGHT PODIUM - BRONZE ACCENT) */}
            {rank3 ? (
              <div className="relative p-3.5 sm:p-4 rounded-3xl bg-white dark:bg-slate-800/90 border-2 border-amber-700/60 dark:border-amber-700/80 shadow-md flex flex-col items-center text-center transition-all hover:-translate-y-1">
                <div className="absolute -top-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-b from-amber-600 to-amber-800 text-amber-100 font-black text-xs sm:text-sm flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                  3
                </div>

                <div className="relative mt-2 mb-2">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-amber-700/60 shadow-sm bg-amber-50">
                    <img src={rank3.avatar} alt={rank3.name} className="w-full h-full object-cover" />
                  </div>
                  {rank3.isActive && (
                    <span
                      className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800 shadow-xs"
                      title="Online"
                    />
                  )}
                </div>

                <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate max-w-full">
                  {rank3.name}
                </h4>

                <div className="mt-1 font-black text-xs sm:text-sm text-amber-600 dark:text-amber-400">
                  Grade {rank3.speakingGrade} ({rank3.recentScore}/50)
                </div>

                <div className="mt-1.5">
                  <span
                    className={`inline-block text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      getTierInfo(rank3.completedMockTests).badgeClass
                    }`}
                  >
                    {getTierInfo(rank3.completedMockTests).fullTag}
                  </span>
                </div>

                <div className="mt-2">
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    rank3.isActive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${rank3.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    <span>{rank3.isActive ? 'Online' : 'Offline'}</span>
                  </span>
                </div>
              </div>
            ) : (
              /* Open Podium Slot 3 */
              <div className="relative p-3.5 sm:p-4 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center text-center">
                <div className="absolute -top-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 font-black text-xs flex items-center justify-center border-2 border-white dark:border-slate-800">
                  3
                </div>
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center mt-2 mb-2 text-slate-400 text-lg">
                  🥉
                </div>
                <h4 className="font-bold text-xs text-slate-500 dark:text-slate-400">
                  Rank 3 Open
                </h4>
                <div className="mt-1 font-semibold text-[10px] text-slate-400">
                  Starting Grade (0/50)
                </div>
                <div className="mt-2 text-[9px] font-bold text-slate-400 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-full">
                  Offline • Untested
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filter Empty State when candidates exist but none match */}
        {sortedCandidates.length > 0 && filteredList.length === 0 && (
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            No candidates matched your search or tier filter.
          </div>
        )}

        {/* When no candidate has finished qualifying tests yet */}
        {sortedCandidates.length === 0 && (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
              <Award className="w-6 h-6" />
            </div>

            <div className="space-y-1.5 max-w-md mx-auto">
              <h4 className="font-black text-sm text-slate-900 dark:text-white">
                Scoreboard Reset: No Candidate Ranked Yet
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Candidates start with a baseline starting grade and remain offline until they register/signup, come online, and finish either:
              </p>
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 text-left space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>1. Practice Test's Speaking all Parts (Parts 1 to 5)</span>
                </div>
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>2. Single Plan Overall Test (VIP Room Speaking Assessment)</span>
                </div>
                <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>3. Full Plan's Speaking Overall Test (Official Speaking Mock)</span>
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {!currentUser && onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register / Sign Up to Join</span>
                </button>
              )}

              {currentUser && (
                <button
                  type="button"
                  onClick={handleStartAssessmentClick}
                  className={`px-4 py-2 rounded-xl font-black text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                    isPaidPlanActive
                      ? 'bg-[#00A896] hover:bg-teal-700 text-white shadow-teal-500/20'
                      : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700'
                  }`}
                  title={isPaidPlanActive ? 'Start Assessment' : 'Only Paid Plan users have access to start test'}
                >
                  {isPaidPlanActive ? (
                    <PlayCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  )}
                  <span>Start Assessment</span>
                  {!isPaidPlanActive && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 font-bold ml-1">
                      Paid Only
                    </span>
                  )}
                </button>
              )}

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('plans')}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Choose Single / Full Plan</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* STICKY USER RANK BAR ("YOU" BAR) */}
      {/* Fixed floating bar at the bottom showing logged-in candidate's standing */}
      {/* ========================================================================= */}
      {currentQualifiedCandidate ? (
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-amber-400/80 p-3.5 sm:p-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Rank and User Identity */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                #{currentRank}
              </div>

              <div className="relative">
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-amber-400 bg-white shadow-2xs">
                  <img src={currentQualifiedCandidate.avatar} alt="You" className="w-full h-full object-cover" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {currentQualifiedCandidate.name}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Active
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1.5 mt-0.5">
                  <span>{getTierInfo(currentQualifiedCandidate.completedMockTests).fullTag}</span>
                  <span>•</span>
                  <span className="text-amber-600 dark:text-amber-400 font-black">
                    Grade {currentQualifiedCandidate.speakingGrade} ({currentQualifiedCandidate.recentScore}/50)
                  </span>
                </div>
              </div>
            </div>

            {/* Target Progress Indicator & Start Assessment Action */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                {getTierInfo(currentQualifiedCandidate.completedMockTests).nextTierName ? (
                  <div className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    🎯{' '}
                    <span className="text-amber-600 dark:text-amber-400 font-black">
                      {getTierInfo(currentQualifiedCandidate.completedMockTests).testsToNextTier} more mock tests
                    </span>{' '}
                    needed to unlock{' '}
                    <span className="font-black">
                      {getTierInfo(currentQualifiedCandidate.completedMockTests).nextTierName}
                    </span>
                  </div>
                ) : (
                  <div className="text-[11px] font-black text-purple-600 dark:text-purple-400">
                    👑 Maximum Tier Reached: Master (B1 Achiever)
                  </div>
                )}
                {candidateAhead && currentRank && (
                  <div className="text-[9px] sm:text-[10px] text-slate-400 mt-0.5 font-medium">
                    Next Rank #{currentRank - 1} ({candidateAhead.name.replace(' (you)', '')}) is {pointsToAhead} point
                    {pointsToAhead === 1 ? '' : 's'} ahead
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleStartAssessmentClick}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                  isPaidPlanActive
                    ? 'bg-[#00A896] hover:bg-teal-700 text-white shadow-teal-500/20'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700'
                }`}
                title={isPaidPlanActive ? 'Start Assessment' : 'Paid Plan Required to start assessment'}
              >
                {isPaidPlanActive ? (
                  <PlayCircle className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                )}
                <span>Start Assessment</span>
                {!isPaidPlanActive && (
                  <span className="text-[10px] px-1 py-0.2 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 font-bold ml-0.5">
                    Paid Only
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : currentPendingCandidate ? (
        /* Logged-in user has registered but hasn't completed qualifying test yet */
        <div className="sticky bottom-0 z-20 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-300 dark:border-slate-700 p-3.5 sm:p-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0">
                —
              </div>

              <div className="relative">
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-300 bg-white">
                  <img src={currentPendingCandidate.avatar} alt="You" className="w-full h-full object-cover" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {currentPendingCandidate.name}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Online • Untested
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Starting Grade (0/50) • Complete Paid Assessment to claim your rank
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartAssessmentClick}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                isPaidPlanActive
                  ? 'bg-[#00A896] hover:bg-teal-700 text-white shadow-teal-500/20'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700'
              }`}
              title={isPaidPlanActive ? 'Start Assessment' : 'Only Paid Plan users have access to start test from scoreboard'}
            >
              {isPaidPlanActive ? (
                <PlayCircle className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              )}
              <span>Start Assessment</span>
              {!isPaidPlanActive && (
                <span className="text-[10px] px-1 py-0.2 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 font-bold ml-0.5">
                  Paid Only
                </span>
              )}
            </button>
          </div>
        </div>
      ) : null}

      {/* ========================================================================= */}
      {/* RESET SCOREBOARD CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleResetScoreboard}
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h4 className="text-base font-black text-slate-900 dark:text-white">
                Reset Scoreboard to 0 Candidates?
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter the reset password to confirm resetting the Scoreboard to no candidates.
              </p>
            </div>

            {resetPasswordError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{resetPasswordError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showResetPassword ? 'text' : 'password'}
                  required
                  value={resetPasswordInput}
                  onChange={(e) => {
                    setResetPasswordInput(e.target.value);
                    if (resetPasswordError) setResetPasswordError('');
                  }}
                  placeholder="Enter password"
                  autoFocus
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPassword(!showResetPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                  aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                >
                  {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  setResetPasswordInput('');
                  setResetPasswordError('');
                  setShowResetPassword(false);
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black transition-colors cursor-pointer shadow-md shadow-amber-500/20"
              >
                Reset to 0
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
