import React, { useState, useEffect } from 'react';
import { Check, Sparkles, ArrowRight, Clock, ShieldCheck, Tag, Info } from 'lucide-react';
import { PlanOption, User } from '../../types/index.ts';
import { getAllPlans, getPlanRemainingTime, resolveUserPlanKey } from '../../services/storage.ts';

interface PlansPricingPageProps {
  user: User | null;
  onPayAndVerify: (plan: PlanOption) => void;
  onStartAssessment: (planKey: string) => void;
  onOpenAuth: () => void;
}

export const PlansPricingPage: React.FC<PlansPricingPageProps> = ({
  user,
  onPayAndVerify,
  onStartAssessment,
  onOpenAuth
}) => {
  const plans = getAllPlans();
  const timeState = getPlanRemainingTime(user);

  // Group plans by key
  const singlePlans = plans.filter(p => p.key === 'single');
  const fullPlans = plans.filter(p => p.key === 'full');
  const examFocusPlans = plans.filter(p => p.key === 'exam_focus');

  // Initialize selected duration options to highlight the user's verified plan if present
  const [selectedSingleId, setSelectedSingleId] = useState<string>(() => {
    if (user?.activePlanId && singlePlans.some(p => p.id === user.activePlanId)) {
      return user.activePlanId;
    }
    return singlePlans[0]?.id || '';
  });
  const [selectedFullId, setSelectedFullId] = useState<string>(() => {
    if (user?.activePlanId && fullPlans.some(p => p.id === user.activePlanId)) {
      return user.activePlanId;
    }
    return fullPlans[1]?.id || fullPlans[0]?.id || '';
  });
  const [selectedExamId, setSelectedExamId] = useState<string>(() => {
    if (user?.activePlanId && examFocusPlans.some(p => p.id === user.activePlanId)) {
      return user.activePlanId;
    }
    return examFocusPlans[0]?.id || '';
  });

  // Sync highlighted option when user's verified activePlanId updates live
  useEffect(() => {
    if (!user?.activePlanId) return;
    if (singlePlans.some(p => p.id === user.activePlanId)) {
      setSelectedSingleId(user.activePlanId);
    } else if (fullPlans.some(p => p.id === user.activePlanId)) {
      setSelectedFullId(user.activePlanId);
    } else if (examFocusPlans.some(p => p.id === user.activePlanId)) {
      setSelectedExamId(user.activePlanId);
    }
  }, [user?.activePlanId, user?.planStatus]);

  const activeSinglePlan = singlePlans.find(p => p.id === selectedSingleId) || singlePlans[0];
  const activeFullPlan = fullPlans.find(p => p.id === selectedFullId) || fullPlans[0];
  const activeExamPlan = examFocusPlans.find(p => p.id === selectedExamId) || examFocusPlans[0];

  const isSelectedPlanVerified = (plan: PlanOption | undefined): boolean => {
    if (!user || !plan) return false;
    if (user.role === 'admin') return true;
    if (user.planStatus !== 'active') return false;
    if (!timeState.active || timeState.expired || timeState.remainingSeconds <= 0) return false;

    const canonicalIds = new Set(plans.map(p => p.id));
    if (user.activePlanId && canonicalIds.has(user.activePlanId)) {
      return plan.id === user.activePlanId;
    }

    const resolvedKey = resolveUserPlanKey(user);
    if (resolvedKey !== plan.key) return false;
    if (user.planDurationDays && user.planDurationDays !== plan.durationDays) return false;
    return true;
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Title Header matching Page 6: "Choose Plan to get START" */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transparent Pricing & Verification</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Choose Plan to get <span className="text-blue-600 dark:text-blue-400">START</span>
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          Select your preparation duration, verify with the official payment QR code, and start your full Cambridge-style timed evaluation.
        </p>

        {/* Global remaining time badge if user has active plan */}
        {timeState.active && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
            <Clock className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>Active Plan Remaining: {timeState.formatted}</span>
          </div>
        )}
      </div>

      {/* 3 Cards Grid matching Page 6 of Template */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* Card 1: Single Plan (VIP Room) - Speaking Only */}
        <div className="relative rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-lg flex flex-col justify-between space-y-6">
          {/* Card Top Timer Badge (simulating Page 6) */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>VIP Room</span>
            {isSelectedPlanVerified(activeSinglePlan) && (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeState.formatted}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-400 inline-block" />
              <span>Single Plan (VIP Room)</span>
            </h3>
            <p className="text-xs font-bold text-rose-600 uppercase tracking-wider">
              Cambridge Portal (Speaking Only)
            </p>
            <p className="text-xs text-slate-500">Single Self-Study Solution</p>
          </div>

          {/* CHOOSE PLAN Selector matching Page 6 */}
          <div className="space-y-2">
            <div className="text-center font-bold text-xs uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/50 py-1 rounded-lg">
              CHOOSE PLAN ↓
            </div>
            <div className="grid grid-cols-2 gap-2">
              {singlePlans.map(p => {
                const isOptionVerified = isSelectedPlanVerified(p) && user?.role !== 'admin';
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedSingleId(p.id)}
                    className={`relative p-2.5 rounded-xl border text-center transition-all ${
                      selectedSingleId === p.id
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100 ring-2 ring-rose-500/25'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isOptionVerified && (
                      <span className="absolute -top-2 right-1.5 px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[9px] font-black uppercase">
                        Verified
                      </span>
                    )}
                    <span className="text-[11px] font-bold block text-slate-500">For {p.durationDays} Days</span>
                    <span className="text-xs font-black text-slate-900 dark:text-white">NRS. {p.priceNpr.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Features list */}
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 flex-1">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Real-Exam Style Speaking Test</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>AI Feedback at Last</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>B1 Level Answer Suggestions</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Proper Certificates (Speaking)</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Live Scoreboard</span>
            </li>
          </ul>

          {/* Action Buttons matching Page 6: PAY & VERIFY and START */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={() => onPayAndVerify(activeSinglePlan)}
              className="py-3 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1"
            >
              <span>PAY & VERIFY</span>
              <span>✓</span>
            </button>

            <button
              disabled={!isSelectedPlanVerified(activeSinglePlan)}
              onClick={() => onStartAssessment(activeSinglePlan?.key || 'single')}
              className={`py-3 px-2 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1 ${
                isSelectedPlanVerified(activeSinglePlan)
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-75'
              }`}
              title={isSelectedPlanVerified(activeSinglePlan) ? 'Start Assessment' : 'Requires verified payment for this chosen plan first'}
            >
              <span>START</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Card 2: Full Plan (With Offers) [Most Popular] */}
        <div className="relative rounded-3xl bg-white dark:bg-slate-900 border-2 border-blue-600 dark:border-blue-500 p-6 sm:p-7 shadow-2xl flex flex-col justify-between space-y-6 ring-2 ring-blue-500/20">
          {/* Most Popular Badge */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-blue-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Most Popular</span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-1">
            <span className="text-blue-600 font-bold">All 4 Skills</span>
            {isSelectedPlanVerified(activeFullPlan) && (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeState.formatted}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />
              <span>Full Plan (With Offers)</span>
            </h3>
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
              Cambridge Portal (Paid Group Join)
            </p>
            <p className="text-xs text-slate-500">The complete online learning experience</p>
          </div>

          {/* CHOOSE PLAN Selector (3 options: 5, 10, 15 days) */}
          <div className="space-y-2">
            <div className="text-center font-bold text-xs uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/50 py-1 rounded-lg">
              CHOOSE PLAN ↓
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {fullPlans.map(p => {
                const isOptionVerified = isSelectedPlanVerified(p) && user?.role !== 'admin';
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedFullId(p.id)}
                    className={`relative p-2 rounded-xl border text-center transition-all ${
                      selectedFullId === p.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/25'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isOptionVerified && (
                      <span className="absolute -top-2 right-1 px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[9px] font-black uppercase">
                        Verified
                      </span>
                    )}
                    <span className="text-[10px] font-bold block text-slate-500">{p.durationDays} Days</span>
                    <span className="text-[11px] font-black text-slate-900 dark:text-white">NRS {p.priceNpr.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Features list */}
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 flex-1">
            <li className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Everything in Cambridge Portal</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Reading, Listening, Speaking and Writing</span>
            </li>
            <li className="flex items-center gap-2 font-semibold text-blue-600 dark:text-blue-400">
              <Tag className="w-4 h-4 text-blue-600 shrink-0" />
              <span>10% Discount on Next Full Plan</span>
            </li>
            <li className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
              <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>20% Discount on 5 Friends Invite (Group Plan)</span>
            </li>
            <li className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
              Best value for most students • Real guidance
            </li>
          </ul>

          {/* Action Buttons matching Page 6 */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={() => onPayAndVerify(activeFullPlan)}
              className="py-3 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1"
            >
              <span>PAY & VERIFY</span>
              <span>✓</span>
            </button>

            <button
              disabled={!isSelectedPlanVerified(activeFullPlan)}
              onClick={() => onStartAssessment(activeFullPlan?.key || 'full')}
              className={`py-3 px-2 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1 ${
                isSelectedPlanVerified(activeFullPlan)
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-75'
              }`}
              title={isSelectedPlanVerified(activeFullPlan) ? 'Start Assessment' : 'Requires verified payment for this chosen plan first'}
            >
              <span>START</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Card 3: Exam Focus - Portal + Online Class */}
        <div className="relative rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-lg flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>VIP Class</span>
            {isSelectedPlanVerified(activeExamPlan) && (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeState.formatted}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />
              <span>Exam Focus</span>
            </h3>
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Portal + Online Class
            </p>
            <p className="text-xs text-slate-500">In-person & online learning for maximum support</p>
          </div>

          {/* Single Box: 15 Days NRS 5,000 */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-center">
            <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 block">
              Full Plan + Online Class
            </span>
            <span className="text-base font-black text-slate-900 dark:text-white block mt-0.5">
              for 15 Days NRS 5,000
            </span>
            <span className="text-[10px] text-indigo-600 font-semibold">(Paid Group + Exam Focus Join)</span>
          </div>

          {/* Features list */}
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 flex-1">
            <li className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Teacher Guidance & Live Coaching</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Speaking / Reading / Listening / Writing</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>1 Full Speaking Test (Online) for newcomer/day</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Unlimited B1 level Answer Suggestions</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Personal Feedback on Test Report</span>
            </li>
          </ul>

          {/* Action Buttons matching Page 6 */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={() => onPayAndVerify(activeExamPlan)}
              className="py-3 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1"
            >
              <span>PAY & VERIFY</span>
              <span>✓</span>
            </button>

            <button
              disabled={!isSelectedPlanVerified(activeExamPlan)}
              onClick={() => onStartAssessment(activeExamPlan?.key || 'exam_focus')}
              className={`py-3 px-2 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1 ${
                isSelectedPlanVerified(activeExamPlan)
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-75'
              }`}
              title={isSelectedPlanVerified(activeExamPlan) ? 'Start Assessment' : 'Requires verified payment for this chosen plan first'}
            >
              <span>START</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Security & Verification Explanation */}
      <div className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 max-w-4xl mx-auto flex flex-col sm:flex-row items-center gap-5 text-xs text-slate-600 dark:text-slate-300">
        <ShieldCheck className="w-10 h-10 text-blue-600 shrink-0" />
        <div className="space-y-1">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm">
            Server-Validated Security & Transparent State Model
          </h4>
          <p className="leading-relaxed">
            All prices, duration windows, and discounts are calculated strictly on the backend. Clicking "Pay & Verify" reveals Dipen Tamang's official Nepal Investment Mega Bank (NIMB) payment QR card. Your plan access is enabled upon administrative audit verification.
          </p>
        </div>
      </div>
    </div>
  );
};
