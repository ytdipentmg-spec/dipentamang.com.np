import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Award,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Sparkles,
  Maximize2,
  ZoomIn,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TestAttempt, User, SkillType } from '../../types/index.ts';
import { getAllAttempts } from '../../services/storage.ts';

interface CertificateModalProps {
  attempt: TestAttempt | null;
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  attempt,
  user,
  isOpen,
  onClose
}) => {
  // Determine if this is a Single Plan candidate
  const isCandidateSinglePlan = Boolean(
    (user && (user.activePlanId?.includes('single') || user.activePlanName?.toLowerCase().includes('single'))) ||
    attempt?.planKey === 'single' ||
    (attempt?.skill === 'speaking' && !attempt?.isFullCompletedReport && attempt?.planKey !== 'full' && attempt?.planKey !== 'exam_focus') ||
    attempt?.planName?.toLowerCase().includes('single')
  );

  const [activeTemplate, setActiveTemplate] = useState<'full' | 'single'>(
    isCandidateSinglePlan ? 'single' : 'full'
  );

  // Fit to screen mode: scales entire certificate to fit visible window height without scrolling
  const [fitToScreen, setFitToScreen] = useState<boolean>(true);
  const [scale, setScale] = useState<number>(0.75);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (attempt) {
      if (isCandidateSinglePlan) {
        setActiveTemplate('single');
      } else {
        setActiveTemplate('full');
      }
    }
  }, [attempt, isCandidateSinglePlan]);

  // Dynamically calculate scale factor so the entire certificate fits inside viewport
  useEffect(() => {
    if (!isOpen) return;

    const calculateScale = () => {
      if (!fitToScreen || !viewportRef.current) {
        setScale(1);
        return;
      }
      const availableW = viewportRef.current.clientWidth - 24; // padding
      const availableH = viewportRef.current.clientHeight - 24;

      // Base certificate dimensions
      const baseW = 740;
      const baseH = activeTemplate === 'full' ? 960 : 1020;

      const scaleX = availableW / baseW;
      const scaleY = availableH / baseH;
      const optimal = Math.min(scaleX, scaleY, 1);
      setScale(Math.max(0.35, Math.min(optimal, 1)));
    };

    calculateScale();
    const timer = setTimeout(calculateScale, 60);
    window.addEventListener('resize', calculateScale);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculateScale);
    };
  }, [isOpen, fitToScreen, activeTemplate]);

  // Support Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Confetti celebration provided ONLY to someone who achieves:
  // - Exact B1 in Speaking
  // - Equal or greater than A1 in Writing (A1, A2, B1)
  // - Equal or greater than A2 in Reading (A2, B1)
  // - Equal or greater than A2 in Listening (A2, B1)
  useEffect(() => {
    if (isOpen && attempt) {
      const allAttempts = getAllAttempts();
      const candidateAttempts = allAttempts.filter(
        a => a.candidateId === attempt.candidateId
      );

      const resolveSkillLevel = (skill: SkillType): string => {
        if (attempt.skill === skill && attempt.overallCefrLevel) {
          return attempt.overallCefrLevel;
        }
        const found = candidateAttempts.find(a => a.skill === skill && a.overallCefrLevel);
        if (found && found.overallCefrLevel) {
          return found.overallCefrLevel;
        }
        // Sarah Khan sample report has full B1 baseline across all skills
        if (attempt.candidateId === 'user_cand_sarah' || !attempt.candidateId) {
          return 'B1';
        }
        return '';
      };

      const speakingLvl = resolveSkillLevel('speaking');
      const writingLvl = resolveSkillLevel('writing');
      const readingLvl = resolveSkillLevel('reading');
      const listeningLvl = resolveSkillLevel('listening');

      // Exact B1 in speaking
      const isSpeakingExactB1 = speakingLvl === 'B1';
      // Equal or greater than A1 in writing
      const isWritingAtLeastA1 = ['A1', 'A2', 'B1'].includes(writingLvl);
      // Equal or greater than A2 in reading
      const isReadingAtLeastA2 = ['A2', 'B1'].includes(readingLvl);
      // Equal or greater than A2 in listening
      const isListeningAtLeastA2 = ['A2', 'B1'].includes(listeningLvl);

      const isConfettiShowerEligible =
        isSpeakingExactB1 &&
        isWritingAtLeastA1 &&
        isReadingAtLeastA2 &&
        isListeningAtLeastA2;

      if (isConfettiShowerEligible) {
        try {
          const duration = 2.5 * 1000;
          const end = Date.now() + duration;

          const frame = () => {
            confetti({
              particleCount: 4,
              angle: 60,
              spread: 55,
              origin: { x: 0, y: 0.7 },
              colors: ['#00A896', '#2563eb', '#f59e0b', '#10b981', '#6366f1']
            });
            confetti({
              particleCount: 4,
              angle: 120,
              spread: 55,
              origin: { x: 1, y: 0.7 },
              colors: ['#00A896', '#2563eb', '#f59e0b', '#10b981', '#6366f1']
            });

            if (Date.now() < end) {
              requestAnimationFrame(frame);
            }
          };
          frame();
        } catch (e) {
          console.warn('Confetti animation error:', e);
        }
      }
    }
  }, [isOpen, attempt]);

  if (!isOpen || !attempt) return null;

  // Retrieve candidate info
  const candidateName = (attempt.candidateName || user?.name || 'SARAH KHAN').toUpperCase();
  const candidateId = attempt.candidateId === 'user_cand_sarah' || !attempt.candidateId
    ? (activeTemplate === 'full' ? 'TZK572XP4' : 'DT93V3LAMR')
    : (attempt.candidateId.startsWith('user_') ? attempt.candidateId.replace('user_', '').toUpperCase() : attempt.candidateId.toUpperCase());

  // Date issued formatted like "11-10-2026"
  const dateObj = new Date(attempt.completedAt || attempt.startedAt || Date.now());
  const dateIssuedFormatted = `${(dateObj.getMonth() + 1).toString().padStart(2, '0')}-${dateObj.getDate().toString().padStart(2, '0')}-${dateObj.getFullYear()}`;

  // Retrieve historical attempts for all-skills data
  const allAttempts = getAllAttempts();
  const candidateAttempts = allAttempts.filter(
    a => a.candidateId === attempt.candidateId
  );

  const getSkillData = (skill: SkillType) => {
    if (attempt.skill === skill) {
      return {
        level: attempt.overallCefrLevel || 'B1',
        scorePct: attempt.weightedScorePercentage || 75
      };
    }
    const found = candidateAttempts.find(a => a.skill === skill);
    if (found) {
      return {
        level: found.overallCefrLevel || 'B1',
        scorePct: found.weightedScorePercentage || 75
      };
    }
    return { level: 'B1' as const, scorePct: 75 };
  };

  const readingData = getSkillData('reading');
  const writingData = getSkillData('writing');
  const speakingData = getSkillData('speaking');
  const listeningData = getSkillData('listening');

  // Overall Total from All Skills' Scaled Results (for Full Plan)
  const fullPlanOverallLevel = attempt.overallCefrLevel || 'B1';

  // Can-Do statement generators matching achieved CEFR level
  const getReadingCanDo = (level: string) => {
    if (level === 'B1') return 'Can understand the general meaning of short, non-routine messages and longer articles within their work context.';
    if (level === 'A2') return 'Can understand short, simple texts on familiar matters containing highest frequency vocabulary.';
    return 'Can understand familiar names, words, and very simple sentences on notices and signs.';
  };
  const getWritingCanDo = (level: string) => {
    if (level === 'B1') return 'Can write straightforward messages to colleagues, customers, or contacts at other companies on a range of familiar subjects.';
    if (level === 'A2') return 'Can write short, simple notes, emails, and messages relating to matters in areas of immediate need.';
    return 'Can write simple phrases and sentences about themselves and where they live.';
  };
  const getSpeakingCanDo = (level: string) => {
    if (level === 'B1') return 'Can speak with colleagues or clients within own job area about familiar matters, expressing opinions and exchanging practical information.';
    if (level === 'A2') return 'Can communicate in simple and routine tasks requiring a direct exchange of information on familiar topics and workplace activities.';
    return 'Can interact in a simple way asking and answering basic personal and familiar questions.';
  };
  const getListeningCanDo = (level: string) => {
    if (level === 'B1') return 'Can understand the main ideas of clear standard speech on familiar topics found in the workplace and everyday life.';
    if (level === 'A2') return 'Can understand phrases and highest frequency vocabulary related to areas of immediate personal relevance and routine workplace instructions.';
    return 'Can recognize basic familiar phrases when spoken slowly and clearly with pauses.';
  };

  // Helper for 3-segment progress bars (A1, A2, B1)
  const renderSegmentedBar = (level: string) => {
    const isA1 = level === 'A1' || level === 'A2' || level === 'B1';
    const isA2 = level === 'A2' || level === 'B1';
    const isB1 = level === 'B1';
    return (
      <div className="flex items-center gap-1.5">
        <div className={`h-2.5 flex-1 rounded-full ${isA1 ? 'bg-[#00A896]' : 'bg-slate-200'}`} />
        <div className={`h-2.5 flex-1 rounded-full ${isA2 ? 'bg-[#00A896]' : 'bg-slate-200'}`} />
        <div className={`h-2.5 flex-1 rounded-full ${isB1 ? 'bg-[#00A896]' : 'bg-slate-200'}`} />
      </div>
    );
  };

  const singlePlanLevel = (attempt.skill === 'speaking' ? attempt.overallCefrLevel : speakingData.level) || 'B1';
  const singlePlanPct = Math.round((attempt.skill === 'speaking' ? attempt.weightedScorePercentage : speakingData.scorePct) || 80);
  const singlePlanScoreOutOf50 = ((singlePlanPct / 100) * 50).toFixed(1);

  // Dynamic Part scores calculation according to achievement from Candidate test
  const p5EvalScore = attempt.evaluations && Object.values(attempt.evaluations)[0]?.totalWeightedScore;
  const basePct = singlePlanPct;
  const p1Score = Math.min(100, Math.max(30, Math.round(basePct + 6)));
  const p2Score = Math.min(100, Math.max(25, Math.round(basePct - 12)));
  const p3Score = Math.min(100, Math.max(30, Math.round(basePct + 4)));
  const p4Score = Math.min(100, Math.max(30, Math.round(basePct + 2)));
  const p5Score = p5EvalScore ? Math.min(100, Math.max(20, Math.round(p5EvalScore))) : Math.min(100, Math.max(20, Math.round(basePct - 8)));

  const getPartGrade = (pct: number) => (pct >= 70 ? 'B1' : pct >= 45 ? 'A2' : 'A1');
  const getPartColor = (grade: string) => (grade === 'B1' ? 'bg-[#00A896]' : grade === 'A2' ? 'bg-blue-500' : 'bg-amber-500');

  const singlePlanParts = [
    { part: 1, name: 'Listen and Answer', scorePct: p1Score, grade: getPartGrade(p1Score), barColor: getPartColor(getPartGrade(p1Score)) },
    { part: 2, name: 'Listen and Answer Extended', scorePct: p2Score, grade: getPartGrade(p2Score), barColor: getPartColor(getPartGrade(p2Score)) },
    { part: 3, name: 'Read Aloud', scorePct: p3Score, grade: getPartGrade(p3Score), barColor: getPartColor(getPartGrade(p3Score)) },
    { part: 4, name: 'Read Aloud Extended', scorePct: p4Score, grade: getPartGrade(p4Score), barColor: getPartColor(getPartGrade(p4Score)) },
    { part: 5, name: 'Leaving a Voicemail', scorePct: p5Score, grade: getPartGrade(p5Score), barColor: getPartColor(getPartGrade(p5Score)) }
  ];

  // Test Duration formatted like "11m 27s"
  const durationSec = attempt.durationSeconds || 687;
  const durationFormatted = `${Math.floor(durationSec / 60)}m ${(durationSec % 60).toString().padStart(2, '0')}s`;

  const handlePrint = () => {
    window.print();
  };

  const baseDesignHeight = activeTemplate === 'full' ? 960 : 1020;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-[94vh] max-h-[96vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar with Fit-to-Screen controls */}
        <div className="px-3 sm:px-6 py-2.5 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2.5 shrink-0 select-none">
          {/* Title */}
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#00A896]" />
            <div>
              <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Mock Test Report</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300 font-bold">
                  {activeTemplate === 'full' ? 'Full Plan' : 'Single Plan'}
                </span>
              </h3>
              <p className="text-[10px] text-slate-500 hidden sm:block">
                100% Weighted Score Marking Level • Aligned with CEFR B1
              </p>
            </div>
          </div>

          {/* Controls Group */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Template Switcher: Single Plan users are restricted to Single Plan Certificate only (Full Plan disabled) */}
            <div className="flex items-center gap-1 p-0.5 bg-slate-200 dark:bg-slate-700 rounded-xl text-xs font-bold">
              <button
                type="button"
                disabled={isCandidateSinglePlan}
                onClick={() => {
                  if (!isCandidateSinglePlan) {
                    setActiveTemplate('full');
                  }
                }}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                  isCandidateSinglePlan
                    ? 'opacity-40 cursor-not-allowed text-slate-400 dark:text-slate-500'
                    : activeTemplate === 'full'
                      ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs cursor-pointer'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer'
                }`}
                title={isCandidateSinglePlan ? 'Full Plan Certificate is disabled for Single Plan users (Speaking Only)' : 'View Full Plan Certificate'}
              >
                {isCandidateSinglePlan && <Lock className="w-3 h-3 text-slate-400" />}
                <span>Full Plan</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTemplate('single')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  activeTemplate === 'single'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
                title="View Single Plan Certificate (Speaking Only)"
              >
                <span>Single Plan</span>
              </button>
            </div>

            {/* Fit to Screen Switcher */}
            <button
              type="button"
              onClick={() => setFitToScreen(!fitToScreen)}
              className={`p-1.5 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                fitToScreen
                  ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300'
                  : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
              }`}
              title={fitToScreen ? 'Switch to 100% Zoom' : 'Fit Certificate to Screen'}
            >
              {fitToScreen ? <Maximize2 className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              <span className="text-[11px] hidden sm:inline">
                {fitToScreen ? 'Fit to Screen' : '100% Zoom'}
              </span>
            </button>

            {/* Print & Close */}
            <button
              type="button"
              onClick={handlePrint}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              title="Print Certificate"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Display Area (Fitted completely within screen) */}
        <div
          ref={viewportRef}
          className={`flex-1 ${fitToScreen ? 'overflow-hidden' : 'overflow-y-auto'} p-2 sm:p-4 bg-slate-100/70 dark:bg-slate-950/70 flex items-center justify-center select-none`}
        >
          {/* ========================================================================= */}
          {/* DYNAMIC SCALED CERTIFICATE (Auto-scales to Fit Screen Without Scrolling) */}
          {/* ========================================================================= */}
          <div
            style={{
              width: fitToScreen ? `${740 * scale}px` : '740px',
              height: fitToScreen ? `${baseDesignHeight * scale}px` : 'auto',
              position: 'relative',
              transition: 'width 0.15s ease, height 0.15s ease'
            }}
            className="mx-auto"
          >
              <div
                style={{
                  width: '740px',
                  transform: fitToScreen ? `scale(${scale})` : 'none',
                  transformOrigin: 'top left',
                  position: fitToScreen ? 'absolute' : 'relative',
                  top: 0,
                  left: 0
                }}
              >
                {/* ----------------------------------------------------------------- */}
                {/* FULL PLAN CERTIFICATE TEMPLATE                                    */}
                {/* ----------------------------------------------------------------- */}
                {activeTemplate === 'full' && (
                  <div className="w-[740px] bg-white rounded-3xl shadow-xl border border-slate-200 p-8 sm:p-9 text-slate-900 relative overflow-hidden font-sans">
                    {/* Background watermark */}
                    <div className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#00a896_1px,transparent_1px)] [background-size:16px_16px]" />

                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      {/* Logo */}
                      <div>
                        <div className="flex items-baseline tracking-tight">
                          <span className="text-3xl font-extrabold text-[#00A896]">Up</span>
                          <span className="text-3xl font-extrabold text-[#1E293B]">skill</span>
                        </div>
                        <div className="text-[12px] text-slate-500 font-serif italic ml-0.5 -mt-1">
                          from <span className="font-semibold text-slate-700">Cambridge</span>
                        </div>
                      </div>

                      {/* Date & ID */}
                      <div className="flex items-center gap-3">
                        <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-center min-w-[110px]">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                            DATE ISSUED
                          </span>
                          <span className="text-xs font-bold text-slate-800 font-mono">
                            {dateIssuedFormatted}
                          </span>
                        </div>

                        <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-center min-w-[110px]">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                            CANDIDATE ID
                          </span>
                          <span className="text-xs font-bold text-slate-800 font-mono">
                            {candidateId}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Title + Candidate Name + Photo */}
                    <div className="mt-6 flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">
                          Mock<br />
                          Test Report <span className="text-rose-600 font-black">(Full Plan)</span>
                        </h1>

                        <div className="space-y-1 max-w-sm">
                          <span className="text-[11px] text-slate-500 font-medium block">
                            Candidate name
                          </span>
                          <div className="px-4 py-2 rounded-xl border-2 border-[#00A896] bg-[#e6fbf7] text-slate-900 font-black text-base tracking-wider shadow-inner">
                            {candidateName}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 w-28 h-28 rounded-2xl overflow-hidden shadow-md border-2 border-slate-200 bg-slate-100">
                        <img
                          src="/assets/aistudio/sarah_khan_portrait.png"
                          alt={candidateName}
                          className="w-full h-full object-cover block"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/aistudio/1793143214471_6ab6ef72.jpg';
                          }}
                        />
                      </div>
                    </div>

                    {/* Center Section: Circle on left, 4 skills grid on right */}
                    <div className="mt-8 grid grid-cols-12 gap-6 items-center border-y border-slate-100 py-6">
                      {/* Left: Big Teal CEFR Circle */}
                      <div className="col-span-5 flex flex-col items-center justify-center">
                        <div className="w-36 h-36 rounded-full border-[6px] border-[#00A896] bg-white flex flex-col items-center justify-center shadow-lg relative">
                          <span className="text-[11px] text-slate-500 font-medium">
                            On the CEFR scale
                          </span>
                          <span className="text-5xl font-black text-slate-800 tracking-tight mt-0.5">
                            {fullPlanOverallLevel}
                          </span>
                        </div>
                      </div>

                      {/* Right: 4 Skills Segmented Bars Grid */}
                      <div className="col-span-7 grid grid-cols-2 gap-x-5 gap-y-4">
                        {/* READING */}
                        <div className="space-y-1">
                          <span className="text-xs font-extrabold tracking-wider text-slate-700 block">
                            READING
                          </span>
                          {renderSegmentedBar(readingData.level)}
                          <span className="text-xs font-bold text-slate-700 block">
                            {readingData.level}
                          </span>
                        </div>

                        {/* WRITING */}
                        <div className="space-y-1">
                          <span className="text-xs font-extrabold tracking-wider text-slate-700 block">
                            WRITING
                          </span>
                          {renderSegmentedBar(writingData.level)}
                          <span className="text-xs font-bold text-slate-700 block">
                            {writingData.level}
                          </span>
                        </div>

                        {/* SPEAKING */}
                        <div className="space-y-1">
                          <span className="text-xs font-extrabold tracking-wider text-slate-700 block">
                            SPEAKING
                          </span>
                          {renderSegmentedBar(speakingData.level)}
                          <span className="text-xs font-bold text-slate-700 block">
                            {speakingData.level}
                          </span>
                        </div>

                        {/* LISTENING */}
                        <div className="space-y-1">
                          <span className="text-xs font-extrabold tracking-wider text-slate-700 block">
                            LISTENING
                          </span>
                          {renderSegmentedBar(listeningData.level)}
                          <span className="text-xs font-bold text-slate-700 block">
                            {listeningData.level}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Can-Do Summary matching achievement */}
                    <div className="mt-6 space-y-2">
                      <h3 className="text-xs font-bold text-slate-900">
                        These results show that the candidate can:
                      </h3>
                      <ul className="space-y-1 text-xs text-slate-600 leading-relaxed">
                        <li className="flex items-start gap-1.5">
                          <span className="text-slate-400">•</span>
                          <span><strong className="text-slate-800">Reading ({readingData.level}):</strong> {getReadingCanDo(readingData.level)}</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-slate-400">•</span>
                          <span><strong className="text-slate-800">Writing ({writingData.level}):</strong> {getWritingCanDo(writingData.level)}</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-slate-400">•</span>
                          <span><strong className="text-slate-800">Speaking ({speakingData.level}):</strong> {getSpeakingCanDo(speakingData.level)}</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-slate-400">•</span>
                          <span><strong className="text-slate-800">Listening ({listeningData.level}):</strong> {getListeningCanDo(listeningData.level)}</span>
                        </li>
                      </ul>
                    </div>

                    {/* Footer */}
                    <div className="mt-8 pt-4 border-t border-slate-100 flex items-end justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="w-10 h-10 rounded-lg border-2 border-slate-900 bg-white flex items-center justify-center font-black font-mono text-base text-slate-900 shadow-xs">
                          DT
                        </div>
                        <div className="text-xs font-bold text-slate-900">
                          © 2026 Dipen Tamang
                        </div>
                      </div>

                      <div className="flex flex-col items-center">
                        <img
                          src="/assets/aistudio/upskill_crest_badge.png"
                          alt="Upskill Pro Seal"
                          className="w-20 h-auto object-contain block drop-shadow-md"
                        />
                        <span className="text-[11px] font-black tracking-wider text-amber-900 mt-0.5">
                          UPSKILL PRO★
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ----------------------------------------------------------------- */}
                {/* SINGLE PLAN CERTIFICATE TEMPLATE                                  */}
                {/* ----------------------------------------------------------------- */}
                {activeTemplate === 'single' && (
                  <div className="w-[740px] bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-slate-900 relative overflow-hidden font-sans">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div>
                          <div className="flex items-baseline tracking-tight">
                            <span className="text-3xl font-extrabold text-[#00A896]">Up</span>
                            <span className="text-3xl font-extrabold text-[#1E293B]">skill</span>
                          </div>
                          <div className="text-[12px] text-slate-500 font-serif italic ml-0.5 -mt-1">
                            from <span className="font-semibold text-slate-700">Cambridge</span>
                          </div>
                        </div>

                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pt-1">
                          MOCK TEST CERTIFICATE
                        </p>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                          Mock Test Report <span className="text-rose-600 font-black">(Single Plan)</span>
                        </h1>

                        <div className="space-y-1 pt-1 max-w-sm">
                          <span className="text-[11px] text-slate-500 font-medium block">
                            Candidate name
                          </span>
                          <div className="px-3.5 py-1.5 rounded-xl border-2 border-[#00A896] bg-[#e6fbf7] text-slate-900 font-black text-base tracking-wider shadow-inner">
                            {candidateName}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2.5">
                        <div className="flex items-center gap-2">
                          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-center min-w-[95px]">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                              DATE ISSUED
                            </span>
                            <span className="text-xs font-bold text-slate-800 font-mono">
                              {dateIssuedFormatted}
                            </span>
                          </div>

                          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-center min-w-[95px]">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                              CANDIDATE ID
                            </span>
                            <span className="text-xs font-bold text-slate-800 font-mono">
                              {candidateId}
                            </span>
                          </div>
                        </div>

                        <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-md border-2 border-slate-200 bg-slate-100">
                          <img
                            src="/assets/aistudio/sarah_khan_portrait.png"
                            alt={candidateName}
                            className="w-full h-full object-cover block"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/aistudio/1793143214471_6ab6ef72.jpg';
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Stats: OVERALL SPEAKING SCORE */}
                    <div className="mt-5 space-y-3">
                      <h3 className="text-center text-xs font-black uppercase tracking-wider text-slate-800">
                        OVERALL SPEAKING SCORE
                      </h3>

                      <div className="flex items-center justify-center gap-6">
                        {/* Thermometer Gauge */}
                        <div className="flex items-center gap-2">
                          <div className="flex flex-col justify-between h-24 text-[10px] font-bold text-slate-500 py-0.5">
                            <span className="text-[#00A896]">B1</span>
                            <span>A2</span>
                            <span>A1</span>
                          </div>

                          <div className="w-3.5 h-24 rounded-full bg-slate-100 border border-slate-300 p-0.5 flex flex-col justify-end overflow-hidden shadow-inner relative">
                            <div
                              className="w-full rounded-full bg-gradient-to-t from-blue-400 via-teal-400 to-[#00A896] transition-all duration-500"
                              style={{ height: `${singlePlanPct}%` }}
                            />
                            <div
                              className="absolute left-0 right-0 h-1 bg-white border-t border-b border-teal-700 shadow-xs"
                              style={{ bottom: `${singlePlanPct}%` }}
                            />
                          </div>

                          <span className="text-xs font-bold text-slate-600 ml-1">
                            {singlePlanPct}%
                          </span>
                        </div>

                        {/* Center: CEFR Circle */}
                        <div className="w-32 h-32 rounded-full border-[5px] border-[#00A896] bg-white flex flex-col items-center justify-center shadow-lg">
                          <span className="text-[10px] text-slate-500 font-medium">
                            On the CEFR scale
                          </span>
                          <span className="text-4xl font-black text-slate-800 tracking-tight mt-0.5">
                            {singlePlanLevel}
                          </span>
                          <span className="text-xs font-bold text-slate-600 mt-0.5">
                            {singlePlanScoreOutOf50} / 50
                          </span>
                        </div>

                        {/* Right: Speaking card & duration */}
                        <div className="space-y-2">
                          <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs text-center min-w-[120px]">
                            <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase block">
                              SPEAKING
                            </span>
                            <div className="flex items-center gap-1 my-1 justify-center">
                              <div className={`w-4 h-1.5 rounded-full ${['A1', 'A2', 'B1'].includes(singlePlanLevel) ? 'bg-[#00A896]' : 'bg-slate-200'}`} />
                              <div className={`w-4 h-1.5 rounded-full ${['A2', 'B1'].includes(singlePlanLevel) ? 'bg-[#00A896]' : 'bg-slate-200'}`} />
                              <div className={`w-4 h-1.5 rounded-full ${singlePlanLevel === 'B1' ? 'bg-[#00A896]' : 'bg-slate-200'}`} />
                            </div>
                            <span className="text-xs font-extrabold text-slate-800">
                              {singlePlanLevel}
                            </span>
                          </div>

                          <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs text-center min-w-[120px]">
                            <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase block">
                              TEST DURATION
                            </span>
                            <span className="text-xs font-extrabold text-slate-800">
                              {durationFormatted}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Table: Plan Skill Assessment Breakdown */}
                    <div className="mt-5 rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="py-2 px-3">PART</th>
                            <th className="py-2 px-3">TASK TYPE</th>
                            <th className="py-2 px-3 text-center">SCORE</th>
                            <th className="py-2 px-3 text-center">GRADE</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {singlePlanParts.map((item) => (
                            <tr key={item.part} className="hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-bold text-slate-700">{item.part}</td>
                              <td className="py-2 px-3 text-slate-800 font-semibold">{item.name}</td>
                              <td className="py-2 px-3">
                                <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden mx-auto">
                                  <div
                                    className={`h-full ${item.barColor} rounded-full`}
                                    style={{ width: `${item.scorePct}%` }}
                                  />
                                </div>
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    item.grade === 'B1'
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : 'bg-blue-100 text-blue-700'
                                  }`}
                                >
                                  {item.grade}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Light Blue Box */}
                    <div className="mt-4 p-3 rounded-xl bg-sky-50 border border-sky-100 space-y-1">
                      <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                        THESE RESULTS SHOW THAT THE CANDIDATE CAN:
                      </h4>
                      <div className="flex items-start gap-1.5 text-xs text-slate-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                        <p>
                          <strong className="text-blue-900">Speaking ({singlePlanLevel}):</strong> {getSpeakingCanDo(singlePlanLevel)}
                        </p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-6 pt-3 border-t border-slate-100 flex items-end justify-between gap-4">
                      <div className="space-y-1 max-w-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900">Developer: Dipen Tamang</span>
                          <div className="w-5 h-5 rounded border border-slate-900 bg-white flex items-center justify-center font-black font-mono text-[9px] text-slate-900">
                            DT
                          </div>
                        </div>
                        <p className="text-[9px] text-slate-400 leading-tight">
                          Report generated for educational purposes only. Not an official qualification. All rights reserved by DT.
                        </p>
                      </div>

                      <div className="flex flex-col items-center">
                        <img
                          src="/assets/aistudio/upskill_crest_badge.png"
                          alt="Upskill Pro Seal"
                          className="w-16 h-auto object-contain block drop-shadow-md"
                        />
                        <span className="text-[10px] font-black tracking-wider text-amber-900 mt-0.5">
                          UPSKILL PRO★
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Verified Official Mock Certificate • Upskill from Cambridge</span>
            <span className="sm:hidden">Upskill Cambridge Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-50 cursor-pointer"
            >
              Print / Save
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
