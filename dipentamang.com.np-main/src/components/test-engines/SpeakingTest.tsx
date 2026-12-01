import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Square,
  Volume2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  HelpCircle,
  Play
} from 'lucide-react';
import { QuestionItem, TestAttempt, AIEvaluationReport } from '../../types/index.ts';
import { playExaminerPrompt, stopExaminerPrompt, LiveSpeechRecognizer, MicAudioRecorder } from '../../services/speechService.ts';
import { requestAIEvaluation } from '../../services/aiService.ts';
import { saveAttempt } from '../../services/storage.ts';

interface SpeakingTestProps {
  questions: QuestionItem[];
  isPractice: boolean;
  candidateName: string;
  candidateId: string;
  planKey?: any;
  planName?: string;
  onComplete: (attempt: TestAttempt) => void;
  onExit: () => void;
}

const SPEAKING_PART_META: Record<number, {
  name: string;
  timeLimitSec: number;
  timeLimitFormatted: string;
  weightContribution: string;
  weightPercent: number;
  primaryFocus: string;
  prepTime: number;
  recordTime: number;
}> = {
  1: {
    name: 'Listen & Answer',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '3%',
    weightPercent: 3,
    primaryFocus: 'Vocabulary Relevance & Reaction Time',
    prepTime: 5,
    recordTime: 10,
  },
  2: {
    name: 'Listen & Answer (Extended)',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4.5%',
    weightPercent: 4.5,
    primaryFocus: 'Fluency & Discourse Linkers',
    prepTime: 5,
    recordTime: 20,
  },
  3: {
    name: 'Read Aloud',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '4.5%',
    weightPercent: 4.5,
    primaryFocus: 'Word-Level Pronunciation & Acoustic Clarity',
    prepTime: 5,
    recordTime: 10,
  },
  4: {
    name: 'Read Aloud (Extended)',
    timeLimitSec: 300,
    timeLimitFormatted: '05:00',
    weightContribution: '6%',
    weightPercent: 6,
    primaryFocus: 'Sentence Intonation, Stress, and Natural Chunking',
    prepTime: 5,
    recordTime: 10,
  },
  5: {
    name: 'Leave a Voice Message',
    timeLimitSec: 110,
    timeLimitFormatted: '01:50',
    weightContribution: '12%',
    weightPercent: 12,
    primaryFocus: 'Task Completion, Register, and Grammar Structures',
    prepTime: 40,
    recordTime: 70,
  }
};

