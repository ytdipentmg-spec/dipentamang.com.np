import React from 'react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Trophy,
  HelpCircle
} from 'lucide-react';
import { User } from '../../types/index.ts';
import { GamifiedLeaderboard } from '../common/GamifiedLeaderboard.tsx';

interface HomePageProps {
  user: User | null;
  onNavigate: (tab: string) => void;
  onOpenAboutDev: () => void;
  onOpenSampleReport: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onStartAssessment?: (planKey: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  onNavigate,
  onOpenAboutDev,
  onOpenSampleReport,
  onOpenAuth,
  onStartAssessment
}) => {
  return (
    <div className="space-y-16 pb-16">
      {/* Top Value Banner matching Page 3 of Upskill Pro Template */}
      <section className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden border border-blue-800">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Column: Activate Preparation */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-sky-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>PAYMENT & ACCESS</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Activate your <br />
              <span className="text-sky-400">Upskill Pro</span> <span className="text-amber-400">★</span> Preparation
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Choose a plan, submit payment details and unlock access to timed assessments, AI evaluation, and official CEFR B1 recognition certificates.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('plans')}
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm shadow-xl shadow-black/20 transition-all flex items-center gap-2 group"
              >
                <span>Activate Now</span>
                <ArrowRight className="w-4 h-4 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('practice')}
                className="px-5 py-3 rounded-2xl bg-blue-800/60 hover:bg-blue-800 border border-blue-600 text-white font-bold text-sm transition-colors"
              >
                Try Free Practice Test
              </button>
            </div>
          </div>

          {/* Right Column: Feature highlights & Sample Report preview */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2.5 text-xs text-slate-200">
              <div className="flex items-center justify-between pb-2 border-b border-white/10 font-bold text-sky-300 text-sm">
                <span>Platform Highlights</span>
                <span className="text-amber-400">CEFR A1–B1</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Random Question Sets</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Live Scoreboard</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Track your progress</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>AI Instant Feedback</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Instant Analysis</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Growing Community</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Connect with peers</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>B1 Focused Tailored</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Live Scoreboard / Gamified Leaderboard + Dipen Tamang Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Gamified Leaderboard Component */}
        <div className="lg:col-span-7">
          <GamifiedLeaderboard
            currentUser={user}
            onNavigate={onNavigate}
            onOpenAuth={onOpenAuth}
            onStartAssessment={onStartAssessment}
          />
        </div>

        {/* Right: Dipen Tamang Section */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-white p-0.5 border border-slate-200 dark:border-slate-700 shadow-md overflow-hidden">
                  <img
                    src="/assets/aistudio/20250921_110359_000ba124.jpg"
                    alt="Dipen Tamang"
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-950 font-black text-[8px] px-1.5 py-0.2 rounded shadow-xs">
                  B1
                </div>
              </div>
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Dipen Tamang
                </h3>
                <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                  Founder & B1 CEFR Certified Developer
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              With a strong command of Cambridge standards and exam techniques, I guide candidates through targeted preparation strategies. Whether you are mastering core language skills or navigating practice tests under timed conditions, my goal is to bridge the gap between preparation and top-tier exam performance.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={onOpenAboutDev}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 group"
            >
              <span>Learn more</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>
        </div>
      </section>


      {/* Row 4: CEFR A1 - B1 Focus & Real Exam Simulation (Page 9 of Template) */}
      <section className="bg-slate-100 dark:bg-slate-900/60 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="max-w-3xl space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider">
            CEFR A1 - B1 Focus
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Real Exam Simulation
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Upskill Pro ★ is an interactive, mobile-friendly test preparation platform designed to help candidates prepare for English exams across all four language skills—listening, speaking, reading, and writing—at CEFR levels A1 to B1. Built to simulate real exam conditions with instant AI-powered feedback, it is the ideal companion for students and test-takers aiming to achieve top scores in their official assessment.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Why choose Upskill Pro ★
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Real Exam Simulation:</strong> Practice test formats, time limits, and question types modeled after official CEFR A1-B1 standards.</span>
            </div>
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Immediate Performance Insights:</strong> Detailed CEFR breakdown and rubric scores across listening, speaking, reading, and writing.</span>
            </div>
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Multi-Device Accessibility:</strong> Study seamlessly on mobile, tablet, or desktop web browsers anytime, anywhere.</span>
            </div>
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>CEFR Alignment & Target Practice:</strong> Tailored modules and Quest question banks focused on bridging skill gaps.</span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center gap-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onOpenSampleReport}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-all"
          >
            View sample report
          </button>
          <button
            onClick={() => onNavigate('practice')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition-all"
          >
            Start Practice Test
          </button>
        </div>
      </section>

      {/* Row 5: FAQ & Contact */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <span>Frequently Asked Questions</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                How is payment verified?
              </h4>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1.5">
                Accepted Payment Methods: eSewa, Khalti, Fonepay and Mobile Banking
              </p>
              <p className="text-slate-500 leading-relaxed text-xs">
                Scan the official NIMB QR code on the payment modal, transfer using any accepted method (eSewa, Khalti, Fonepay, or Mobile Banking), and submit your reference ID. Admin Dipen Tamang verifies the payment and activates your access.
              </p>
            </div>
          </div>
        </div>

        {/* Contact info box */}
        <div className="p-6 rounded-3xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Have Questions or Need Help?
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Reach out directly to developer Dipen Tamang for payment inquiries or support with your English assessment.
          </p>

          <div className="space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <p>Email: <a href="mailto:upskillprostar@gmail.com" className="text-blue-600 underline">upskillprostar@gmail.com</a></p>
            <p>Phone / WhatsApp: <a href="tel:+9779846764676" className="text-blue-600 underline">+977 9846764676</a></p>
            <p>Website: <a href="https://www.dipentamang.com.np" target="_blank" rel="noreferrer" className="text-blue-600 underline">www.dipentamang.com.np</a></p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate('contact')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
            >
              Contact Support
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
