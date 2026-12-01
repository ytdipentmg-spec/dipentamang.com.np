import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, XCircle, ArrowRight, BookOpen, AlertCircle, Check, Calendar as CalendarIcon } from 'lucide-react';
import { QuestionItem, TestAttempt } from '../../types/index.ts';
import { saveAttempt } from '../../services/storage.ts';
import { DateCalendarModal } from '../modals/DateCalendarModal.tsx';

interface ReadingTestProps {
  questions: QuestionItem[];
  isPractice: boolean;
  candidateName: string;
  candidateId: string;
  planKey?: any;
  planName?: string;
  onComplete: (attempt: TestAttempt) => void;
  onExit: () => void;
}

const READING_PART_META: Record<number, {
  name: string;
  timeLimitSec: number;
  timeLimitFormatted: string;
  weightContribution: string;
  weightPercent: number;
  primaryFocus: string;
}> = {
  1: {
    name: 'Short Texts',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Understand notices, signs and emails; match overall meaning'
  },
  2: {
    name: 'Grammar',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Verb tenses, passive voice and reported speech'
  },
  3: {
    name: 'Grammar & Vocabulary',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Prepositions, comparisons, infinitives and related structures'
  },
  4: {
    name: 'Vocabulary',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Workplace collocations and vocabulary in context'
  },
  5: {
    name: 'Longer Text Comprehension',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4%',
    weightPercent: 4,
    primaryFocus: 'Main ideas and explicit facts in a longer text'
  }
};

