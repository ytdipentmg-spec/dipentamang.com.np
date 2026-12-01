import React, { useState, useEffect } from 'react';
import { BookOpen, Headphones, Mic, PenTool, CheckCircle2, ArrowRight, Play, Clock, Sparkles, ChevronRight, Lock, RotateCcw } from 'lucide-react';
import { User, SkillType } from '../../types/index.ts';
import { getAllAttempts, resetPracticeAttempts } from '../../services/storage.ts';

interface PracticeHubPageProps {
  user: User | null;
  onLaunchSkillTest: (skill: SkillType, isPractice: boolean) => void;
  onViewReport: (attemptId: string) => void;
}

export const PracticeHubPage: React.FC<PracticeHubPageProps> = ({
  user,
  onLaunchSkillTest,
  onViewReport
}) => {
  const [attempts, setAttempts] = useState(() => getAllAttempts());

  useEffect(() => {
    const handleStorageChange = () => {
      setAttempts(getAllAttempts());
    };
    window.addEventListener('upskillpro_storage_changed', handleStorageChange);
    return () => window.removeEventListener('upskillpro_storage_changed', handleStorageChange);
  }, []);

  const candidateId = user?.id;
  const practiceAttempts = attempts.filter(a => a.isPractice && (!candidateId || a.candidateId === candidateId));

  // Check which practice tests are completed
  const isReadingDone = practiceAttempts.some(a => a.skill === 'reading' || a.skill === 'all');
  const isListeningDone = practiceAttempts.some(a => a.skill === 'listening' || a.skill === 'all');
  const isSpeakingDone = practiceAttempts.some(a => a.skill === 'speaking' || a.skill === 'all');
  const isWritingDone = practiceAttempts.some(a => a.skill === 'writing' || a.skill === 'all');

  const isAllPracticeCompleted = isReadingDone && isListeningDone && isSpeakingDone && isWritingDone;
  const completedPracticeCount = [isReadingDone, isListeningDone, isSpeakingDone, isWritingDone].filter(Boolean).length;

  const handleStartFresh = (andLaunch: boolean = true) => {
    resetPracticeAttempts(user?.id, user?.name || 'Candidate');
    setAttempts(getAllAttempts());
    if (andLaunch) {
      onLaunchSkillTest('reading', true);
    }
  };

  const latestPractice = practiceAttempts[0];
  const practiceScores = practiceAttempts
    .map(a => a.scoreOutOf56 ?? Math.round(((a.weightedScorePercentage || 60) / 100) * 56));
  const displayScoreOutOf56 = latestPractice?.scoreOutOf56 ?? (practiceScores.length > 0
    ? Math.round(practiceScores.reduce((a, b) => a + b, 0) / practiceScores.length)
    : 33);
  const displayCefr = displayScoreOutOf56 >= 39 ? 'B1' : displayScoreOutOf56 >= 25 ? 'A2' : 'A1';

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      {/* Title Header matching Page 8 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Practice Test
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Canonical practice experiences aligned exactly with the official examination demonstration videos. Questions are fixed and never randomized.
          </p>
        </div>
        {completedPracticeCount > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleStartFresh(true)}
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-500/20"
              title="Reset practice test and start fresh from the beginning (Reading Part 1)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Fresh from Beginning</span>
            </button>
            <button
              onClick={() => handleStartFresh(false)}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Reset all 4 practice skills to uncompleted"
            >
              <span>Reset Skills</span>
            </button>
          </div>
        )}
      </div>

      {/* 4 Practice Modules matching Page 8 of template */}
      <div className="space-y-3.5">
        {/* Reading Module */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-bold text-xl">
              📖
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Reading
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs font-semibold ${isReadingDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  {isReadingDone ? '5/5 Complete' : '0/5 Complete'}
                </span>
                <span className="text-[11px] text-slate-400">• 25 Minutes</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {isReadingDone ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40">
                <CheckCircle2 className="w-4 h-4" />
                <span>5/5 Completed</span>
              </span>
            ) : null}
            <button
              onClick={() => onLaunchSkillTest('reading', true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>{isReadingDone ? 'Retake Test' : 'Start Test'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Listening Module */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center font-bold text-xl">
              🎧
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Listening
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs font-semibold ${isListeningDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  {isListeningDone ? '5/5 Complete' : '0/5 Complete'}
                </span>
                <span className="text-[11px] text-slate-400">• 25 Minutes</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {isListeningDone ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40">
                <CheckCircle2 className="w-4 h-4" />
                <span>5/5 Completed</span>
              </span>
            ) : null}
            <button
              onClick={() => onLaunchSkillTest('listening', true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>{isListeningDone ? 'Retake Test' : 'Start Test'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Speaking Module */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center font-bold text-xl">
              🎤
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Speaking
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs font-semibold ${isSpeakingDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  {isSpeakingDone ? '5/5 Complete' : '0/5 Complete'}
                </span>
                <span className="text-[11px] text-slate-400">• 5 Parts</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {isSpeakingDone ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40">
                <CheckCircle2 className="w-4 h-4" />
                <span>5/5 Completed</span>
              </span>
            ) : null}
            <button
              onClick={() => onLaunchSkillTest('speaking', true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>{isSpeakingDone ? 'Retake Test' : 'Start Test'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Writing Module */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center font-bold text-xl">
              ✍
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Writing
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs font-semibold ${isWritingDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  {isWritingDone ? '2/2 Complete' : '0/2 Complete'}
                </span>
                <span className="text-[11px] text-slate-400">• 30 Minutes</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {isWritingDone ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40">
                <CheckCircle2 className="w-4 h-4" />
                <span>2/2 Completed</span>
              </span>
            ) : null}
            <button
              onClick={() => onLaunchSkillTest('writing', true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>{isWritingDone ? 'Retake Test' : 'Start Test'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Practice Report Banner matching Page 11 & 12 of template */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-850 border border-blue-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        {isAllPracticeCompleted ? (
          <>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Official Scaled Practice Score: {displayScoreOutOf56} / 56 ({displayCefr})</span>
              </div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                Official Scaled Practice Result
              </h4>
              <p className="text-xs text-slate-500">
                View your official scaled practice test result and estimated CEFR benchmark grade.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                onClick={() => handleStartFresh(true)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-500/20"
                title="Reset all practice skills and start fresh from beginning (Reading Part 1)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Fresh from Beginning</span>
              </button>
              <button
                onClick={() => onViewReport(practiceAttempts[0]?.id || 'att_practice_daya')}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>View Result</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                <span>Practice Progress: {completedPracticeCount} / 4 Skills Completed</span>
              </div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                Official Scaled Practice Result (Locked)
              </h4>
              <p className="text-xs text-slate-500">
                Official Scaled Practice Result (Total out of 56) unlocks after completing all 4 skills: Reading, Listening, Speaking, and Writing.
              </p>
            </div>

            <button
              onClick={() => {
                if (!isReadingDone) onLaunchSkillTest('reading', true);
                else if (!isListeningDone) onLaunchSkillTest('listening', true);
                else if (!isSpeakingDone) onLaunchSkillTest('speaking', true);
                else if (!isWritingDone) onLaunchSkillTest('writing', true);
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700 text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Complete Next Skill ({completedPracticeCount}/4)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
