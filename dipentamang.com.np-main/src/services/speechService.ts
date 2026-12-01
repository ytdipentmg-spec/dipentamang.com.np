import { getVoiceAccent } from './storage.ts';

// Check browser support
export const isSpeechRecognitionSupported = (): boolean => {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
};

export const isSpeechSynthesisSupported = (): boolean => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

// Play question prompt with British or American accent examiner
export function playExaminerPrompt(text: string, onEnd?: () => void): void {
  if (!isSpeechSynthesisSupported()) {
    console.warn('Speech synthesis not supported in this browser.');
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const accent = getVoiceAccent();

  // Try to find British or American voice
  const voices = window.speechSynthesis.getVoices();
  const targetLang = accent === 'british' ? 'en-GB' : 'en-US';

  const matchedVoice = voices.find(v => v.lang === targetLang) ||
                       voices.find(v => v.lang.startsWith('en')) ||
                       voices[0];

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  utterance.lang = targetLang;
  utterance.rate = 0.95; // Steady, calm examiner pace
  utterance.pitch = 1.0;

  utterance.onend = () => {
    onEnd?.();
  };
  utterance.onerror = (e) => {
    console.warn('Speech playback issue:', e);
    onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
}

// Stop any active speech synthesis immediately
export function stopExaminerPrompt(): void {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.warn('Speech cancellation error:', e);
    }
  }
}

// Live Speech-to-Text Recognition wrapper
export class LiveSpeechRecognizer {
  private recognition: any = null;
  private isListening = false;
  private onTranscriptCallback: (transcript: string) => void;
  private finalTranscript = '';

  constructor(onTranscript: (transcript: string) => void) {
    this.onTranscriptCallback = onTranscript;
    if (isSpeechRecognitionSupported()) {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRec();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            this.finalTranscript += event.results[i][0].transcript + ' ';
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        const combined = (this.finalTranscript + interim).trim();
        this.onTranscriptCallback(combined);
      };

      this.recognition.onerror = (event: any) => {
        console.warn('Speech recognition status:', event.error);
      };

      this.recognition.onend = () => {
        if (this.isListening) {
          try {
            this.recognition.start();
          } catch (e) {
            // ignore restart collision
          }
        }
      };
    }
  }

  public start(): void {
    this.finalTranscript = '';
    this.isListening = true;
    if (this.recognition) {
      try {
        this.recognition.start();
      } catch (e) {
        console.warn('Recognition start exception:', e);
      }
    }
  }

  public stop(): string {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }
    return this.finalTranscript.trim();
  }
}

// Audio Recording & Mic Level Meter Helper
export class MicAudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private audioStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;

  public async startRecording(onLevelChange?: (level: number) => void): Promise<boolean> {
    try {
      this.audioChunks = [];
      this.audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Audio analysis for real-time visual meter
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioContext = new AudioCtx();
        const source = this.audioContext.createMediaStreamSource(this.audioStream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);

        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        const checkLevel = () => {
          if (!this.analyser) return;
          this.analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          const normalized = Math.min(100, Math.round((avg / 128) * 100));
          onLevelChange?.(normalized);
          this.animFrameId = requestAnimationFrame(checkLevel);
        };
        checkLevel();
      } catch (ctxErr) {
        console.warn('AudioContext meter setup failed, recording will continue without meter:', ctxErr);
      }

      this.mediaRecorder = new MediaRecorder(this.audioStream);
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };
      this.mediaRecorder.start();
      return true;
    } catch (err) {
      console.error('Microphone access denied or error:', err);
      return false;
    }
  }

  public stopRecording(): Promise<string> {
    return new Promise((resolve) => {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }
      if (this.audioContext && this.audioContext.state !== 'closed') {
        this.audioContext.close().catch(() => {});
      }

      if (!this.mediaRecorder) {
        this.cleanupStream();
        resolve('');
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        this.cleanupStream();
        resolve(audioUrl);
      };

      try {
        this.mediaRecorder.stop();
      } catch (e) {
        this.cleanupStream();
        resolve('');
      }
    });
  }

  private cleanupStream(): void {
    if (this.audioStream) {
      this.audioStream.getTracks().forEach(track => track.stop());
      this.audioStream = null;
    }
  }
}