export const ReadingTest: React.FC<ReadingTestProps> = ({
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
  // Total Reading section timer: 25 minutes (1500 sec)
  const [totalTimeRemaining, setTotalTimeRemaining] = useState<number>(1500);

  // Answers state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, any>>({});
  const [showPartCompletedModal, setShowPartCompletedModal] = useState<boolean>(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState<boolean>(false);

  // Form filling inputs for Part 4
  const [formFields, setFormFields] = useState<Record<string, string>>({
    'item_required': '',
    'quantity': '',
    'name': '',
    'deliver_to': ''
  });

  const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);
  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  // Current questions for part
  const partQuestions = questions.filter(q => q.part === currentPart);
  const currentQ = partQuestions[currentQIndex] || questions[0];

  const isReadingDateQuestion = Boolean(
    currentQ.promptTitle?.toLowerCase().includes('date') ||
    currentQ.promptText?.toLowerCase().includes('date') ||
    (currentQ.correctAnswer && typeof currentQ.correctAnswer === 'string' && /january|february|march|april|may|june|july|august|september|october|november|december|\d{4}-\d{2}-\d{2}/i.test(currentQ.correctAnswer))
  );

  // Helper to extract individual paragraph for Part 5 so that paragraphs are shown one by one per question
  const getStimulusForCurrentQuestion = (): string => {
    if (currentPart === 5) {
      if (currentQ.stimulusText) {
        const paragraphs = currentQ.stimulusText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
        if (paragraphs.length > 1) {
          return paragraphs[currentQIndex] || paragraphs[0];
        }
        return currentQ.stimulusText;
      }
      const firstP5 = partQuestions[0];
      if (firstP5 && firstP5.stimulusText) {
        const paragraphs = firstP5.stimulusText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
        if (paragraphs[currentQIndex]) {
          return paragraphs[currentQIndex];
        }
      }
    }
    return currentQ.stimulusText || '';
  };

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

  // Separate Part timer (5 mins per part)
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

  const handlePartTimeout = () => {
    if (currentPart === 4) {
      setSelectedAnswers(prev => ({
        ...prev,
        [currentQ.id]: [
          formFields.item_required,
          formFields.quantity,
          formFields.name,
          formFields.deliver_to
        ]
      }));
    }
    setShowPartCompletedModal(true);
  };

  const handleStartPart = () => {
    setTestStarted(true);
    setCurrentQIndex(0);
    setPartTimeRemaining(300);
    setShowPartCompletedModal(false);
    setShowAnswerSheet(false);
    setShowCalendarModal(false);
    setActiveDateField(null);
  };

  const handleAnswerSelect = (qId: string, value: any) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [qId]: value
    }));
  };

  const handleNextQuestionOrPart = () => {
    // If Part 4, save form fields
    if (currentPart === 4) {
      setSelectedAnswers(prev => ({
        ...prev,
        [currentQ.id]: [
          formFields.item_required,
          formFields.quantity,
          formFields.name,
          formFields.deliver_to
        ]
      }));
      setShowPartCompletedModal(true);
      return;
    }

    if (currentQIndex + 1 < partQuestions.length) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      // Part is finished
      setShowPartCompletedModal(true);
    }
  };

  const handleContinueNextPart = () => {
    setShowPartCompletedModal(false);
    setShowAnswerSheet(false);
    setShowCalendarModal(false);
    setActiveDateField(null);

    if (currentPart < 5) {
      setCurrentPart(currentPart + 1);
      setCurrentQIndex(0);
      setPartTimeRemaining(300);
      setTestStarted(false); // Show instructions modal for next part
    } else {
      // All 5 parts completed!
      handleFinishTest();
    }
  };

  const handleFinishTest = () => {
    // Calculate accuracy against question correct answers
    let correctCount = 0;
    let totalAssessable = 0;

    questions.forEach(q => {
      totalAssessable++;
      const candidateAns = selectedAnswers[q.id];

      if (q.part === 4) {
        // Form filling checks
        const formAns = candidateAns as string[] || [];
        const correctForm = q.correctAnswer as string[] || [];
        if (formAns.length === 4) {
          let fieldMatch = 0;
          for (let i = 0; i < 4; i++) {
            if ((formAns[i] || '').trim().toLowerCase() === (correctForm[i] || '').trim().toLowerCase()) {
              fieldMatch++;
            }
          }
          if (fieldMatch >= 3) correctCount++;
        }
      } else if (typeof q.correctAnswer === 'number') {
        if (candidateAns === q.correctAnswer) correctCount++;
      } else if (typeof q.correctAnswer === 'string') {
        if ((candidateAns || '').toString().trim().toLowerCase() === q.correctAnswer.toLowerCase()) {
          correctCount++;
        }
      }
    });

    const percent = Math.round((correctCount / (totalAssessable || 1)) * 100);
    const scoreOutOf56 = Math.round((percent / 100) * 56);
    const cefr: 'A1' | 'A2' | 'B1' = percent >= 70 ? 'B1' : percent >= 45 ? 'A2' : 'A1';

    const attempt: TestAttempt = {
      id: 'att_rdg_' + Date.now(),
      candidateId,
      candidateName,
      isPractice,
      planKey: planKey || (isPractice ? undefined : 'full'),
      planName: planName || (isPractice ? 'Practice Test' : 'Full Plan (With Offers)'),
      skill: 'reading',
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
      {/* Top Test Header matching Reading.mp4 & Strict Weight Distribution */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onExit}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            title="Exit Test"
          >
            ✕
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              Part {currentPart} / 5
            </span>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              {currentPart === 4 ? 'Form Filling' : `Question ${currentQIndex + 1} of ${partQuestions.length}`}
            </span>
          </div>
        </div>

        {/* Separate Part Timer and Overall Reading Timer */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300" title="Time limit for this Reading part (05:00)">
            <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline font-sans font-medium text-[11px] text-slate-500">Part:</span>
            <span>{formatMinSec(partTimeRemaining)}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-200" title="Overall Reading Test Timer (25:00)">
            <span className="hidden sm:inline font-sans font-medium text-[11px] text-slate-400">Total:</span>
            <span>{formatMinSec(totalTimeRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-3xl mx-auto w-full px-4 py-8 flex-1 flex flex-col justify-center">
        {!testStarted ? (
          /* Part Instructions Modal Dialog matching Reading.mp4 */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center font-bold text-lg">
                📖
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Reading Part {currentPart} — {READING_PART_META[currentPart]?.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold">
                    Part Limit: {READING_PART_META[currentPart]?.timeLimitFormatted}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <p className="font-bold text-slate-800 dark:text-slate-100">Primary Focus & Requirements:</p>
              <p className="text-emerald-600 dark:text-emerald-400 font-medium">
                • {READING_PART_META[currentPart]?.primaryFocus}
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400">
                <li>Time limit for this part: <strong>5 minutes (05:00)</strong></li>
                <li>All 5 parts of Reading must be completed to conclude the section.</li>
              </ul>
            </div>

            <button
              onClick={handleStartPart}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm tracking-wider uppercase shadow-md shadow-blue-500/25 transition-all"
            >
              Start Part {currentPart}
            </button>
          </div>
        ) : showAnswerSheet ? (
          /* Answer Sheet Review Modal (matching Reading.mp4 00:50) */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Answer Sheet — Reading Part {currentPart}
            </h3>

            <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
              {partQuestions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-500">
                    <span>Question {idx + 1}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{q.promptText}</p>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Your Answer</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                      {Array.isArray(selectedAnswers[q.id])
                        ? (selectedAnswers[q.id] as string[]).join(' | ')
                        : typeof selectedAnswers[q.id] === 'number'
                        ? q.options?.[selectedAnswers[q.id]] || 'Not answered'
                        : selectedAnswers[q.id] || 'Not answered'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={handleContinueNextPart}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm"
              >
                Continue
              </button>
            </div>
          </div>
        ) : (
          /* Active Question Screen */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {currentQ.promptTitle || 'Read and choose the correct answer'}
            </p>

            {/* Stimulus Context if present */}
            {(() => {
              const stimulusContent = getStimulusForCurrentQuestion();
              if (!stimulusContent) return null;
              return (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line max-h-72 overflow-y-auto">
                  {currentPart === 5 && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold text-[11px] mb-2.5">
                      <span>Paragraph {currentQIndex + 1}</span>
                    </div>
                  )}
                  <p className="leading-relaxed">{stimulusContent}</p>
                </div>
              );
            })()}

            {/* Question Text */}
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {currentQ.promptText}
            </h3>

            {/* Part 1, 2, 5: Multiple Choice Options */}
            {currentPart !== 3 && currentPart !== 4 && currentQ.options && (
              <div className="space-y-2.5 pt-1">
                {currentQ.options.map((opt, oIdx) => {
                  const isSelected = selectedAnswers[currentQ.id] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleAnswerSelect(currentQ.id, oIdx)}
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

            {/* Part 3: Open Gap-Fill */}
            {currentPart === 3 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Write the missing word
                  </label>
                  {isReadingDateQuestion && (
                    <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      Date Question
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    type="text"
                    autoFocus
                    value={selectedAnswers[currentQ.id] || ''}
                    onChange={(e) => handleAnswerSelect(currentQ.id, e.target.value)}
                    placeholder="Type here..."
                    className="flex-1 sm:w-64 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-base font-bold focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />

                  {/* Calendar button: ONLY shown if reading question is asking for date */}
                  {isReadingDateQuestion && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDateField('reading_p3');
                        setShowCalendarModal(true);
                      }}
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

            {/* Part 4: Form Filling fields matching Reading.mp4 */}
            {currentPart === 4 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Item required
                  </label>
                  <input
                    type="text"
                    value={formFields.item_required}
                    onChange={(e) => setFormFields({ ...formFields, item_required: e.target.value })}
                    placeholder="Type here"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Quantity
                  </label>
                  <input
                    type="text"
                    value={formFields.quantity}
                    onChange={(e) => setFormFields({ ...formFields, quantity: e.target.value })}
                    placeholder="Type here"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={formFields.name}
                    onChange={(e) => setFormFields({ ...formFields, name: e.target.value })}
                    placeholder="Type here"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Deliver to (location)
                  </label>
                  <input
                    type="text"
                    value={formFields.deliver_to}
                    onChange={(e) => setFormFields({ ...formFields, deliver_to: e.target.value })}
                    placeholder="Type here"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
                  />
                </div>
              </div>
            )}

            {/* Submit / Next Button */}
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={handleNextQuestionOrPart}
                className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-blue-500/25 transition-all"
              >
                Submit
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Part Completed Modal matching Reading.mp4 */}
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
              You've successfully completed Reading Part {currentPart} of the Upskill English Test. Great work!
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

      {/* Answer Sheet Modal in Visible Conditions */}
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
                    Reading Part {currentPart} — Answer Sheet & Visible Conditions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Official Answer Key and evaluation for Part {currentPart} ({READING_PART_META[currentPart]?.name})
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

                // PART 4 Form Filling special display
                if (q.part === 4) {
                  const formAns = (candidateAns as string[]) || [
                    formFields.item_required,
                    formFields.quantity,
                    formFields.name,
                    formFields.deliver_to
                  ];
                  const correctArr = (q.correctAnswer as string[]) || ["business cards", "750", "Deepak Bhaskar", "Reception"];
                  const labels = ["Item required", "Quantity", "Name", "Deliver to (location)"];

                  return (
                    <div key={q.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-blue-600 dark:text-blue-400">
                          Form Filling — 4 Fields Verification
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                          Part 4
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {labels.map((lbl, fIdx) => {
                          const userVal = (formAns[fIdx] || '').trim();
                          const correctVal = (correctArr[fIdx] || '').trim();
                          const isFieldCorrect = userVal.toLowerCase() === correctVal.toLowerCase();

                          return (
                            <div key={lbl} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-xs">
                              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                                {lbl}
                              </span>
                              <div className="text-xs">
                                <span className="text-slate-400 text-[10px] block">Your Answer:</span>
                                <div className={`font-semibold flex items-center gap-1.5 ${isFieldCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                  {isFieldCorrect ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                                  <span>{userVal || '(No response entered)'}</span>
                                </div>
                              </div>
                              <div className="mt-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800">
                                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                                  ✓ Correct Answer:
                                </span>
                                <span className="text-xs font-black text-emerald-800 dark:text-emerald-200">
                                  {correctVal}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                // Standard questions (Part 1, 2, 3, 5)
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
        onClose={() => {
          setShowCalendarModal(false);
          setActiveDateField(null);
        }}
        onSelectDate={(formatted) => {
          if (activeDateField === 'reading_p3' || currentPart === 3) {
            handleAnswerSelect(currentQ.id, formatted);
          } else if (activeDateField && formFields.hasOwnProperty(activeDateField)) {
            setFormFields(prev => ({ ...prev, [activeDateField]: formatted }));
          }
        }}
        title="Select Date (Calendar)"
        description="Choose date or click Close Calendar to return"
      />

      {/* Footer copyright */}
      <div className="text-center py-4 text-[11px] text-slate-400 border-t border-slate-200 dark:border-slate-800">
        © 2026 Dipen Tamang • Upskill Pro Reading Assessment Engine
      </div>
    </div>
  );
};
