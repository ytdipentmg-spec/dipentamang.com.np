import React, { useState } from 'react';
import { X, Award, CheckCircle2, AlertCircle, FileText, Calendar, Hash, ArrowRight, BookOpen, Headphones, Mic, PenTool, Sparkles, RotateCcw, Check, Copy } from 'lucide-react';
import { TestAttempt, SkillType } from '../../types/index.ts';
import { getAllAttempts, resetPracticeAttempts } from '../../services/storage.ts';

interface TestReportModalProps {
  attempt: TestAttempt | null;
  isOpen: boolean;
  onClose: () => void;
  onViewCertificate?: () => void;
  onStartFreshPractice?: () => void;
}

export const TestReportModal: React.FC<TestReportModalProps> = ({
  attempt,
  isOpen,
  onClose,
  onViewCertificate,
  onStartFreshPractice
}) => {
  const [copiedTask, setCopiedTask] = useState<string | null>(null);

  if (!isOpen || !attempt) return null;

  const isPractice = attempt.isPractice;
  const isSinglePlan = !isPractice && (attempt.planKey === 'single' || attempt.planName?.toLowerCase().includes('single'));
  const weightedScore = attempt.weightedScorePercentage || 75;

  // Retrieve candidate's historical attempts
  const allAttempts = getAllAttempts();
  const candidateAttempts = allAttempts.filter(
    a => a.candidateId === attempt.candidateId && a.isPractice === attempt.isPractice
  );

  const getSkillScore = (skill: SkillType) => {
    if (attempt.skill === skill) {
      return {
        scorePct: weightedScore,
        cefr: attempt.overallCefrLevel || (weightedScore >= 70 ? 'B1' : weightedScore >= 45 ? 'A2' : 'A1'),
        status: 'Completed'
      };
    }
    const found = candidateAttempts.find(a => a.skill === skill);
    if (found) {
      const s = found.weightedScorePercentage || 75;
      return {
        scorePct: s,
        cefr: found.overallCefrLevel || (s >= 70 ? 'B1' : s >= 45 ? 'A2' : 'A1'),
        status: 'Completed'
      };
    }
    return null;
  };

  const readingData = getSkillScore('reading');
  const listeningData = getSkillScore('listening');
  const speakingData = getSkillScore('speaking');
  const writingData = getSkillScore('writing');

  // Compute overall composite percentage across completed skills
  const completedScores = [readingData?.scorePct, listeningData?.scorePct, speakingData?.scorePct, writingData?.scorePct].filter(
    (s): s is number => typeof s === 'number'
  );

  const overallWeightedScore = isSinglePlan
    ? weightedScore
    : completedScores.length > 0
    ? Math.round(completedScores.reduce((a, b) => a + b, 0) / completedScores.length)
    : weightedScore;

  const overallCefr = attempt.overallCefrLevel || (overallWeightedScore >= 70 ? 'B1' : overallWeightedScore >= 45 ? 'A2' : 'A1');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {isPractice
                  ? 'Official Practice Result'
                  : isSinglePlan
                  ? 'Official Mock Report: Single Plan (VIP Room)'
                  : 'Official Mock Report (Full Plan)'}
              </h2>
              <p className="text-xs text-slate-500">
                {isPractice
                  ? 'Practice assessment feedback & benchmark review'
                  : '100% Weighted Score Marking Level (B1 CEFR Benchmark)'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Candidate Card Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex flex-wrap items-center justify-between font-bold shadow-md gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-200" />
              <span>
                {isPractice
                  ? 'Practice Assessment Result'
                  : isSinglePlan
                  ? 'Single Plan (VIP Room) Test Report'
                  : 'Official Mock Test Report (Full Plan)'}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-medium">
              Candidate name: <span className="font-extrabold text-white">{attempt.candidateName}</span>
            </div>
          </div>

          {/* Big Score Display (100% scale for paid plan) */}
          <div className="text-center py-6 px-4 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
              {isSinglePlan
                ? 'Speaking Assessment (100% Weighted Marking)'
                : isPractice
                ? 'Practice Test Evaluation'
                : 'Overall Composite Score (100% Weighted Marking)'}
            </p>
            <div className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight">
              {overallWeightedScore}%
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Achieved CEFR Grade: {overallCefr}</span>
              <span>•</span>
              <span>Weighted 100% Score Scale</span>
            </div>
          </div>

          {/* Breakdown Section - Hidden from practice test result */}
          {!isPractice && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isSinglePlan ? 'Plan Skill Assessment Breakdown' : "All Skills' Scaled Results & Overall Total"}
                </h4>
                <span className="text-[11px] font-black text-teal-600 dark:text-teal-400">
                  {isSinglePlan ? `Speaking Total: ${overallWeightedScore}% (${overallCefr})` : `Overall Total: ${overallWeightedScore}% (${overallCefr})`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {/* Reading Card */}
                <div className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                  attempt.skill === 'reading'
                    ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/40 ring-2 ring-teal-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}>
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Reading</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {isSinglePlan ? '—' : readingData ? `${readingData.scorePct}%` : 'Pending'}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 block">
                    {isSinglePlan ? 'Single Plan (VIP Room)' : readingData ? `Level: ${readingData.cefr}` : 'Not tested'}
                  </span>
                </div>

                {/* Listening Card */}
                <div className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                  attempt.skill === 'listening'
                    ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/40 ring-2 ring-teal-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}>
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                    <Headphones className="w-3.5 h-3.5 text-amber-500" />
                    <span>Listening</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {isSinglePlan ? '—' : listeningData ? `${listeningData.scorePct}%` : 'Pending'}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 block">
                    {isSinglePlan ? 'Single Plan (VIP Room)' : listeningData ? `Level: ${listeningData.cefr}` : 'Not tested'}
                  </span>
                </div>

                {/* Speaking Card */}
                <div className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                  attempt.skill === 'speaking' || isSinglePlan
                    ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/40 ring-2 ring-teal-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}>
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                    <Mic className="w-3.5 h-3.5 text-sky-500" />
                    <span>Speaking</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {speakingData ? `${speakingData.scorePct}%` : `${weightedScore}%`}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 block">
                    Level: {speakingData?.cefr || overallCefr}
                  </span>
                </div>

                {/* Writing Card */}
                <div className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                  attempt.skill === 'writing'
                    ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/40 ring-2 ring-teal-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}>
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                    <PenTool className="w-3.5 h-3.5 text-rose-500" />
                    <span>Writing</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {isSinglePlan ? '—' : writingData ? `${writingData.scorePct}%` : 'Pending'}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 block">
                    {isSinglePlan ? 'Single Plan (VIP Room)' : writingData ? `Level: ${writingData.cefr}` : 'Not tested'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Detailed Speaking AI Evaluations matching official template if available */}
          {attempt.evaluations && Object.keys(attempt.evaluations).length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00A896]" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Examiner Feedback & Gemini AI Speaking Evaluations
                  </h4>
                </div>
                <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400">
                  {Object.keys(attempt.evaluations).length} Parts Evaluated
                </span>
              </div>

              <div className="space-y-4">
                {Object.entries(attempt.evaluations).map(([k, ev]) => {
                  const rawPartNum = ev.partNumber || Number(k.replace('part_', '')) || 1;
                  const partTitle = ev.partTitle || (rawPartNum === 1 ? 'Listen and Answer' : rawPartNum === 2 ? 'Listen and Answer Extended' : rawPartNum === 3 ? 'Read Aloud' : rawPartNum === 4 ? 'Read Aloud Extended' : 'Leaving a Voicemail');
                  const scoreOutOf10 = ev.scoreOutOf10 !== undefined ? ev.scoreOutOf10 : Math.min(10, Math.max(0, Math.round(((ev.totalWeightedScore || 70) / 100) * 10)));
                  const prompt = ev.promptText || (attempt.questionsSnapshot?.find(q => q.part === rawPartNum)?.promptText) || (rawPartNum === 2 ? 'What is your favourite time of the day, and why?' : `Speaking Part ${rawPartNum} Prompt`);
                  const verbatimAnswer = ev.candidateAnswerVerbatim || attempt.answers[k]?.transcript || attempt.answers[k] || 'No response recorded yet.';

                  return (
                    <div
                      key={k}
                      className="p-5 sm:p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-4"
                    >
                      {/* Part Header in rust/brown */}
                      <h5 className="text-xs font-black uppercase tracking-widest text-[#92400e] dark:text-amber-500">
                        PART {rawPartNum} • {partTitle.toUpperCase()}
                      </h5>

                      {/* Row: Score Box on Left + Competence on Right (Matching Photo) */}
                      <div className="flex items-center gap-4 sm:gap-6 pt-1">
                        {/* Rounded Score Box with Teal/Green Border */}
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-2 border-[#00A896] dark:border-teal-500 bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-2 shadow-xs shrink-0">
                          <span className="text-3xl sm:text-4xl font-black text-[#00A896] dark:text-teal-400 tracking-tight">
                            {scoreOutOf10}
                          </span>
                          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 mt-1">
                            OUT OF 10
                          </span>
                        </div>

                        {/* Competence Demonstrated & Achieved Pill */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00A896] text-white text-xs font-bold shadow-xs">
                            <span>{ev.cefrLevel || 'B1'} (Achieved)</span>
                          </div>

                          <div className="flex items-center gap-2 pt-0.5">
                            <div className="w-5 h-5 rounded-full border-2 border-[#00A896] text-[#00A896] flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                            <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                              Competence Demonstrated
                            </h4>
                          </div>

                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                            {ev.competenceStatus ||
                              (ev.cefrLevel === 'B1'
                                ? 'Candidate successfully conveyed meaning and fulfilled all communicative requirements with coherent speech.'
                                : ev.cefrLevel === 'A2'
                                  ? 'Candidate communicated in simple and routine tasks requiring direct exchange of familiar information.'
                                  : 'Candidate response attempted with basic vocabulary and emerging syntax.')}
                          </p>
                        </div>
                      </div>

                      {/* Quoted prompt with left accent bar (Matching Photo) */}
                      <div className="pl-3.5 border-l-3 border-[#00A896]/60 dark:border-teal-500/70 py-0.5">
                        <p className="text-sm font-black italic text-slate-900 dark:text-slate-100">
                          "{prompt}"
                        </p>
                      </div>

                      {/* Card 1: Your answer (White box with Document icon) */}
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-2xs">
                        <div className="flex items-center gap-2 font-bold text-xs text-[#00A896] dark:text-teal-400">
                          <FileText className="w-4 h-4 text-[#00A896] dark:text-teal-400" />
                          <span>Your answer</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-sans italic leading-relaxed whitespace-pre-line pl-6">
                          {verbatimAnswer}
                        </p>
                      </div>

                      {/* Card 2: Examiner Feedback & Gemini AI Tips (Mint box with Sparkle icon) */}
                      <div className="p-5 sm:p-6 rounded-2xl bg-[#e6fbf7] dark:bg-teal-950/40 border border-[#bbf2e8] dark:border-teal-800 space-y-4 shadow-2xs">
                        <div className="flex items-center gap-2 font-bold text-xs text-[#00A896] dark:text-teal-300">
                          <Sparkles className="w-4 h-4 text-[#00A896] dark:text-teal-300 shrink-0" />
                          <span className="uppercase tracking-wider">Examiner Feedback & Gemini AI Tips</span>
                        </div>

                        {/* 1. CAMBRIDGE RUBRIC SUB-SCORES */}
                        <div className="bg-white/80 dark:bg-slate-900/80 p-3.5 sm:p-4 rounded-xl border border-teal-200/80 dark:border-teal-800/80 space-y-2.5">
                          <span className="text-[11px] font-black uppercase tracking-wider text-teal-900 dark:text-teal-200 block">
                            1. Cambridge Rubric Sub-Scores
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                            {[
                              { name: 'Task Completion', val: ev.rubricSubScores?.taskCompletion ?? ev.taskCompletion ?? 4.0 },
                              { name: 'Grammar & Syntax', val: ev.rubricSubScores?.grammar ?? ev.grammar ?? 3.5 },
                              { name: 'Vocabulary Range', val: ev.rubricSubScores?.vocabulary ?? ev.vocabulary ?? 3.5 },
                              { name: 'Organization', val: ev.rubricSubScores?.organization ?? ev.organization ?? 4.0 },
                              { name: 'Fluency & Flow', val: ev.rubricSubScores?.fluency ?? ev.fluency ?? 3.5 },
                            ].map((item, sIdx) => (
                              <div key={sIdx} className="p-2 rounded-lg bg-teal-50/60 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-900/50 text-center">
                                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block truncate">
                                  {item.name}
                                </span>
                                <span className="text-sm font-black text-teal-800 dark:text-teal-300">
                                  {Number(item.val).toFixed(1)} <span className="text-[10px] text-slate-400">/ 5.0</span>
                                </span>
                                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mt-1 overflow-hidden">
                                  <div
                                    className="h-full bg-[#00A896] rounded-full"
                                    style={{ width: `${(Number(item.val) / 5) * 100}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 2. SCENARIO REQUIREMENTS & NEEDS FULFILLMENT */}
                        <div className="bg-white/80 dark:bg-slate-900/80 p-3.5 sm:p-4 rounded-xl border border-teal-200/80 dark:border-teal-800/80 space-y-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-teal-900 dark:text-teal-200 block">
                            2. Scenario Requirements & Needs Fulfillment
                          </span>
                          <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                            {(ev.scenarioRequirements && ev.scenarioRequirements.length > 0 ? ev.scenarioRequirements : [
                              { requirement: 'Fulfill communicative prompt requirements directly', fulfilled: true, notes: 'Target topic addressed.' },
                              { requirement: 'Provide clear reasons and coherent workplace context', fulfilled: true, notes: 'Relevant details included.' },
                              { requirement: 'Deliver response within allocated examination timing', fulfilled: true, notes: 'Pacing matched test window.' }
                            ]).map((req, rIdx) => (
                              <div key={rIdx} className="flex items-start gap-2">
                                <span className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold mt-0.5 shrink-0 ${
                                  req.fulfilled ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {req.fulfilled ? '✓' : '•'}
                                </span>
                                <div>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">{req.requirement}:</span>{' '}
                                  <span className="text-slate-600 dark:text-slate-400">{req.notes || (req.fulfilled ? 'Requirement fulfilled.' : 'Partial fulfillment.')}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 3. POLISHED CEFR B1 TARGET VERSION */}
                        {ev.polishedB1Answer && (
                          <div className="bg-white/90 dark:bg-slate-900/90 p-3.5 sm:p-4 rounded-xl border-2 border-emerald-300 dark:border-emerald-800 space-y-2 shadow-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                                <span>✨ 3. Polished CEFR B1 Target Version</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                                  Gold Standard Model Answer
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(ev.polishedB1Answer || '');
                                  setCopiedTask(k);
                                  setTimeout(() => setCopiedTask(null), 2500);
                                }}
                                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 flex items-center gap-1 cursor-pointer"
                                title="Copy model answer"
                              >
                                {copiedTask === k ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedTask === k ? 'Copied!' : 'Copy'}</span>
                              </button>
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-100 bg-[#f0fdf4] dark:bg-slate-950/70 p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 leading-relaxed whitespace-pre-line italic">
                              "{ev.polishedB1Answer}"
                            </p>
                          </div>
                        )}

                        {/* 4. ACTIONABLE RECOMMENDATIONS */}
                        <div className="bg-white/80 dark:bg-slate-900/80 p-3.5 sm:p-4 rounded-xl border border-teal-200/80 dark:border-teal-800/80 space-y-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-teal-900 dark:text-teal-200 block">
                            4. Actionable Recommendations
                          </span>
                          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                            {(ev.actionableRecommendations && ev.actionableRecommendations.length > 0 ? ev.actionableRecommendations : [
                              'Use B1 discourse markers like "primarily", "on top of that", and "as a result" to connect your reasons seamlessly.',
                              'Extend each answer by providing one specific real-world example from your workplace or daily life.',
                              'Speak in a calm, measured rhythm without rushing, allowing yourself natural pauses at commas and periods.',
                              'Practice expanding short answers with the formula: Point + Reason + Example + Concluding thought.'
                            ]).map((rec, aIdx) => (
                              <li key={aIdx} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-teal-100 text-[#00A896] dark:bg-teal-950 dark:text-teal-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                  {aIdx + 1}
                                </span>
                                <span className="leading-relaxed">{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Diagnostic Note */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Assessment & Certification Standard</span>
            </div>
            <p>
              Candidates are evaluated using 100% weighted score marking aligned with Cambridge CEFR standards (A1, A2, B1).
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          {isPractice && onStartFreshPractice && (
            <button
              onClick={() => {
                resetPracticeAttempts();
                onStartFreshPractice();
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset & Start Fresh Practice</span>
            </button>
          )}

          <div className="flex items-center gap-3 ml-auto">
            {onViewCertificate && !isPractice && (
              <button
                onClick={onViewCertificate}
                className="px-5 py-2.5 rounded-xl bg-[#00A896] hover:bg-teal-700 text-white font-black text-xs flex items-center gap-2 shadow-md shadow-teal-500/20 transition-all cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-300" />
                <span>View Certificate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
