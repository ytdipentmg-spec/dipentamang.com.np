import React from 'react';
import { X, Sparkles, GraduationCap, Building2, Award } from 'lucide-react';
import { getSystemSettings } from '../../services/storage.ts';

interface AboutDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Exact DT monogram logo with mountain waveform matching the official brand mark
export const DTMonogramLogo: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Clean White Rounded Box */}
    <rect x="2" y="2" width="116" height="116" rx="16" fill="white" stroke="#e2e8f0" strokeWidth="2" />
    
    {/* Stylized 'D' contour */}
    <path
      d="M22 26 H56 C76 26 84 38 84 60 C84 82 76 94 56 94 H22 V26 Z"
      stroke="#142646"
      strokeWidth="7"
      strokeLinejoin="round"
      fill="none"
    />
    
    {/* Pulse / Mountain M waveform inside D */}
    <path
      d="M26 82 L42 54 L56 68 L76 34"
      stroke="#142646"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    
    {/* 'T' bar on top right and vertical stem */}
    <path
      d="M72 26 H102"
      stroke="#142646"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path
      d="M87 26 V94"
      stroke="#142646"
      strokeWidth="7"
      strokeLinecap="round"
    />
  </svg>
);

export const AboutDeveloperModal: React.FC<AboutDeveloperModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  const settings = getSystemSettings();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Modal Top Header matching Image */}
        <div className="px-6 py-4.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-amber-500 text-lg">✧</span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              About The Developer
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Inner Container with matching warm background */}
        <div className="p-4 sm:p-6 bg-[#f4f3ec] dark:bg-slate-850 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Top Navy Blue Card matching Image */}
          <div className="bg-[#12284b] text-white rounded-2xl p-4 sm:p-6 shadow-md flex items-center justify-between gap-4">
            {/* Left: DT Logo Badge */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white rounded-xl shadow-xs shrink-0 flex items-center justify-center p-1">
              <DTMonogramLogo className="w-full h-full" />
            </div>

            {/* Center: Info text */}
            <div className="flex-1 text-left space-y-0.5">
              <p className="text-[10px] sm:text-xs font-bold text-sky-400 uppercase tracking-wider">
                FOUNDER & FULL-STACK ENGINEER
              </p>
              <h3 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
                Dipen Tamang
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                Developer of Upskill Pro ★ |
              </p>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                www.dipentamang.com.np
              </p>
            </div>

            {/* Right: Exact Photo of Dipen Tamang with B1 Certified Badge */}
            <div className="shrink-0 relative">
              <div className="w-20 h-24 sm:w-24 sm:h-28 bg-white p-1 rounded-xl shadow-md overflow-hidden relative flex flex-col justify-between">
                <img
                  src="/assets/aistudio/20250921_110359_000ba124.jpg"
                  alt="Dipen Tamang - Developer of Upskill Pro"
                  className="w-full h-full object-cover rounded-lg"
                  onError={(e) => {
                    // Fallback to secondary asset path if needed
                    (e.target as HTMLImageElement).src = '/assets/aistudio/1793143214471_6ab6ef72.jpg';
                  }}
                />
                <div className="absolute bottom-0 inset-x-0 bg-amber-400 text-slate-950 font-black text-[9px] sm:text-[10px] text-center py-0.5 shadow-xs uppercase tracking-tight">
                  B1 Certified
                </div>
              </div>
            </div>
          </div>

          {/* Section Header: VERIFIED BACKGROUND & CREDENTIALS */}
          <div className="pt-1">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              VERIFIED BACKGROUND & CREDENTIALS
            </h4>
          </div>

          {/* Four Rounded White Cards matching Image */}
          <div className="space-y-2.5">
            {/* Card 1: Star */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
              <span className="text-amber-500 text-base sm:text-lg shrink-0">✧</span>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">
                Brings a driven perspective as the developer of <strong className="font-bold text-slate-900 dark:text-white">Upskill Pro ★</strong>.
              </p>
            </div>

            {/* Card 2: Education */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
              <GraduationCap className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">
                Varied educational background includes Student of <strong className="font-bold text-slate-900 dark:text-white">Ex-Servicemen's Trust Boarding School and Shristi Computer Institute</strong>.
              </p>
            </div>

            {/* Card 3: Experience */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
              <Building2 className="w-5 h-5 text-purple-700 dark:text-purple-400 shrink-0" />
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">
                Diverse professional technical experience includes <strong className="font-bold text-slate-900 dark:text-white">PHE Assistant (CARDSN) and DWSS Technician (Marsyangdi RM)</strong>.
              </p>
            </div>

            {/* Card 4: Certification */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
              <Award className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">
                Upskilling experience with a certified <strong className="font-bold text-slate-900 dark:text-white">B1 CEFR proficiency, achieving B1 in all four skills (Reading, Listening, Speaking & Writing) in official assessment</strong>.
              </p>
            </div>
          </div>

          {/* Contact Bar matching Image */}
          <div className="pt-2 px-1 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-600 dark:text-slate-400 gap-1.5 font-medium">
            <span>Official Contact: <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-slate-800 dark:text-slate-200 hover:underline">{settings.contactEmail}</a></span>
            <span>Phone: <a href={`tel:${settings.contactPhone}`} className="font-semibold text-slate-800 dark:text-slate-200 hover:underline">{settings.contactPhone}</a></span>
          </div>
        </div>

        {/* Modal Bottom Bar with Dark Charcoal Button matching Image */}
        <div className="px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#374151] hover:bg-[#1f2937] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
