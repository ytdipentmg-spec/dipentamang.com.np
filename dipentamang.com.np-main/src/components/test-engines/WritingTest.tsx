import React, { useState, useEffect, useRef } from 'react';
import { Clock, CheckCircle, AlertCircle, Sparkles, BookOpen, ArrowRight, ShieldCheck } from 'lucide-react';
import { QuestionItem, TestAttempt, AIEvaluationReport } from '../../types/index.ts';
import { requestAIEvaluation } from '../../services/aiService.ts';
import { saveAttempt } from '../../services/storage.ts';

interface WritingTestProps {
  questions: QuestionItem[];
  isPractice: boolean;
  candidateName: string;
  candidateId: string;
  planKey?: any;
  planName?: string;
  onComplete: (attempt: TestAttempt) => void;
  onExit: () => void;
}

export const WRITING_PART_META: Record<number, {
  name: string;
  timeLimitSec: number;
  timeLimitFormatted: string;
  weightContribution: string;
  weightPercent: number;
  primaryFocus: string;
}> = {
  1: {
    name: 'Personal Email',
    timeLimitSec: 900,
    timeLimitFormatted: '15:00',
    weightContribution: '15%',
    weightPercent: 15,
    primaryFocus: 'Informal tone; task completion; min 50 words'
  },
  2: {
    name: 'Formal reply / job application',
    timeLimitSec: 900,
    timeLimitFormatted: '15:00',
    weightContribution: '15%',
    weightPercent: 15,
    primaryFocus: 'Formal register; task completion; min 50 words'
  }
};

