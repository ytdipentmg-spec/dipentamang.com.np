import React from 'react';
import {
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Headphones,
  Mic,
  PenTool,
  Lock,
  X,
  Sparkles,
  Award
} from 'lucide-react';
import { SkillType, TestAttempt } from '../../types/index.ts';

interface SkillCompletedModalProps {
  isOpen: boolean;
  onClose: () => void;
  attempt: TestAttempt | null;
  completedSkills: SkillType[];
  isPractice: boolean;
  onContinueNextSkill: (skill: SkillType) => void;
  onReturnToHub: () => void;
}

const ALL_SKILLS: { key: SkillType; label: string; icon: any; duration: string }[] = [
  { key: 'reading', label: 'Reading', icon: BookOpen, duration: '25 Min' },
  { key: 'listening', label: 'Listening', icon: Headphones, duration: '25 Min' },
  { key: 'speaking', label: 'Speaking', icon: Mic, duration: '21 Min' },
  { key: 'writing', label: 'Writing', icon: PenTool, duration: '30 Min' }
];

export const SkillCompletedModal: React.FC<SkillCompletedModalProps> = ({
  isOpen,
  onClose,
  attempt,
  completedSkills,
  isPractice,
  onContinueNextSkill,
  onReturnToHub
}) => {
  if (!isOpen || !attempt) return null;

  const completedCount = completedSkills.length;
  const remainingSkills = ALL_SKILLS.filter(s => !completedSkills.includes(s.key));
  const nextSkill = remainingSkills[0];

  const currentSkillName = attempt.skill.charAt(0).toUpperCase() + attempt.skill.slice(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs cursor-pointer animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 animate-in zoom-in-95 cursor-default text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Skill Submitted
                </span>
                <span className="text-xs text-slate-400">
                  {isPractice ? 'Practice Mode' : `${attempt.planName || 'Plan Assessment'}`}
                </span>
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {currentSkillName} Completed!
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice: No single-skill result provided. Must complete all 4 skills */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 space-y-2">
          <div className="flex items-center gap-2 text-xs font-black text-amber-900 dark:text-amber-200 uppercase tracking-wide">
            <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Overall Completion Required</span>
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            As per examination standards, individual skill results are not issued in isolation. Your <strong className="font-bold">{isPractice ? 'Official Practice Assessment Result' : 'Official Mock Test Report (100% Weighted Score)'}</strong> will be generated after completing all 4 skills.
          </p>
        </div>

        {/* Progress Matrix */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-500 uppercase tracking-wider">
              Overall Completion Progress
            </span>
            <span className="text-blue-600 dark:text-blue-400 font-black">
              {completedCount} of 4 Skills Done ({Math.round((completedCount / 4) * 100)}%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500 rounded-full"
              style={{ width: `${(completedCount / 4) * 100}%` }}
            />
          </div>

          {/* 4 Skills Status Cards */}
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            {ALL_SKILLS.map((skill) => {
              const isDone = completedSkills.includes(skill.key);
              const isCurrent = attempt.skill === skill.key;
              const Icon = skill.icon;
              const completionLabel = skill.key === 'writing'
                ? (isDone ? '2/2 Complete' : '0/2 Complete')
                : (isDone ? '5/5 Complete' : '0/5 Complete');

              return (
                <div
                  key={skill.key}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                    isDone
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : isCurrent
                      ? 'border-blue-400 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isDone
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        {skill.label}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {completionLabel} • {skill.duration}
                      </span>
                    </div>
                  </div>

                  <div>
                    {isDone ? (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{completionLabel}</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{completionLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          {nextSkill ? (
            <button
              onClick={() => onContinueNextSkill(nextSkill.key)}
              className="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continue to Next Skill: {nextSkill.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}

          <button
            onClick={onReturnToHub}
            className="w-full py-3 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Return to {isPractice ? 'Practice Test Hub' : 'My Space'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
