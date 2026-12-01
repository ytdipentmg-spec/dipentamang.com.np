import React from 'react';
import {
  Clock,
  Sparkles,
  Award,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  ArrowRight,
  BookOpen,
  Headphones,
  Mic,
  PenTool,
  Calendar,
  Lock,
  Play
} from 'lucide-react';
import { User, TestAttempt } from '../../types/index.ts';
import { getPlanRemainingTime, getAllAttempts, getNotifications, resolveUserPlanKey } from '../../services/storage.ts';
import { PlanRemainingTimeLiveBadge } from '../common/PlanRemainingTimeLiveBadge.tsx';

interface MySpacePageProps {
  user: User | null;
  onNavigate: (tab: string) => void;
  onOpenProgress: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onViewReport: (attemptId: string) => void;
  onViewCertificate: (attempt: TestAttempt) => void;
  onStartAssessment?: (planKey: string) => void;
}

export const MySpacePage: React.FC<MySpacePageProps> = ({
  user,
  onNavigate,
  onOpenProgress,
  onOpenAuth,
  onViewReport,
  onViewCertificate,
  onStartAssessment
}) => {
  const timeState = getPlanRemainingTime(user);
  const attempts = getAllAttempts();
  const userAttempts = user ? attempts.filter(a => a.candidateId === user.id) : [];
  const notifications = getNotifications().filter(n => n.bannerVisible && n.published);

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 mx-auto flex items-center justify-center">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
          Sign In to Access My Space
        </h2>
        <p className="text-xs text-slate-500">
          Sign in or create your candidate account to view active plans, remaining preparation time, test history, and certificates.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => onOpenAuth('signin')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700"
          >
            Sign In
          </button>
          <button
            onClick={() => onOpenAuth('signup')}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50"
          >
            Create Account (18+)
          </button>
        </div>
      </div>
    );
  }

  const isVerifiedActive = Boolean(
    user.role === 'admin' ||
      (user.planStatus === 'active' &&
        timeState.active &&
        !timeState.expired &&
        timeState.remainingSeconds > 0)
  );
  const isPending = user.planStatus === 'pending_verification';
  const isExpired = user.planStatus === 'expired' || (user.planStatus === 'active' && timeState.expired);

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Announcements Banner */}
      {notifications.length > 0 && (
        <div className="space-y-2">
          {notifications.map(n => (
            <div
              key={n.id}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40 border border-amber-200 dark:border-amber-800 flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200 font-medium"
            >
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="flex-1">{n.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Status Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Candidate Space
            </span>
            <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
              isVerifiedActive
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : isPending
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                : isExpired
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}>
              {isVerifiedActive
                ? 'Verified & Active'
                : isPending
                ? 'Pending Admin Verification'
                : isExpired
                ? 'Expired Plan'
                : 'No Active Plan'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Welcome back, {user.name}
          </h1>

          <p className="text-xs text-slate-500">
            {user.activePlanName ? `Enrolled in: ${user.activePlanName}` : 'Select an assessment plan to unlock full timed tests & certificates.'}
          </p>
        </div>

        {/* Live Authoritative Remaining Time Badge with Real-Time Countdown */}
        <PlanRemainingTimeLiveBadge user={user} variant="card" />
      </div>

      {/* Quick Actions & Progress Button */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Progress Analytics Card */}
        <div
          onClick={onOpenProgress}
          className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
              Analytics & Statistics
            </span>
            <BarChart3 className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <h3 className="text-base font-extrabold">Learn About Your Progress</h3>
            <p className="text-xs text-blue-100 mt-0.5">
              View your rank pie chart across B1, A2, A1 and cancelled tests.
            </p>
          </div>
          <div className="text-xs font-bold text-sky-200 flex items-center gap-1 pt-1">
            <span>Open Statistics</span>
            <span>→</span>
          </div>
        </div>

        {/* Start Assessment Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Exam Mode
              </span>
              <Play className="w-4 h-4 text-emerald-500" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-2">
              Timed Assessment
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isVerifiedActive
                ? 'Your verified plan is active. You can begin an official timed session.'
                : 'START button requires an active, verified, non-expired plan.'}
            </p>
          </div>

          <button
            disabled={!isVerifiedActive}
            onClick={() => {
              if (!isVerifiedActive) return;
              if (onStartAssessment) {
                const planKey = resolveUserPlanKey(user);
                onStartAssessment(planKey);
              } else {
                onNavigate('plans');
              }
            }}
            className={`w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
              isVerifiedActive
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>{isVerifiedActive ? 'START ASSESSMENT' : 'START DISABLED'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Choose or Renew Plan Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Plan & Payments
              </span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-2">
              {isVerifiedActive ? 'Upgrade or Extend' : 'Choose a Plan'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Single Plan (Speaking), Full Plan, or Exam Focus with online classes.
            </p>
          </div>

          <button
            onClick={() => onNavigate('plans')}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
          >
            <span>View Pricing & QR</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Recent Submissions & Prior Evaluations */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Prior Submissions & AI Evaluations
          </h3>
          <button
            onClick={() => onNavigate('my_reports')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            View all reports →
          </button>
        </div>

        {userAttempts.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No previous test submissions found for this account.
            </p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Take a free practice test or start a plan assessment to receive CEFR performance insights.
            </p>
            <button
              onClick={() => onNavigate('practice')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Start Free Practice
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {userAttempts.map(att => (
              <div
                key={att.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                      LEVEL {att.overallCefrLevel || 'B1'}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {att.isPractice ? 'Upskill Practice Test' : `${att.planName || 'Plan Assessment'}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{new Date(att.startedAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>Result: {att.scoreOutOf56 || 33}/56</span>
                    <span>•</span>
                    <span className="capitalize">{att.skill} skill</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => onViewReport(att.id)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    View Report
                  </button>

                  {!att.isPractice && att.certificateEligible && (
                    <button
                      onClick={() => onViewCertificate(att)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Certificate</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
