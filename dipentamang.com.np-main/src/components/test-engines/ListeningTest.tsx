import React, { useState, useEffect } from 'react';
import { Volume2, Play, Square, Clock, CheckCircle2, ArrowUp, ArrowDown, Check, AlertCircle, XCircle, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { QuestionItem, TestAttempt } from '../../types/index.ts';
import { playExaminerPrompt, stopExaminerPrompt } from '../../services/speechService.ts';
import { saveAttempt } from '../../services/storage.ts';
import { DateCalendarModal } from '../modals/DateCalendarModal.tsx';

interface ListeningTestProps {
  questions: QuestionItem[];
  isPractice: boolean;
  candidateName: string;
  candidateId: string;
  planKey?: any;
  planName?: string;
  onComplete: (attempt: TestAttempt) => void;
  onExit: () => void;
}

const LISTENING_PART_META: Record<number, {
  name: string;
  timeLimitSec: number;
  timeLimitFormatted: string;
  weightContribution: string;
  weightPercent: number;
  primaryFocus: string;
}> = {
  1: {
    name: 'Chat with a colleague',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Informal office conversation, self-corrections and follow-up instructions'
  },
  2: {
    name: 'Order the information',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Sequence markers such as first, then, next and finally'
  },
  3: {
    name: 'Fill in the gap',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Exact words, numbers, times, dates and locations'
  },
  4: {
    name: 'Multiple Choice',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Comprehension of announcements and messages'
  },
  5: {
    name: 'Multiple Choice (Extended)',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Comprehension of longer workplace audio'
  }
};

export const ListeningTest: React.FC<ListeningTestProps> = ({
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
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [testStarted, setTestStarted] = useState<boolean>(false);
  // Separate Part timer: 5 minutes (300 sec) per part
  const [partTimeRemaining, setPartTimeRemaining] = useState<number>(300);
  // Total Listening section timer: 25 minutes (1500 sec)
  const [totalTimeRemaining, setTotalTimeRemaining] = useState<number>(1500);

  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [playCount, setPlayCount] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, any>>({});
  const [orderedList, setOrderedList] = useState<string[]>([]);
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [showPartCompletedModal, setShowPartCompletedModal] = useState<boolean>(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState<boolean>(false);
  const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);

  const partQuestions = questions.filter(q => q.part === currentPart);
  const currentQ = partQuestions[currentQIndex] || questions[0];

  const isDateQuestion = currentPart === 3 && (currentQ.questionNumber === 3 || currentQ.id === 'lst_p3_3');

  // Overall 25 min timer
  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => {
      setTotalTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinishTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [testStarted]);

  // Separate Part timer: 5 minutes (300 sec) per part
  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => {
      setPartTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handlePartTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [testStarted, currentPart]);

  // Immediately stop any playing audio
  const stopAudioPrompt = () => {
    stopExaminerPrompt();
    setIsPlayingAudio(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopExaminerPrompt();
    };
  }, []);

  const handlePartTimeout = () => {
    stopAudioPrompt();
    if (currentPart === 2) {
      setSelectedAnswers(prev => ({
        ...prev,
        [currentQ.id]: orderedList
      }));
    } else if (currentPart === 3) {
      setSelectedAnswers(prev => ({
        ...prev,
        [currentQ.id]: textAnswer.trim()
      }));
    }
    setShowPartCompletedModal(true);
  };

  useEffect(() => {
    setPlayCount(0);
    setTextAnswer('');
    if (currentPart === 2 && currentQ.options) {
      setOrderedList([...currentQ.options]);
    }
  }, [currentPart, currentQIndex]);

  const handleStartPart = () => {
    stopAudioPrompt();
    setTestStarted(true);
    setCurrentQIndex(0);
    setPartTimeRemaining(300);
    setShowPartCompletedModal(false);
    setShowAnswerSheet(false);
    setShowCalendarModal(false);
  };

  const handleContinueNextPart = () => {
    stopAudioPrompt();
    setShowPartCompletedModal(false);
    setShowAnswerSheet(false);
    setShowCalendarModal(false);

    if (currentPart < 5) {
      setCurrentPart(currentPart + 1);
      setCurrentQIndex(0);
      setPartTimeRemaining(300);
      setTestStarted(false);
    } else {
      handleFinishTest();
    }
  };

  const playAudioPrompt = (textToSpeak?: string) => {
    const text = textToSpeak || currentQ.audioTranscript || currentQ.promptText;
    if (!text || isPlayingAudio) return;

    setIsPlayingAudio(true);
    setPlayCount(prev => prev + 1);

    playExaminerPrompt(text, () => {
      setIsPlayingAudio(false);
    });
  };

  const moveOrderItem = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= orderedList.length) return;
    const copy = [...orderedList];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;
    setOrderedList(copy);
  };

  const handleNextQuestion = () => {
    // CRITICAL: Stop audio immediately after clicking submit button
    stopAudioPrompt();

    // Save current question's answer
    if (currentPart === 2) {
      setSelectedAnswers(prev => ({
        ...prev,
        [currentQ.id]: orderedList
      }));
    } else if (currentPart === 3) {
      setSelectedAnswers(prev => ({
        ...prev,
        [currentQ.id]: textAnswer.trim()
      }));
    }

    if (currentQIndex + 1 < partQuestions.length) {
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
    } else {
      // Part finished! Show Part Completed modal
      setShowPartCompletedModal(true);
    }
  };

  const handleFinishTest = () => {
    // Stop audio immediately when finishing test
    stopAudioPrompt();

    // Score calculation
    let correctCount = 0;
    let totalAssessable = 0;

    questions.forEach(q => {
      totalAssessable++;
      const candidateAns = selectedAnswers[q.id];

      if (q.part === 2) {
        // Ordering check
        const givenList = candidateAns as string[] || [];
        const originalList = q.options || [];
        if (givenList.length > 0 && givenList[0] === originalList[0]) correctCount++;
      } else if (q.part === 3) {
        // Exact spelling/number check with date format tolerance
        const target = (q.correctAnswer || '').toString().trim().toLowerCase();
        const given = (candidateAns || '').toString().trim().toLowerCase();
        const isDateQ = target.includes('november') || q.id === 'lst_p3_3' || q.promptTitle?.toLowerCase().includes('date');
        if (isDateQ && given.includes('17') && given.includes('nov')) {
          correctCount++;
        } else if (given.includes(target) || target.includes(given)) {
          correctCount++;
        }
      } else if (typeof q.correctAnswer === 'number') {
        if (candidateAns === q.correctAnswer) correctCount++;
      }
    });

    const percent = Math.round((correctCount / (totalAssessable || 1)) * 100);
    const scoreOutOf56 = Math.round((percent / 100) * 56);
    const cefr: 'A1' | 'A2' | 'B1' = percent >= 70 ? 'B1' : percent >= 45 ? 'A2' : 'A1';

    const attempt: TestAttempt = {
      id: 'att_lst_' + Date.now(),
      candidateId,
      candidateName,
      isPractice,
      planKey: planKey || (isPractice ? undefined : 'full'),
      planName: planName || (isPractice ? 'Practice Test' : 'Full Plan (With Offers)'),
      skill: 'listening',
      questionsSnapshot: questions,
      answers: selectedAnswers,
      scoreOutOf56,
      weightedScorePercentage: percent,
      overallCefrLevel: cefr,
      status: 'submitted',
      startedAt: new Date(Date.now() - (1500 - totalTimeRemaining) * 1000).toISOString(),
      completedAt: new Date().toISOString(),
      durationSeconds: 1500 - totalTimeRemaining,
      certificateEligible: !isPractice && planKey === 'full'
    };

    saveAttempt(attempt);
    onComplete(attempt);
  };

  const formatMinSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between">
      {/* Top Test Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              stopAudioPrompt();
              onExit();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            title="Exit Test"
          >
            ✕
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              Part {currentPart} / 5
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Question {currentQIndex + 1} of {partQuestions.length}
            </span>
          </div>
        </div>

        {/* Dual Timers: Part Timer + Overall Section Timer */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-mono font-bold text-blue-700 dark:text-blue-300">
            <Clock className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>Part: {formatMinSec(partTimeRemaining)}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Total: {formatMinSec(totalTimeRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 flex flex-col justify-center">
        {!testStarted ? (
          /* Instructions Dialog */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center font-bold text-lg">
                🎧
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Listening Part {currentPart}: {LISTENING_PART_META[currentPart]?.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {LISTENING_PART_META[currentPart]?.primaryFocus}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Part Time Limit</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">05:00 Strict</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Questions</span>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400 font-mono">{partQuestions.length} Questions</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <p className="font-bold text-slate-800 dark:text-slate-100">Listening Strategies:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Read the question first so you know what key information to listen for.</li>
                <li>You can replay the recording using the Listen button.</li>
                <li>Check your spelling for exact code and surname gap-fill items.</li>
              </ul>
            </div>

            <button
              onClick={handleStartPart}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm tracking-wider uppercase shadow-md shadow-blue-500/25 transition-all"
            >
              Start Part {currentPart} (05:00)
            </button>
          </div>
        ) : (
          /* Active Question */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {currentQ.promptTitle}
              </p>
              <span className="text-xs text-slate-400">Plays: {playCount}</span>
            </div>

            {/* Audio Listen Player Card */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-3 text-center">
              <button
                type="button"
                onClick={() => {
                  if (isPlayingAudio) {
                    stopAudioPrompt();
                  } else {
                    playAudioPrompt();
                  }
                }}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-transform ${
                  isPlayingAudio
                    ? 'bg-rose-600 hover:bg-rose-700 animate-pulse scale-105'
                    : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'
                }`}
                title={isPlayingAudio ? 'Stop audio' : 'Click to listen'}
              >
                {isPlayingAudio ? <Square className="w-6 h-6 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
              </button>
              <div>
                <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  {isPlayingAudio ? 'Listening to audio... (Click to stop)' : 'Click to Listen'}
                </p>
                <p className="text-xs text-slate-400">
                  {currentPart === 3 ? 'Listen for numbers, codes, or names' : 'Listen carefully to the speaker'}
                </p>
              </div>
            </div>

            {/* Question Text */}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {currentQ.promptText}
            </h3>

            {/* Options for Part 1, 4, 5 */}
            {(currentPart === 1 || currentPart === 4 || currentPart === 5) && currentQ.options && (
              <div className="space-y-2.5">
                {currentQ.options.map((opt, oIdx) => {
                  const isSelected = selectedAnswers[currentQ.id] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setSelectedAnswers(prev => ({ ...prev, [currentQ.id]: oIdx }))}
                      className={`w-full p-4 rounded-2xl border text-left text-sm font-semibold transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-900/30 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/25'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span>{opt}</span>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 dark:border-slate-600'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Part 2: Interactive Sequence Ordering */}
            {currentPart === 2 && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Arrange in correct chronological order:
                </span>
                {orderedList.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-between text-xs font-bold"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveOrderItem(idx, 'up')}
                        className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedList.length - 1}
                        onClick={() => moveOrderItem(idx, 'down')}
                        className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Part 3: Exact gap-fill input (Calendar only on Question 3: date) */}
            {currentPart === 3 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Type your exact answer:
                  </label>
                  {isDateQuestion && (
                    <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      Date Format
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    type="text"
                    autoFocus
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="Type your answer here"
                    className="flex-1 sm:w-72 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-base font-bold focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Calendar button: ONLY shown for Question 3 in Listening Part 3 */}
                  {isDateQuestion && (
                    <button
                      type="button"
                      onClick={() => setShowCalendarModal(true)}
                      className="px-4 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer bg-blue-600 hover:bg-blue-700 text-white shadow-sm ring-2 ring-blue-500/25 shrink-0"
                      title="Select date from Calendar (closeable anytime)"
                    >
                      <CalendarIcon className="w-4 h-4 shrink-0" />
                      <span>Select Date (Calendar)</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Next / Submit */}
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all cursor-pointer"
              >
                Submit
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Part Completed Modal matching Reading & Listening specifications */}
      {showPartCompletedModal && !showAnswerSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Part {currentPart} completed
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              You've successfully completed Listening Part {currentPart} of the Upskill English Test. Great work!
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAnswerSheet(true)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Check answers
              </button>
              <button
                type="button"
                onClick={handleContinueNextPart}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                {currentPart < 5 ? 'Continue Test' : 'Finish Test'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Listening Answer Sheet Modal in Visible Conditions */}
      {showAnswerSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 my-auto max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    Listening Part {currentPart} — Answer Sheet & Visible Conditions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Official Answer Key and audio transcript verification for Part {currentPart} ({LISTENING_PART_META[currentPart]?.name})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAnswerSheet(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center font-bold cursor-pointer"
                title="Close review"
              >
                ✕
              </button>
            </div>

            {/* Questions Review List */}
            <div className="space-y-4 overflow-y-auto pr-1 flex-1">
              {partQuestions.map((q, idx) => {
                const candidateAns = selectedAnswers[q.id];

                // Part 2: Order the Information review
                if (q.part === 2) {
                  const candidateOrder = (candidateAns as string[]) || orderedList || [];
                  const correctOrder = (Array.isArray(q.correctAnswer) ? q.correctAnswer : q.options) || [];
                  const isOrderCorrect = candidateOrder.length > 0 && candidateOrder[0] === correctOrder[0];

                  return (
                    <div key={q.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-amber-600 dark:text-amber-400">
                          Part 2 — Chronological Sequence Review
                        </span>
                        <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          isOrderCorrect
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}>
                          {isOrderCorrect ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{isOrderCorrect ? 'Correct Order' : 'Needs Review'}</span>
                        </span>
                      </div>

                      {q.audioTranscript && (
                        <div className="p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-1">
                          <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider block">
                            Audio Transcript:
                          </span>
                          <p className="text-xs text-slate-700 dark:text-slate-300 italic whitespace-pre-line">
                            "{q.audioTranscript}"
                          </p>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                        {q.promptText}
                      </p>

                      {/* Your Submitted Order */}
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Your Submitted Order:
                        </span>
                        <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700 dark:text-slate-200 font-semibold">
                          {candidateOrder.map((item, oIdx) => (
                            <li key={oIdx}>{item}</li>
                          ))}
                        </ol>
                      </div>

                      {/* Official Correct Sequence in Visible Conditions */}
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border-2 border-emerald-500/40 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Official Correct Chronological Order:</span>
                        </div>
                        <ol className="list-decimal list-inside space-y-1 text-xs font-black text-emerald-900 dark:text-emerald-100">
                          {correctOrder.map((item, cIdx) => (
                            <li key={cIdx}>{item}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  );
                }

                // Part 3: Exact gap-fill / note completion
                if (q.part === 3) {
                  const userText = (candidateAns || textAnswer || '').toString().trim();
                  const targetAnswer = (q.correctAnswer || '').toString().trim();
                  const isDateQ = targetAnswer.toLowerCase().includes('november') || q.id === 'lst_p3_3' || q.promptTitle?.toLowerCase().includes('date');
                  const isTextCorrect = userText.length > 0 && (
                    userText.toLowerCase() === targetAnswer.toLowerCase() ||
                    userText.toLowerCase().includes(targetAnswer.toLowerCase()) ||
                    targetAnswer.toLowerCase().includes(userText.toLowerCase()) ||
                    (isDateQ && userText.toLowerCase().includes('17') && userText.toLowerCase().includes('nov'))
                  );

                  return (
                    <div key={q.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-amber-600 dark:text-amber-400">
                          Part 3 — Note Completion Verification
                        </span>
                        <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          isTextCorrect
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}>
                          {isTextCorrect ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{isTextCorrect ? 'Correct' : 'Incorrect'}</span>
                        </span>
                      </div>

                      {q.audioTranscript && (
                        <div className="p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-1">
                          <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider block">
                            Audio Transcript:
                          </span>
                          <p className="text-xs text-slate-700 dark:text-slate-300 italic whitespace-pre-line">
                            "{q.audioTranscript}"
                          </p>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                        {q.promptText}
                      </p>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Your Answer:
                        </span>
                        <p className={`text-xs font-bold font-mono mt-0.5 ${isTextCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {userText || '(No response entered)'}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border-2 border-emerald-500/40">
                        <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Official Correct Answer:</span>
                        </div>
                        <p className="text-xs sm:text-sm font-black font-mono text-emerald-900 dark:text-emerald-100">
                          {targetAnswer}
                        </p>
                      </div>
                    </div>
                  );
                }

                // Parts 1, 4, 5 (Multiple choice)
                let isCorrect = false;
                let userDisplay = '';
                let correctDisplay = '';

                if (typeof q.correctAnswer === 'number') {
                  const correctIdx = q.correctAnswer;
                  correctDisplay = q.options ? `${String.fromCharCode(65 + correctIdx)}. ${q.options[correctIdx]}` : String(correctIdx);
                  if (typeof candidateAns === 'number') {
                    userDisplay = q.options ? `${String.fromCharCode(65 + candidateAns)}. ${q.options[candidateAns]}` : String(candidateAns);
                    isCorrect = candidateAns === correctIdx;
                  } else {
                    userDisplay = '(No answer selected)';
                  }
                } else if (typeof q.correctAnswer === 'string') {
                  correctDisplay = q.correctAnswer;
                  userDisplay = (candidateAns || '').toString().trim() || '(No response)';
                  isCorrect = userDisplay.toLowerCase() === correctDisplay.toLowerCase();
                }

                return (
                  <div key={q.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                        Question {idx + 1} of {partQuestions.length}
                      </span>
                      <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                        isCorrect
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}>
                        {isCorrect ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                      </span>
                    </div>

                    {q.audioTranscript && (
                      <div className="p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-1">
                        <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider block">
                          Audio Transcript:
                        </span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 italic whitespace-pre-line">
                          "{q.audioTranscript}"
                        </p>
                      </div>
                    )}

                    <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      {q.promptText}
                    </p>

                    {/* Candidate Answer */}
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Your Answer:
                      </span>
                      <p className={`text-xs font-bold mt-0.5 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {userDisplay}
                      </p>
                    </div>

                    {/* Official Correct Answer in Visible Condition */}
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border-2 border-emerald-500/40">
                      <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Official Correct Answer:</span>
                      </div>
                      <p className="text-xs sm:text-sm font-black text-emerald-900 dark:text-emerald-100">
                        {correctDisplay}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAnswerSheet(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Close Review
              </button>
              <button
                type="button"
                onClick={handleContinueNextPart}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <span>{currentPart < 5 ? 'Continue to Next Part' : 'Finish Test'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Closeable Date Calendar Modal */}
      <DateCalendarModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        onSelectDate={(formatted) => setTextAnswer(formatted)}
        initialValue={textAnswer}
        title={currentQ.promptTitle || 'Select Date (Calendar)'}
        description="Choose a date or click Close Calendar to return"
      />

      <div className="text-center py-4 text-[11px] text-slate-400 border-t border-slate-200 dark:border-slate-800">
        © 2026 Dipen Tamang • Upskill Pro Listening Assessment Engine
      </div>
    </div>
  );
};