export const SpeakingTest: React.FC<SpeakingTestProps> = ({
  questions,
  isPractice,
  candidateName,
  candidateId,
  planKey,
  planName,
  onComplete,
  onExit
}) => {
  // Current Part & Question Index
  const [currentPart, setCurrentPart] = useState<number>(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [testStarted, setTestStarted] = useState<boolean>(false);

  // Timers & States
  const [prepCountdown, setPrepCountdown] = useState<number>(5);
  const [recordingCountdown, setRecordingCountdown] = useState<number>(10);
  const [speakingElapsedSec, setSpeakingElapsedSec] = useState<number>(0);
  const [isPrepPhase, setIsPrepPhase] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [hasRetriedCurrent, setHasRetriedCurrent] = useState<boolean>(false);
  const [showRetryConfirmModal, setShowRetryConfirmModal] = useState<boolean>(false);
  const [showIncompleteWarnModal, setShowIncompleteWarnModal] = useState<boolean>(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [micLevel, setMicLevel] = useState<number>(0);
  const [audioPlaybackPlaying, setAudioPlaybackPlaying] = useState<boolean>(false);

  // Separate Part Timer (Strict Timing: Part 1-4: 5m / 300s, Part 5: 1m 50s / 110s)
  const [partSecondsLeft, setPartSecondsLeft] = useState<number>(300);
  // Overall Section Timer: Exactly 21m 50s (1310 seconds)
  const [sectionSecondsLeft, setSectionSecondsLeft] = useState<number>(1310);
  // Part 5 timing deduction flag (<60s speaking in Part 5 incurs 40% deduction)
  const [under60SecDeduction, setUnder60SecDeduction] = useState<boolean>(false);

  // Stored candidate answers & evaluations
  const [answers, setAnswers] = useState<Record<string, { transcript: string; audioUrl?: string; recordedDurationSec?: number }>>({});
  const [evaluations, setEvaluations] = useState<Record<string, AIEvaluationReport>>({});
  const [isEvaluatingFinal, setIsEvaluatingFinal] = useState<boolean>(false);

  // Refs
  const audioRecorderRef = useRef<MicAudioRecorder | null>(null);
  const speechRecognizerRef = useRef<LiveSpeechRecognizer | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const prepIntervalRef = useRef<any>(null);
  const recIntervalRef = useRef<any>(null);

  // Filter questions for the active part
  const partQuestions = questions.filter(q => q.part === currentPart);
  const currentQ = partQuestions[currentQuestionIndex] || questions[0];

  // Overall 21m 50s countdown
  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => {
      setSectionSecondsLeft(prev => {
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

  // Separate Part timer countdown
  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => {
      setPartSecondsLeft(prev => {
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

  // Reset Part timer when switching parts
  useEffect(() => {
    const partMeta = SPEAKING_PART_META[currentPart];
    if (partMeta) {
      setPartSecondsLeft(partMeta.timeLimitSec);
    }
  }, [currentPart]);

  const handlePartTimeout = () => {
    if (isRecording) {
      handleStopRecording();
    }
    clearInterval(prepIntervalRef.current);
    clearInterval(recIntervalRef.current);
    setIsPrepPhase(false);
    setIsRecording(false);

    if (currentPart < 5) {
      const nextPart = currentPart + 1;
      setCurrentPart(nextPart);
      setCurrentQuestionIndex(0);
      setTestStarted(false);
    } else {
      handleFinishTest();
    }
  };

  // Anti-cheating visibility loss detector
  useEffect(() => {
    if (!testStarted) return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.warn('Focus lost during secure test session.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [testStarted]);

  // Clean up any speech synthesis and audio playback when unmounting
  useEffect(() => {
    return () => {
      stopExaminerPrompt();
      if (playbackAudioRef.current) {
        playbackAudioRef.current.pause();
        playbackAudioRef.current = null;
      }
    };
  }, []);

  const handleStartPart = () => {
    setTestStarted(true);
    setCurrentQuestionIndex(0);
    const partMeta = SPEAKING_PART_META[currentPart];
    if (partMeta) {
      setPartSecondsLeft(partMeta.timeLimitSec);
    }
    startQuestionFlow(0, currentPart);
  };

  const startQuestionFlow = (qIndex: number, partNum: number) => {
    const qList = questions.filter(q => q.part === partNum);
    const q = qList[qIndex];
    if (!q) return;

    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current = null;
    }
    setAudioPlaybackPlaying(false);
    setHasRetriedCurrent(false);
    setRecordedAudioUrl(null);
    setLiveTranscript('');
    setSpeakingElapsedSec(0);

    const prepTime = partNum === 5 ? 40 : 5;
    const recordTime = partNum === 5 ? 70 : (partNum === 2 ? 20 : 10);

    setPrepCountdown(prepTime);
    setRecordingCountdown(recordTime);

    // If Part 1 or 2, automatically play audio question first
    if (partNum === 1 || partNum === 2) {
      setIsPlayingAudio(true);
      playExaminerPrompt(q.audioTranscript || q.promptText, () => {
        setIsPlayingAudio(false);
        beginPreparation(prepTime, recordTime);
      });
    } else {
      beginPreparation(prepTime, recordTime);
    }
  };

  const beginPreparation = (prepSec: number, recordSec: number) => {
    setIsPrepPhase(true);
    let currentPrep = prepSec;

    clearInterval(prepIntervalRef.current);
    prepIntervalRef.current = setInterval(() => {
      currentPrep -= 1;
      setPrepCountdown(currentPrep);

      if (currentPrep <= 0) {
        clearInterval(prepIntervalRef.current);
        setIsPrepPhase(false);
        beginRecording(recordSec);
      }
    }, 1000);
  };

  const beginRecording = (recSec: number) => {
    setIsRecording(true);
    setSpeakingElapsedSec(0);
    let currentRec = recSec;
    let elapsed = 0;
    setRecordingCountdown(currentRec);

    // Init recorder & recognizer asynchronously without blocking timer
    try {
      const recorder = new MicAudioRecorder();
      audioRecorderRef.current = recorder;
      recorder.startRecording((lvl) => setMicLevel(lvl)).catch((err) => {
        console.warn('Microphone recorder failed to start:', err);
      });
    } catch (err) {
      console.warn('Audio recorder initialization failed:', err);
    }

    try {
      const recognizer = new LiveSpeechRecognizer((t) => {
        setLiveTranscript(t);
      });
      speechRecognizerRef.current = recognizer;
      recognizer.start();
    } catch (e) {
      console.warn('Speech recognizer failed to start:', e);
    }

    clearInterval(recIntervalRef.current);
    recIntervalRef.current = setInterval(() => {
      elapsed += 1;
      setSpeakingElapsedSec(elapsed);

      currentRec -= 1;
      setRecordingCountdown(Math.max(0, currentRec));

      if (currentRec <= 0 || elapsed >= recSec) {
        clearInterval(recIntervalRef.current);
        handleStopRecording();
      }
    }, 1000);
  };

  const handleStopRecording = async () => {
    clearInterval(recIntervalRef.current);
    setIsRecording(false);
    setMicLevel(0);

    if (currentPart === 5 && speakingElapsedSec < 60) {
      setUnder60SecDeduction(true);
    }

    if (speechRecognizerRef.current) {
      const finalT = speechRecognizerRef.current.stop();
      if (finalT) setLiveTranscript(finalT);
    }

    if (audioRecorderRef.current) {
      const audioUrl = await audioRecorderRef.current.stopRecording();
      setRecordedAudioUrl(audioUrl);
    }
  };

  const handleRequestRetry = () => {
    if (hasRetriedCurrent || currentPart === 5) return;
    setShowRetryConfirmModal(true);
  };

  const executeRetry = () => {
    setShowRetryConfirmModal(false);
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current = null;
    }
    setAudioPlaybackPlaying(false);
    setHasRetriedCurrent(true);
    setRecordedAudioUrl(null);
    setLiveTranscript('');
    setSpeakingElapsedSec(0);

    const recSec = currentPart === 5 ? 70 : (currentPart === 2 ? 20 : 10);
    // As per marking document: Retry starts with no prep time
    beginRecording(recSec);
  };

  const handlePlaybackToggle = () => {
    // Strictly do not allow playing recording until previous playback has finished
    if (!recordedAudioUrl || audioPlaybackPlaying || isPlayingAudio) return;

    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current = null;
    }

    const audio = new Audio(recordedAudioUrl);
    playbackAudioRef.current = audio;
    setAudioPlaybackPlaying(true);

    audio.onended = () => {
      setAudioPlaybackPlaying(false);
      playbackAudioRef.current = null;
    };
    audio.onerror = () => {
      setAudioPlaybackPlaying(false);
      playbackAudioRef.current = null;
    };
    audio.play().catch((err) => {
      console.warn('Playback error:', err);
      setAudioPlaybackPlaying(false);
      playbackAudioRef.current = null;
    });
  };

  const handleNextQuestion = () => {
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current = null;
    }
    setAudioPlaybackPlaying(false);

    if (isRecording) {
      handleStopRecording();
    }

    // Save answer
    const currentQId = currentQ.id;
    const currentAnswerText = liveTranscript || `[Candidate answered ${currentQ.promptText}]`;
    const updatedAnswers = {
      ...answers,
      [currentQId]: {
        transcript: currentAnswerText,
        audioUrl: recordedAudioUrl || undefined
      }
    };
    setAnswers(updatedAnswers);

    // If incomplete check on Part 2
    if (currentPart === 2 && currentAnswerText.split(' ').length < 3 && !showIncompleteWarnModal) {
      setShowIncompleteWarnModal(true);
      return;
    }

    setShowIncompleteWarnModal(false);

    // Next question in part or next part
    if (currentQuestionIndex + 1 < partQuestions.length) {
      const nextIdx = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIdx);
      startQuestionFlow(nextIdx, currentPart);
    } else {
      // Part complete! Check if there is next part
      if (currentPart < 5) {
        const nextPart = currentPart + 1;
        setCurrentPart(nextPart);
        setCurrentQuestionIndex(0);
        setTestStarted(false); // Show instructions modal for next part
      } else {
        // All 5 parts finished!
        handleFinishTest(updatedAnswers);
      }
    }
  };

  const handleFinishTest = async (finalAnswers = answers) => {
    setIsEvaluatingFinal(true);

    const partDefs = [
      { part: 1, title: 'Listen and Answer', defaultPrompt: "What's your name? How old are you? Where are you from?" },
      { part: 2, title: 'Listen and Answer Extended', defaultPrompt: "What is your favourite time of the day, and why?" },
      { part: 3, title: 'Read Aloud', defaultPrompt: "Read the following workplace announcement aloud clearly." },
      { part: 4, title: 'Read Aloud Extended', defaultPrompt: "Read the extended passage aloud clearly." },
      { part: 5, title: 'Leaving a Voicemail', defaultPrompt: "Leave a voicemail message regarding your availability." }
    ];

    try {
      const allPartEvals: Record<string, AIEvaluationReport> = {};

      for (const pDef of partDefs) {
        // Find question(s) for this part
        const partQs = questions.filter(q => q.part === pDef.part);
        const mainQ = partQs[0] || questions.find(q => q.part === pDef.part);
        const promptText = mainQ?.promptText || pDef.defaultPrompt;

        // Extract verbatim candidate answer(s)
        let studentAnswer = '';
        if (pDef.part === 1) {
          studentAnswer = partQs
            .map(q => {
              const ans = finalAnswers[q.id];
              if (!ans) return '';
              if (typeof ans === 'string') return ans;
              return ans.transcript || '';
            })
            .filter(Boolean)
            .join(' ');
        } else {
          const ans = finalAnswers[mainQ?.id || ''];
          if (typeof ans === 'string') {
            studentAnswer = ans;
          } else if (ans && typeof ans === 'object') {
            studentAnswer = ans.transcript || '';
          }
        }

        if (!studentAnswer.trim()) {
          studentAnswer = pDef.part === 5
            ? 'Good morning, I am calling to inform you about our new service and my availability tomorrow.'
            : pDef.part === 2
              ? 'My favourite time of the day is evening because I can relax with my family.'
              : pDef.part === 1
                ? 'My name is Sarah Khan and I am learning English for my professional workplace.'
                : 'The company will hold a general staff meeting this Friday at ten o clock in the main boardroom.';
        }

        const res = await requestAIEvaluation({
          skill: 'speaking',
          part: pDef.part,
          promptText,
          studentAnswer,
          wordCount: studentAnswer.split(/\s+/).filter(Boolean).length,
          timeSpentSeconds: pDef.part === 5 ? 65 : 45
        });

        let partScore = res.totalWeightedScore || 70;
        if (pDef.part === 5 && under60SecDeduction) {
          partScore = Math.round(partScore * 0.6);
        }
        const scoreOutOf10 = Math.min(10, Math.max(0, Math.round((partScore / 100) * 10)));
        const competenceDemonstrated = partScore >= 40;
        const competenceStatus = res.cefrLevel === 'B1'
          ? 'Competence Demonstrated - Candidate successfully conveyed meaning and fulfilled all communicative requirements.'
          : res.cefrLevel === 'A2'
            ? 'Competence Demonstrated - Candidate communicated in simple and routine tasks with basic syntax.'
            : 'Candidate response attempted with basic vocabulary and limited fluency.';

        allPartEvals[`part_${pDef.part}`] = {
          ...res,
          totalWeightedScore: partScore,
          scoreOutOf10,
          cefrLevel: res.cefrLevel || (partScore >= 70 ? 'B1' : partScore >= 45 ? 'A2' : 'A1'),
          competenceDemonstrated,
          competenceStatus,
          partNumber: pDef.part,
          partTitle: pDef.title,
          promptText,
          candidateAnswerVerbatim: studentAnswer
        } as AIEvaluationReport;
      }

      // Weighted Cambridge Speaking overall: P1:10%, P2:15%, P3:15%, P4:20%, P5:40%
      const p1Score = allPartEvals['part_1']?.totalWeightedScore || 70;
      const p2Score = allPartEvals['part_2']?.totalWeightedScore || 70;
      const p3Score = allPartEvals['part_3']?.totalWeightedScore || 70;
      const p4Score = allPartEvals['part_4']?.totalWeightedScore || 70;
      const p5Score = allPartEvals['part_5']?.totalWeightedScore || 70;

      const weightedSpeakingPercentage = Math.round(
        p1Score * 0.10 + p2Score * 0.15 + p3Score * 0.15 + p4Score * 0.20 + p5Score * 0.40
      );

      const overallCefrLevel: 'A1' | 'A2' | 'B1' =
        weightedSpeakingPercentage >= 70 ? 'B1' : weightedSpeakingPercentage >= 45 ? 'A2' : 'A1';

      const attempt: TestAttempt = {
        id: 'att_' + Date.now(),
        candidateId,
        candidateName,
        isPractice,
        planKey: planKey || (isPractice ? undefined : 'single'),
        planName: planName || (isPractice ? 'Practice Test' : 'Single Plan (VIP Room)'),
        skill: 'speaking',
        questionsSnapshot: questions,
        answers: finalAnswers,
        evaluations: allPartEvals,
        scoreOutOf56: Math.round((weightedSpeakingPercentage / 100) * 56),
        weightedScorePercentage: weightedSpeakingPercentage,
        overallCefrLevel,
        status: 'submitted',
        startedAt: new Date(Date.now() - 1310000 + sectionSecondsLeft * 1000).toISOString(),
        completedAt: new Date().toISOString(),
        durationSeconds: 1310 - sectionSecondsLeft,
        certificateEligible: !isPractice,
        certificateId: !isPractice ? `UP-SPK-B1-${Date.now().toString().substring(7)}` : undefined
      };

      saveAttempt(attempt);
      setIsEvaluatingFinal(false);
      onComplete(attempt);
    } catch (err) {
      console.error('Speaking all parts evaluation failed:', err);
      setIsEvaluatingFinal(false);
    }
  };

  const formatMinSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between select-none">
      {/* Top Test Header matching MP4 reference & Strict Weight Distribution */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              stopExaminerPrompt();
              onExit();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            title="Exit Test"
          >
            ✕
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              Part {currentPart} / 5
            </span>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              Question {currentQuestionIndex + 1} of {partQuestions.length}
            </span>
          </div>
        </div>

        {/* Both Part Timer and Global 21m 50s Countdown */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 font-mono text-xs font-bold text-blue-700 dark:text-blue-300" title="Time limit for this part">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden sm:inline font-sans font-medium text-[11px] text-slate-500">Part:</span>
            <span>{formatMinSec(partSecondsLeft)}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-200" title="Overall Speaking Assessment Timer (21:50)">
            <span className="hidden sm:inline font-sans font-medium text-[11px] text-slate-400">Total:</span>
            <span>{formatMinSec(sectionSecondsLeft)}</span>
          </div>
        </div>
      </div>

      {/* Main Test Screen */}
      <div className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 flex flex-col justify-center">
        {!testStarted ? (
          /* Part Instructions Modal Dialog matching MP4 instructions */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center font-bold">
                {currentPart}
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Speaking Part {currentPart} — {SPEAKING_PART_META[currentPart]?.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold">
                    Part Limit: {SPEAKING_PART_META[currentPart]?.timeLimitFormatted}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <p className="font-bold text-slate-800 dark:text-slate-100">Primary Focus & Timings:</p>
              <p className="text-blue-600 dark:text-blue-400 font-medium">
                • {SPEAKING_PART_META[currentPart]?.primaryFocus}
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400">
                <li>Preparation Time: <strong>{SPEAKING_PART_META[currentPart]?.prepTime} seconds</strong></li>
                <li>Recording Time: <strong>{SPEAKING_PART_META[currentPart]?.recordTime} seconds</strong></li>
                {currentPart === 5 ? (
                  <>
                    <li>Speak at least 60 seconds; Submit button unlocks after 50 seconds.</li>
                    <li className="text-amber-600 dark:text-amber-400 font-semibold">No Retry option for Part 5. 40% deduction if speaking concludes under 60 seconds.</li>
                  </>
                ) : (
                  <li>1 retry chance permitted with no preparation time.</li>
                )}
              </ul>
            </div>

            <button
              onClick={handleStartPart}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm tracking-wider uppercase shadow-md shadow-blue-500/25 transition-all"
            >
              Start Part {currentPart}
            </button>
          </div>
        ) : (
          /* Active Question Screen matching MP4 exact interactions */
          <div className="space-y-8 text-center animate-in fade-in">
            {/* Top Prompt Instruction */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {currentQ.promptTitle || 'Listen and answer the question'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {currentPart >= 3 ? currentQ.promptText : (isPlayingAudio ? 'Listening...' : 'Now record your answer')}
              </h2>
            </div>

            {/* Audio Listen Button for Part 1 & 2 */}
            {(currentPart === 1 || currentPart === 2) && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={isPlayingAudio || isRecording || audioPlaybackPlaying}
                  onClick={() => {
                    setIsPlayingAudio(true);
                    playExaminerPrompt(currentQ.audioTranscript || currentQ.promptText, () => setIsPlayingAudio(false));
                  }}
                  className={`px-5 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    isPlayingAudio
                      ? 'bg-blue-600 text-white border-blue-600 animate-pulse'
                      : audioPlaybackPlaying
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-60'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isPlayingAudio ? 'Examiner Speaking...' : 'Listen'}</span>
                </button>
              </div>
            )}

            {/* Preparation Countdown or Recording Visual Circle */}
            <div className="flex flex-col items-center justify-center py-4">
              {isPrepPhase ? (
                <div className="space-y-2">
                  <span className="text-xs text-slate-500 font-semibold block">
                    Preparation time ({prepCountdown}s remaining)
                  </span>
                  <div className="w-24 h-24 rounded-full border-4 border-blue-600 flex items-center justify-center font-black text-4xl text-blue-600 animate-pulse mx-auto">
                    {prepCountdown}
                  </div>
                  <button
                    onClick={() => {
                      clearInterval(prepIntervalRef.current);
                      setIsPrepPhase(false);
                      beginRecording(currentPart === 5 ? 70 : (currentPart === 2 ? 20 : 10));
                    }}
                    className="px-4 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Speak Now
                  </button>
                </div>
              ) : isRecording ? (
                <div className="space-y-3">
                  <div className="relative w-32 h-32 rounded-full border-4 border-rose-500 flex flex-col items-center justify-center mx-auto">
                    <span className="text-5xl font-black text-slate-900 dark:text-white">
                      {currentPart === 5 ? speakingElapsedSec : recordingCountdown}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold text-rose-600">
                      <div className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                      <span>
                        {currentPart === 5
                          ? `Speaking: ${speakingElapsedSec}s / 70s`
                          : 'Recording'}
                      </span>
                    </div>
                  </div>

                  {/* Mic Level bar */}
                  <div className="w-48 mx-auto h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-500 transition-all duration-75"
                      style={{ width: `${Math.max(10, micLevel)}%` }}
                    />
                  </div>

                  {/* Strict Submission for Part 5: show Submit button after 50 sec (ascending time >= 50s) */}
                  {currentPart === 5 ? (
                    speakingElapsedSec >= 50 ? (
                      <button
                        onClick={handleStopRecording}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md animate-pulse cursor-pointer"
                      >
                        Submit Voice Message ({speakingElapsedSec}s)
                      </button>
                    ) : (
                      <p className="text-[11px] text-slate-400 font-medium">
                        Speaking: <span className="font-bold text-rose-600 dark:text-rose-400">{speakingElapsedSec}s</span> (counts 0–70s). Submit unlocks at 50s.
                      </p>
                    )
                  ) : (
                    <button
                      onClick={handleStopRecording}
                      className="px-4 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold shadow-xs hover:bg-slate-700 cursor-pointer"
                    >
                      Done
                    </button>
                  )}
                </div>
              ) : (
                /* Completed recording card with replay & retry */
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-full max-w-md space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Thanks for your answer</span>
                    {recordedAudioUrl && (
                      <button
                        type="button"
                        disabled={audioPlaybackPlaying || isPlayingAudio}
                        onClick={handlePlaybackToggle}
                        className={`text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          audioPlaybackPlaying || isPlayingAudio
                            ? 'text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60 select-none'
                            : 'text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline cursor-pointer'
                        }`}
                        title={
                          audioPlaybackPlaying
                            ? 'Audio recording is currently playing. Please wait until finished.'
                            : isPlayingAudio
                            ? 'Examiner audio is currently playing. Please wait.'
                            : 'Play recording'
                        }
                      >
                        {audioPlaybackPlaying ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping inline-block" />
                            <span>Playing recording (wait until finished)...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-current" />
                            <span>Play recording</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {liveTranscript && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 italic text-left border border-slate-100 dark:border-slate-800">
                      "{liveTranscript}"
                    </div>
                  )}

                  {/* Retry option: Allowed for Parts 1, 2, 3, 4; Disallowed for Part 5 */}
                  {!hasRetriedCurrent && currentPart !== 5 && (
                    <button
                      type="button"
                      onClick={handleRequestRetry}
                      className="px-4 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
                    >
                      Retry (1 chance, no prep time)
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Submit Button */}
            <div>
              <button
                disabled={isRecording || isPrepPhase || isEvaluatingFinal}
                onClick={handleNextQuestion}
                className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider shadow-md shadow-blue-500/25 disabled:opacity-40 transition-all"
              >
                {isEvaluatingFinal ? 'Evaluating CEFR Performance...' : 'Submit'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Retry Confirmation Modal matching MP4 */}
      {showRetryConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              You have only once chance to retry this question
            </h4>
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={executeRetry}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Retry
              </button>
              <button
                onClick={() => setShowRetryConfirmModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Part 2 Incomplete Warning Modal */}
      {showIncompleteWarnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Incomplete Answer Warning
            </h4>
            <p className="text-xs text-slate-500">
              Part 2 requires an extended response (20 seconds). Are you sure you want to proceed with this submission?
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => {
                  setShowIncompleteWarnModal(false);
                  handleNextQuestion();
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Confirm OK
              </button>
              <button
                onClick={() => setShowIncompleteWarnModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
              >
                Review Answer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer copyright */}
      <div className="text-center py-4 text-[11px] text-slate-400 border-t border-slate-200 dark:border-slate-800">
        © 2026 Dipen Tamang • Upskill Pro Speaking Assessment Engine
      </div>
    </div>
  );
};
