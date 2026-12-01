import React from 'react';
import {
  BookOpen,
  Headphones,
  Mic,
  PenTool,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Shield,
  Clock,
  ArrowRight
} from 'lucide-react';

interface HowItWorksPageProps {
  onNavigate: (tab: string) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-16 pb-16 max-w-5xl mx-auto">
      {/* Hero Title */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Official Readiness Guide</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          The Readiness Workshop Guide
        </h1>
        <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
          Master test formats, timing strategies, and examiner scoring criteria for CEFR A1, A2, and B1 levels based on the official CIIN Readiness Workshop materials.
        </p>
      </div>

      {/* The 3 Golden Test Rules */}
      <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white shadow-xl space-y-6">
        <div className="flex items-center gap-2.5 text-sky-300 text-xs font-bold uppercase tracking-wider">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Core Strategy for All Skills</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black">The Three Golden Test Rules</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 space-y-2">
            <span className="w-8 h-8 rounded-full bg-blue-500 text-white font-black flex items-center justify-center text-sm">
              1
            </span>
            <h3 className="font-extrabold text-base">Answer the easy questions first</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Don't get stuck on a difficult question. Move forward and secure marks on familiar topics.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 space-y-2">
            <span className="w-8 h-8 rounded-full bg-indigo-500 text-white font-black flex items-center justify-center text-sm">
              2
            </span>
            <h3 className="font-extrabold text-base">Go back to the ones you skipped</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Use any remaining time at the end to revisit anything you were not sure about.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 space-y-2">
            <span className="w-8 h-8 rounded-full bg-emerald-500 text-white font-black flex items-center justify-center text-sm">
              3
            </span>
            <h3 className="font-extrabold text-base">Always check your answers</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              A quick re-read catches spelling mistakes, missed gap-fills, and punctuation slips.
            </p>
          </div>
        </div>
      </section>

      {/* Official Weight Distribution Matrix */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Official Assessment Blueprint
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              The Overall Test Structure for Upskill Pro ★
            </h2>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span>4 Skills</span>
            <span>•</span>
            <span>Full Time: ~1h 42m</span>
          </div>
        </div>

        {/* 4 Skill Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reading Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  📖
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Reading Comprehension</h3>
                  <p className="text-[11px] text-slate-500">5 Parts • 05:00 each</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500">25:00 Total</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 divide-y divide-slate-200 dark:divide-slate-700">
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 1:</strong> Short Texts (Notices, signs & emails)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 2:</strong> Grammar (Tenses, passive voice, reported speech)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 3:</strong> Grammar & Vocab (Prepositions, comparisons, infinitives)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 4:</strong> Vocabulary (Workplace collocations & context)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 5:</strong> Longer Text Comprehension (Main ideas & explicit facts)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
            </div>
          </div>

          {/* Listening Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  🎧
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Listening Comprehension</h3>
                  <p className="text-[11px] text-slate-500">5 Parts • 05:00 each</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500">25:00 Total</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 divide-y divide-slate-200 dark:divide-slate-700">
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 1:</strong> Chat with a colleague (Informal office dialogs)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 2:</strong> Order the information (Sequence markers: first, then, next)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 3:</strong> Fill in the gap (Exact words, codes, times, dates)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 4:</strong> Multiple Choice (Office announcements & messages)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <span><strong>Part 5:</strong> Extended Listening (Longer workplace audio discussions)</span>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
            </div>
          </div>

          {/* Speaking Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                  🎤
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Speaking Assessment</h3>
                  <p className="text-[11px] text-slate-500">5 Parts • Authoritative Timer</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500">21:50 Total</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 divide-y divide-slate-200 dark:divide-slate-700">
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 1:</strong> Listen & Answer (Prep: 5s, Record: 10s, Retry 1x)
                  <p className="text-[10px] text-slate-500">Vocabulary relevance & reaction time</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 2:</strong> Listen & Answer Extended (Prep: 5s, Record: 20s, Retry 1x)
                  <p className="text-[10px] text-slate-500">Fluency & discourse linkers; &lt;3 words warning</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 3:</strong> Read Aloud (Prep: 5s, Record: 10s, Retry 1x)
                  <p className="text-[10px] text-slate-500">Word-level pronunciation & acoustic clarity</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 4:</strong> Read Aloud Extended (Prep: 5s, Record: 10s, Retry 1x)
                  <p className="text-[10px] text-slate-500">Sentence intonation, stress & natural chunking</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">05:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 5:</strong> Leave a Voicemail (Prep: 40s, Record: 70s, No retry)
                  <p className="text-[10px] text-amber-600 dark:text-amber-400">Must speak ≥60s; Deduction if &lt;60s; Submit shows at 50s</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">01:50</span>
              </div>
            </div>
          </div>

          {/* Writing Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  ✍️
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Writing Assessment</h3>
                  <p className="text-[11px] text-slate-500">2 Tasks • 15:00 each</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500">30:00 Total</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 divide-y divide-slate-200 dark:divide-slate-700">
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 1:</strong> Personal Email
                  <p className="text-[10px] text-slate-500">Informal tone, task completion; min 50 words</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">15:00</span>
              </div>
              <div className="pt-1.5 flex justify-between items-start gap-2">
                <div>
                  <strong>Part 2:</strong> Formal reply / Job application
                  <p className="text-[10px] text-slate-500">Formal register, task completion; min 50 words</p>
                </div>
                <span className="font-mono text-slate-500 text-[11px] shrink-0">15:00</span>
              </div>
              <div className="pt-2 text-[11px] text-slate-500 italic bg-amber-50/60 dark:bg-amber-950/20 p-2 rounded-lg border border-amber-200/50 dark:border-amber-800/40">
                🔒 Security Note: In every part of Writing, selecting word blocks is blocked; text must be edited character-by-character with Backspace.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Skills Section Breakdown */}
      <section className="space-y-8">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
          Detailed Section Blueprints & Strategies
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Speaking Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">Speaking Section</h3>
                <span className="text-xs text-sky-600 font-semibold">5 Parts • 21m 50s Strict</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Graded on clarity, task completion, and discourse linkers. Focus on the basics: speak slowly, answer in full sentences, and repeat keywords from the prompt.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <p className="font-bold text-slate-800 dark:text-slate-200">The "Big Three" Tenses:</p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                <li>• <strong>Present Simple:</strong> Routines & facts (<em>"I work in Tripureshwor every day."</em>)</li>
                <li>• <strong>Past Simple:</strong> Finished experiences (<em>"Yesterday I visited my friend."</em>)</li>
                <li>• <strong>Future / Present Perfect:</strong> Plans & duration (<em>"I have lived here for five years."</em>)</li>
              </ul>
            </div>
          </div>

          {/* Writing Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                <PenTool className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">Writing Section</h3>
                <span className="text-xs text-indigo-600 font-semibold">2 Tasks • 30 Mins</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Must write at least <strong>50 words</strong> per task. Address every single prompt requirement with structured, readable sentences.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <p className="font-bold text-slate-800 dark:text-slate-200">Reliable Email Structure:</p>
              <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400">
                <li>Greeting: <em>"Dear Hiring Manager,"</em> or <em>"Hello Devi,"</em></li>
                <li>Reason for writing: One clear opening sentence</li>
                <li>Required bullet points: 1 to 2 sentences each</li>
                <li>Closing line: <em>"I look forward to hearing from you."</em></li>
                <li>Sign-off: <em>"Sincerely,"</em> followed by your name</li>
              </ol>
            </div>
          </div>

          {/* Reading Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">Reading Section</h3>
                <span className="text-xs text-emerald-600 font-semibold">5 Parts • 25 Mins</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Short texts, grammar gap-fill, open sentences, stationery form filling, and longer comprehension. Pace yourself at approximately 5 minutes per part.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <p>• Look for capital letters and numbers (names, places, days, prices).</p>
              <p>• In multiple choice, eliminate wrong answers first before selecting.</p>
              <p>• Form filling requires copying exact words from the stimulus email.</p>
            </div>
          </div>

          {/* Listening Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">Listening Section</h3>
                <span className="text-xs text-amber-600 font-semibold">5 Parts • 25 Mins</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Colleague conversations, chronological ordering, exact flight/code gap fill, and extended announcements.
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <p>• <strong>Read questions first:</strong> Knowing what to listen for is your biggest advantage.</p>
              <p>• <strong>Signal words:</strong> Watch for words that shift meaning: <em>but, however, actually, in fact</em>.</p>
              <p>• <strong>Exact gap-fill:</strong> Spell codes and names accurately without paraphrasing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CEFR Level Matrix */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          What does CEFR A1–B1 mean in practice?
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            <span className="font-extrabold text-sm text-slate-900 dark:text-white">A1 — Beginner</span>
            <span className="sm:col-span-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              You can introduce yourself, ask and answer simple questions about familiar topics, and understand very basic everyday phrases.
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            <span className="font-extrabold text-sm text-blue-600 dark:text-blue-400">A2 — Elementary</span>
            <span className="sm:col-span-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              You can communicate in simple, routine tasks. You can describe your background, work environment, and matters of immediate need.
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            <span className="font-extrabold text-sm text-emerald-700 dark:text-emerald-300">B1 — Intermediate</span>
            <span className="sm:col-span-3 text-emerald-900 dark:text-emerald-200 leading-relaxed font-medium">
              You can deal with most workplace situations, explain reasons and opinions, produce connected emails, and achieve the Upskill Pro B1 recognition certificate!
            </span>
          </div>
        </div>
      </section>

      {/* CTA Bottom */}
      <div className="text-center pt-4">
        <button
          onClick={() => onNavigate('practice')}
          className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md shadow-blue-500/25 transition-all inline-flex items-center gap-2"
        >
          <span>Take a Practice Test Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
