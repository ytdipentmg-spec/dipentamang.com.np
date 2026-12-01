import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { User } from '../../types/index.ts';
import { expireUserPlan } from '../../services/storage.ts';

interface PlanRemainingTimeLiveBadgeProps {
  user: User | null;
  variant?: 'badge' | 'card' | 'inline' | 'header';
  className?: string;
  onExpire?: () => void;
}

export const PlanRemainingTimeLiveBadge: React.FC<PlanRemainingTimeLiveBadgeProps> = ({
  user,
  variant = 'badge',
  className = '',
  onExpire
}) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    // Tick every 1 second live
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (
      user &&
      user.role !== 'admin' &&
      user.planStatus === 'active' &&
      user.planExpiresAt &&
      new Date(user.planExpiresAt).getTime() <= Date.now()
    ) {
      expireUserPlan(user.id);
      onExpire?.();
    }
  }, [user?.id, user?.role, user?.planStatus, user?.planExpiresAt]);

  if (!user) {
    if (variant === 'card') {
      return (
        <div className={`p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-center min-w-[200px] space-y-1 ${className}`}>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
            Plan Remaining Time
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-slate-400">
            00d 00h 00m 00s
          </div>
          <span className="text-[10px] text-slate-400 block">No Active Plan</span>
        </div>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 ${className}`}>
        <Clock className="w-3.5 h-3.5 text-slate-400" />
        <span>00d 00h 00m 00s</span>
      </span>
    );
  }

  // Admin account has unlimited / permanent active status
  if (user.role === 'admin') {
    if (variant === 'card') {
      return (
        <div className={`p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 text-center min-w-[200px] space-y-1 ${className}`}>
          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest block flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Plan Remaining Time</span>
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
            365d Active
          </div>
          <span className="text-[10px] text-amber-700 dark:text-amber-300 block font-semibold">Admin Unlimited Access</span>
        </div>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 ${className}`}>
        <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
        <span>★ 365d Active (Admin)</span>
      </span>
    );
  }

  // Pending verification
  if (user.planStatus === 'pending_verification') {
    if (variant === 'card') {
      return (
        <div className={`p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-center min-w-[200px] space-y-1 ${className}`}>
          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest block">
            Plan Remaining Time
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-amber-600 dark:text-amber-400 animate-pulse">
            Verification Pending
          </div>
          <span className="text-[10px] text-amber-700 dark:text-amber-300 block">Admin verifying payment live</span>
        </div>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 ${className}`}>
        <Clock className="w-3.5 h-3.5 animate-spin" />
        <span>Verification Pending</span>
      </span>
    );
  }

  // Active plan with expiry
  if (user.planStatus === 'active' && user.planExpiresAt) {
    const expiresTime = new Date(user.planExpiresAt).getTime();
    const now = Date.now();
    const diffMs = expiresTime - now;

    if (diffMs > 0) {
      const totalSec = Math.ceil(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      const pad = (n: number) => n.toString().padStart(2, '0');
      const formatted = `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;

      if (variant === 'card') {
        return (
          <div className={`p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-center min-w-[200px] space-y-1 shadow-xs ${className}`}>
            <div className="flex items-center justify-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-widest">
                Plan Remaining Time (Live)
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-emerald-700 dark:text-emerald-300 tracking-tight">
              {formatted}
            </div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-semibold">
              Live Real-Time Countdown
            </span>
          </div>
        );
      }

      if (variant === 'header') {
        return (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300/80 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-mono font-bold shadow-2xs ${className}`}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] uppercase tracking-wider font-sans font-bold text-emerald-900 dark:text-emerald-200">Plan:</span>
            <span>{formatted}</span>
          </div>
        );
      }

      return (
        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-700 shadow-2xs ${className}`}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>{formatted}</span>
        </span>
      );
    }
  }

  const isExplicitNone = user.planStatus === 'none';

  // Plan none or expired
  if (variant === 'card') {
    return (
      <div className={`p-4 rounded-2xl ${isExplicitNone ? 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700' : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'} border text-center min-w-[200px] space-y-1 ${className}`}>
        <span className={`text-[11px] font-bold uppercase tracking-widest block flex items-center justify-center gap-1 ${isExplicitNone ? 'text-slate-500 dark:text-slate-400' : 'text-rose-500 dark:text-rose-400'}`}>
          {isExplicitNone ? <Clock className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
          <span>Plan Remaining Time</span>
        </span>
        <div className={`text-xl sm:text-2xl font-black font-mono ${isExplicitNone ? 'text-slate-400' : 'text-rose-600 dark:text-rose-400'}`}>
          00d 00h 00m 00s
        </div>
        <span className={`text-[10px] block font-bold ${isExplicitNone ? 'text-slate-500 dark:text-slate-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {isExplicitNone ? 'No Active Plan' : 'Plan Unactive (Expired)'}
        </span>
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-mono font-bold ${
        isExplicitNone
          ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400'
      } ${className}`}>
        {isExplicitNone ? <Clock className="w-3 h-3 text-slate-400" /> : <AlertTriangle className="w-3 h-3 text-rose-500" />}
        <span>{isExplicitNone ? 'No Active Plan' : 'Plan Unactive (Expired)'}</span>
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${
      isExplicitNone
        ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700'
        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400 border-rose-300'
    } ${className}`}>
      {isExplicitNone ? <Clock className="w-3.5 h-3.5 text-slate-400" /> : <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />}
      <span>{isExplicitNone ? 'No Active Plan' : 'Plan Unactive (Expired)'}</span>
    </span>
  );
};
