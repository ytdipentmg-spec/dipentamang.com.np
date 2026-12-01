import React from 'react';
import {
  BookOpen,
  Headphones,
  Mic,
  PenTool,
  CheckCircle2,
  Clock,
  ArrowRight,
  X,
  Sparkles,
  Award,
  Lock,
  RotateCcw
} from 'lucide-react';
import { SkillType, TestAttempt, User } from '../../types/index.ts';
import { getAllAttempts, resetPaidPlanSession } from '../../services/storage.ts';
import { PlanRemainingTimeLiveBadge } from '../common/PlanRemainingTimeLiveBadge.tsx';

interface AssessmentSkillSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  planKey: string;
  planName: string;
  onLaunchSkill: (skill: SkillType) => void;
  onViewReport: (attemptId: string) => void;
  onViewCertificate?: () => void;
}

const ASSESSMENT_SKILLS: {
  key: SkillType;
  label: string;
  icon: any;
  duration: string;
  parts: string;
  desc: string;
}[] = [
  {
    key: 'reading',
    label: 'Reading Assessment',
    icon: BookOpen,
    duration: '25 Minutes',
    parts: '5 Parts',
    desc: 'Gap fill, multiple choice, form filling, and passage comprehension.'
  },
  {
    key: 'listening',
    label: 'Listening Assessment',
    icon: Headphones,
    duration: '25 Minutes',
    parts: '5 Parts',
    desc: 'Audio playback, chronological ordering, and exact date gap-fill.'
  },
  {
    key: 'speaking',
    label: 'Speaking Assessment',
    icon: Mic,
    duration: '21 Minutes',
    parts: '5 Parts',
    desc: 'Personal intro, image narration, structured response, and voice message.'
  },
  {
    key: 'writing',
    label: 'Writing Assessment',
    icon: PenTool,
    duration: '30 Minutes',
    parts: '2 Tasks',
    desc: 'Workplace email correspondence and formal structured report.'
  }
];

export const AssessmentSkillSelectorModal: React.FC<AssessmentSkillSelectorModalProps> = ({
  isOpen,
  onClose,
  user,
  planKey,
  planName,
  onLaunchSkill,
  onViewReport,
  onViewCertificate
}) => {
  if (!isOpen) return null;

  const allAttempts = getAllAttempts();
  const userPlanAttempts = user
    ? allAttempts.filter(a => a.candidateId === user.id && !a.isPractice && !a.archived)
    : [];

  const completedSkills: SkillType[] = [];
  ASSESSMENT_SKILLS.forEach(s => {
    if (userPlanAttempts.some(a => a.skill === s.key || a.skill === 'all')) {
      completedSkills.push(s.key);
    }
  });

  const isAll4Done = completedSkills.length === 4;
  const latestAttempt = userPlanAttempts[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs cursor-pointer animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 animate-in zoom-in-95 cursor-default text-left max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300">
                Official Examination Session
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                {planName}
              </span>
              <PlanRemainingTimeLiveBadge user={user} variant="badge" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Assessment Skills Selector
            </h3>
            <p className="text-xs text-slate-500">
              Complete each of the 4 skill modules under timed examination conditions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {completedSkills.length > 0 && (
              <button
                onClick={() => {
                  resetPaidPlanSession(user?.id, user?.name || 'Candidate');
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                title="Reset paid plan skills and start fresh from beginning (0/5 and 0/2 Complete)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Skills</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Callout */}
        {isAll4Done ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5">
              <Award className="w-6 h-6 text-emerald-200 shrink-0" />
              <div>
                <h4 className="font-extrabold text-sm">All 4 Skills Completed!</h4>
                <p className="text-xs text-emerald-100">
                  Your Official Mock Test Report (Full Plan) is ready.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => {
                  onClose();
                  if (latestAttempt) onViewReport(latestAttempt.id);
                }}
                className="px-4 py-2 rounded-xl bg-white text-teal-800 font-bold text-xs hover:bg-emerald-50 transition-colors shadow-xs"
              >
                View Report / Certificate
              </button>
              <button
                onClick={() => {
                  resetPaidPlanSession(user?.id, user?.name || 'Candidate');
                  onClose();
                  onLaunchSkill('reading');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                title="Reset skills and start fresh from Reading Part 1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Fresh</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-teal-900 dark:text-teal-200">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Overall Completion Required for Official Report</span>
              </span>
              <span className="font-mono text-teal-600 dark:text-teal-400">
                {completedSkills.length} / 4 Completed
              </span>
            </div>
            <p className="text-xs text-teal-800/80 dark:text-teal-300 leading-relaxed">
              Official Mock Test Report (Full Plan) is issued after completing all 4 skills with 100% weighted score marking. Choose an incomplete skill below to start.
            </p>
          </div>
        )}

        {/* 4 Skills List */}
        <div className="space-y-3">
          {ASSESSMENT_SKILLS.map((skill) => {
            const isDone = completedSkills.includes(skill.key);
            const Icon = skill.icon;
            const completionLabel = skill.key === 'writing'
              ? (isDone ? '2/2 Complete' : '0/2 Complete')
              : (isDone ? '5/5 Complete' : '0/5 Complete');

            return (
              <div
                key={skill.key}
                className="p-4 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-base shrink-0 ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {skill.label}
                      </h4>
                      {isDone ? (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{completionLabel}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{completionLabel}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs mt-0.5">
                      <span className={`font-bold ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                        {completionLabel}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="font-mono text-slate-400">{skill.duration}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {skill.desc}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-auto flex justify-end">
                  <button
                    onClick={() => {
                      onClose();
                      onLaunchSkill(skill.key);
                    }}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-xs cursor-pointer ${
                      isDone
                        ? 'border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
                    }`}
                  >
                    <span>{isDone ? 'Retake' : 'Start'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
