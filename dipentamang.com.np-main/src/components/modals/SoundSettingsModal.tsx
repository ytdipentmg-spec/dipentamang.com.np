import React, { useState, useEffect } from 'react';
import { X, Volume2, Mic, Play, Square, Check, AlertCircle, Headphones } from 'lucide-react';
import { getVoiceAccent, setVoiceAccent } from '../../services/storage.ts';
import { playExaminerPrompt, MicAudioRecorder, isSpeechSynthesisSupported, isSpeechRecognitionSupported } from '../../services/speechService.ts';

interface SoundSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SoundSettingsModal: React.FC<SoundSettingsModalProps> = ({ isOpen, onClose }) => {
  const [accent, setAccentState] = useState<'british' | 'american'>(getVoiceAccent());
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [isRecordingTest, setIsRecordingTest] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [testAudioUrl, setTestAudioUrl] = useState<string | null>(null);
  const [recorder, setRecorder] = useState<MicAudioRecorder | null>(null);
  const [micPermissionState, setMicPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');

  useEffect(() => {
    if (isOpen) {
      setAccentState(getVoiceAccent());
      // Check microphone permission query if available
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'microphone' as PermissionName })
          .then((result) => {
            setMicPermissionState(result.state as any);
          })
          .catch(() => {});
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAccentChange = (newAccent: 'british' | 'american') => {
    setAccentState(newAccent);
    setVoiceAccent(newAccent);
  };

  const handleTestAudioPlayback = () => {
    if (isPlayingTest) {
      window.speechSynthesis?.cancel();
      setIsPlayingTest(false);
      return;
    }
    setIsPlayingTest(true);
    const testPhrase = accent === 'british'
      ? "Welcome to Upskill Pro. This is your British English examiner audio check."
      : "Welcome to Upskill Pro. This is your American English examiner audio check.";

    playExaminerPrompt(testPhrase, () => {
      setIsPlayingTest(false);
    });
  };

  const handleStartMicTest = async () => {
    const rec = new MicAudioRecorder();
    setRecorder(rec);
    const success = await rec.startRecording((level) => {
      setMicLevel(level);
    });

    if (success) {
      setIsRecordingTest(true);
      setMicPermissionState('granted');
    } else {
      setMicPermissionState('denied');
    }
  };

  const handleStopMicTest = async () => {
    if (recorder) {
      const url = await recorder.stopRecording();
      setIsRecordingTest(false);
      setMicLevel(0);
      if (url) {
        setTestAudioUrl(url);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Sound & Microphone Settings
            </h2>
          </div>
          <button
            onClick={() => {
              if (isRecordingTest) handleStopMicTest();
              if (isPlayingTest) window.speechSynthesis?.cancel();
              onClose();
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-7 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Examiner Voice Accent Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Examiner Voice Accent
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleAccentChange('british')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  accent === 'british'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-900/30 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  accent === 'british' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-400'
                }`}>
                  {accent === 'british' && <Check className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <p className="font-bold text-sm">British English</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">RP / Standard UK Examiner Voice</p>
                </div>
              </button>

              <button
                onClick={() => handleAccentChange('american')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  accent === 'american'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-900/30 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  accent === 'american' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-400'
                }`}>
                  {accent === 'american' && <Check className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <p className="font-bold text-sm">American English</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">General American Examiner Voice</p>
                </div>
              </button>
            </div>

            {/* Playback Test Button */}
            <div className="mt-3 flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Test audio output through your headphones:
              </span>
              <button
                onClick={handleTestAudioPlayback}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                {isPlayingTest ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlayingTest ? 'Stop' : 'Play Sample Audio'}</span>
              </button>
            </div>
          </div>

          {/* Microphone Test & Input Level Meter */}
          <div className="pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Microphone Input & Level Check
            </label>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-3 h-3 rounded-full ${
                    isRecordingTest ? 'bg-rose-500 animate-pulse' : micPermissionState === 'granted' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`} />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isRecordingTest ? 'Testing Microphone (Speak now)...' : 'Microphone Ready'}
                  </span>
                </div>

                {!isRecordingTest ? (
                  <button
                    onClick={handleStartMicTest}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Mic className="w-3.5 h-3.5 text-rose-400" />
                    <span>Test Microphone</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStopMicTest}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Test</span>
                  </button>
                )}
              </div>

              {/* Live Input-Level Indicator Bar */}
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                  <span>Input Volume Level</span>
                  <span>{micLevel}%</span>
                </div>
                <div className="h-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-75 ${
                      micLevel > 75 ? 'bg-rose-500' : micLevel > 40 ? 'bg-emerald-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.max(4, micLevel)}%` }}
                  />
                </div>
              </div>

              {/* Playback recorded sample */}
              {testAudioUrl && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Listen to your recorded sample:
                  </span>
                  <audio controls src={testAudioUrl} className="h-8 max-w-[200px]" />
                </div>
              )}
            </div>
          </div>

          {/* Device and Browser Troubleshooting */}
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <Headphones className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Recommended Headset & Troubleshooting Guide</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-amber-900/90 dark:text-amber-300">
              <li>Use a wired headset with a microphone close to your mouth.</li>
              <li>Avoid Bluetooth headphones that introduce latency or background clipping.</li>
              <li>If the microphone does not respond, verify permissions in your browser address bar.</li>
              <li>Speech-to-text operates via the standard browser Web Speech API.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={() => {
              if (isRecordingTest) handleStopMicTest();
              if (isPlayingTest) window.speechSynthesis?.cancel();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition-all"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
