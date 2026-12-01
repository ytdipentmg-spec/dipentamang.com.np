import React from 'react';
import { Mail, Phone, Globe } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: string) => void;
  onOpenAboutDev?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
          {/* Brand info */}
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                UP
              </div>
              <span className="font-extrabold text-xl text-white tracking-wide">
                UPSKILL <span className="text-amber-400">PRO</span> ★
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              An interactive, mobile-friendly English language practice and plan-based assessment platform designed for adult learners preparing for CEFR A1–B1 everyday and workplace English proficiency.
            </p>
          </div>

          {/* Contact details */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 text-xs text-slate-400 md:items-end">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-400 shrink-0" />
              <span>www.dipentamang.com.np</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-400 shrink-0" />
              <span>upskillprostar@gmail.com</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <span>+977 9846764676</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Dipen Tamang • All rights reserved</p>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => onNavigate('terms')} className="hover:text-slate-300 transition-colors">
              Terms & Conditions
            </button>
            <span>•</span>
            <button onClick={() => onNavigate('privacy')} className="hover:text-slate-300 transition-colors">
              Data Protection & Privacy Policy
            </button>
            <span>•</span>
            <button onClick={() => onNavigate('contact')} className="hover:text-slate-300 transition-colors">
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