export const WritingTest: React.FC<WritingTestProps> = ({
  questions,
  isPractice,
  candidateName,
  candidateId,
  planKey,
  planName,
  onComplete,
  onExit
}) => {
  const [currentPart, setCurrentPart] = useState<number>(1);
  const [testStarted, setTestStarted] = useState<boolean>(false);
  // Strict 15:00 (900s) per task
  const [partTimeRemaining, setPartTimeRemaining] = useState<number>(900);
  // Strict 30:00 (1800s) total writing test
  const [totalTimeRemaining, setTotalTimeRemaining] = useState<number>(1800);
  const [answers, setAnswers] = useState<Record<number, string>>({
    1: '',
    2: ''
  });
  const [evaluations, setEvaluations] = useState<Record<number, AIEvaluationReport>>({});
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [autosaveNotice, setAutosaveNotice] = useState<string>('Autosaved');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const currentQ = questions.find(q => q.part === currentPart) || questions[0];
  const currentText = answers[currentPart] || '';
  const currentWordCount = currentText.trim().split(/\s+/).filter(Boolean).length;

  // Total 30:00 countdown timer
  useEffect(() => {
    if (!testStarted) return;
    const totalTimer = setInterval(() => {
      setTotalTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(totalTimer);
          handleTaskSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(totalTimer);
  }, [testStarted]);

  // Separate Task countdown timer for 15 minutes per task
  useEffect(() => {
    if (!testStarted) return;
    const timer = setInterval(() => {
      setPartTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTaskSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [testStarted, currentPart]);

  // Autosave simulated persistence
  useEffect(() => {
    if (currentText) {
      setAutosaveNotice('Saving...');
      const timeout = setTimeout(() => setAutosaveNotice('Autosaved'), 600);
      return () => clearTimeout(timeout);
    }
  }, [currentText]);

  const handleStartTask = () => {
    setTestStarted(true);
    setPartTimeRemaining(900);
  };

  const handleTaskSubmit = async () => {
    setIsEvaluating(true);

    const evalReport = await requestAIEvaluation({
      skill: 'writing',
      part: currentPart,
      promptText: currentQ.promptText,
      studentAnswer: currentText,
      wordCount: currentWordCount,
      timeSpentSeconds: 900 - partTimeRemaining
    });

    const updatedEvals = { ...evaluations, [currentPart]: evalReport };
    setEvaluations(updatedEvals);
    setIsEvaluating(false);

    if (currentPart === 1) {
      setCurrentPart(2);
      setPartTimeRemaining(900);
      setTestStarted(false); // Show instructions modal for Part 2
    } else {
      // Both tasks finished!
      finalizeWritingAttempt(updatedEvals);
    }
  };

  const finalizeWritingAttempt = (finalEvals: Record<number, AIEvaluationReport>) => {
    const avgScore = Math.round(
      ((finalEvals[1]?.totalWeightedScore || 70) + (finalEvals[2]?.totalWeightedScore || 70)) / 2
    );

    const attempt: TestAttempt = {
      id: 'att_wrt_' + Date.now(),
      candidateId,
      candidateName,
      isPractice,
      planKey: planKey || (isPractice ? undefined : 'full'),
      planName: planName || (isPractice ? 'Practice Test' : 'Full Plan (With Offers)'),
      skill: 'writing',
      questionsSnapshot: questions,
      answers,
      evaluations: {
        'wrt_1': finalEvals[1],
        'wrt_2': finalEvals[2]
      },
      scoreOutOf56: Math.round((avgScore / 100) * 56),
      weightedScorePercentage: avgScore,
      overallCefrLevel: avgScore >= 75 ? 'B1' : avgScore >= 50 ? 'A2' : 'A1',
      status: 'submitted',
      startedAt: new Date(Date.now() - (1800 - totalTimeRemaining) * 1000).toISOString(),
      completedAt: new Date().toISOString(),
      durationSeconds: 1800 - totalTimeRemaining,
      certificateEligible: !isPractice && planKey === 'full',
    };

    saveAttempt(attempt);
    onComplete(attempt);
  };

  const formatMinSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Auto move cursor to last alphabet of words at writing part 1 and part 2 (Practice & Paid Plan)
  const moveCursorToEnd = () => {
    if (textareaRef.current) {
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  };

  // Keep cursor at last alphabet when starting or switching parts
  useEffect(() => {
    if (testStarted) {
      const timer = setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          moveCursorToEnd();
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [testStarted, currentPart]);

  // Rule: Auto move cursor to last alphabet of words & prevent block word highlighting
  const handleSelection = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const len = target.value.length;
    target.setSelectionRange(len, len);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Prevent Select-All (Ctrl+A / Cmd+A)
    if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) {
      e.preventDefault();
      return;
    }
    // Prevent Shift + Arrow keys / Home / End selection
    if (e.shiftKey && (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End' || e.key === 'PageUp' || e.key === 'PageDown')) {
      e.preventDefault();
      return;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onExit}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            title="Exit Test"
          >
            ✕
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              Task {currentPart} / 2
            </span>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              Writing Section ({WRITING_PART_META[currentPart]?.name})
            </span>
          </div>
        </div>

        {/* Dual Timers: Task Timer + Overall Section Timer */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 hidden md:inline">{autosaveNotice}</span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-mono font-bold text-blue-700 dark:text-blue-300">
            <Clock className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>Task: {formatMinSec(partTimeRemaining)}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Total: {formatMinSec(totalTimeRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-3xl mx-auto w-full px-4 py-8 flex-1 flex flex-col justify-center">
        {!testStarted ? (
          /* Instructions Screen */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center font-bold text-lg">
                ✍
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Writing Part {currentPart}: {WRITING_PART_META[currentPart]?.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {WRITING_PART_META[currentPart]?.primaryFocus}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Task Time Limit</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">15:00 Strict</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Word Requirement</span>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400 font-mono">Min 50 Words</span>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200 font-medium">
              <p>• Strict task timing: <strong>15 minutes</strong> for Part {currentPart}.</p>
              <p>• Write at least <strong>50 words</strong>.</p>
              <p>• Test environment security: Word block selection is disabled. Characters must be edited individually with Backspace/Delete.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <p className="font-bold text-slate-800 dark:text-slate-100">Before you start:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>For the next 15 minutes, you will be taking a secure test.</li>
                <li>You will be working under strict test conditions.</li>
                <li>You cannot leave this part of the test once started.</li>
              </ul>
            </div>

            <button
              onClick={handleStartTask}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm tracking-wider uppercase shadow-md shadow-blue-500/25 transition-all"
            >
              Start Part {currentPart} (15:00)
            </button>
          </div>
        ) : (
          /* Task Editor Screen */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            {/* Task Stimulus & Prompt */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {currentQ.promptTitle}
                </p>
              </div>
              {currentQ.stimulusText && (
                <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {currentQ.stimulusText}
                </div>
              )}
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-pre-line">
                {currentQ.promptText}
              </div>
            </div>

            {/* Writing Input Area */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Write at least 50 words.</span>
                <span className={`px-2 py-0.5 rounded-md ${
                  currentWordCount >= 50
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {currentWordCount} Word{currentWordCount !== 1 ? 's' : ''}
                </span>
              </div>

              <textarea
                ref={textareaRef}
                rows={9}
                value={currentText}
                onChange={(e) => {
                  const val = e.target.value;
                  setAnswers({ ...answers, [currentPart]: val });
                  requestAnimationFrame(() => {
                    moveCursorToEnd();
                  });
                }}
                onClick={(e) => {
                  const len = e.currentTarget.value.length;
                  e.currentTarget.setSelectionRange(len, len);
                }}
                onFocus={(e) => {
                  const len = e.currentTarget.value.length;
                  e.currentTarget.setSelectionRange(len, len);
                }}
                onKeyUp={(e) => {
                  const len = e.currentTarget.value.length;
                  e.currentTarget.setSelectionRange(len, len);
                }}
                onSelect={handleSelection}
                onKeyDown={handleKeyDown}
                onCopy={(e) => e.preventDefault()}
                onCut={(e) => e.preventDefault()}
                placeholder="Type your answer here..."
                className="w-full p-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden resize-y font-sans leading-relaxed select-none"
              />
              <p className="text-[11px] text-slate-400 italic">
                * Note: Block word selection is disabled. Characters must be deleted one by one using Backspace.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-2">
              <button
                disabled={isEvaluating}
                onClick={handleTaskSubmit}
                className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all disabled:opacity-50"
              >
                {isEvaluating ? 'Evaluating Writing...' : `Submit Task ${currentPart}`}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="text-center py-4 text-[11px] text-slate-400 border-t border-slate-200 dark:border-slate-800">
        © 2026 Dipen Tamang • Upskill Pro Writing Assessment Engine
      </div>
    </div>
  );
};

