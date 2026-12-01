import React from 'react';
import { ShieldCheck, ArrowLeft, Lock, Mic, Database, Mail } from 'lucide-react';

interface PrivacyProps {
  onBack: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Privacy & Data Protection
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
            Privacy Policy for Upskill Pro ★
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Effective Date: October 24, 2026 | Last Updated: October 24, 2026
          </p>
        </div>

        <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-6 leading-relaxed">
          <p>
            At <strong>Upskill Pro</strong>, accessible via our mobile application and website <strong>www.dipentamang.com.np</strong>, protecting the privacy and personal data of our users is top priority. This Privacy Policy outlines the types of information we collect, how it is used, and the measures we take to safeguard your information.
          </p>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">1. Information We Collect</h3>
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">A. Information You Provide Directly</h4>
                <p>• <strong>Account Information:</strong> Name, email address, date of birth, or contact details when you register or reach out for support.</p>
                <p>• <strong>Voice & Audio Data:</strong> Audio recordings and speech data processed during Read Aloud, speaking tests, or voice-recognition practice modules.</p>
                <p>• <strong>User Feedback & Inquiries:</strong> Information provided when contacting customer support.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">B. Automatically Collected Information</h4>
                <p>• <strong>Usage Data:</strong> Test progress, practice scores, completed modules, time spent on tasks, and interactive activity logs.</p>
                <p>• <strong>Device Information:</strong> Device model, operating system version, browser type, and basic error reports.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">2. How We Use Your Information</h3>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>To Provide Core Features:</strong> Delivering language modules, interactive practice tools, voice recognition analysis, and score tracking.</li>
              <li><strong>To Improve App Functionality:</strong> Analyzing performance metrics and user feedback to enhance user experience.</li>
              <li><strong>To Personalize Learning:</strong> Storing your progress and local test logs to help you track your practice history.</li>
              <li><strong>Communication:</strong> Responding to support inquiries or sending necessary application updates.</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 space-y-2">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-200 flex items-center gap-2">
              <Mic className="w-4 h-4 text-blue-600" />
              <span>3. Audio & Voice Data Handling</span>
            </h3>
            <p className="text-xs text-blue-950 dark:text-blue-200">
              • <strong>Microphone Permissions:</strong> Upskill Pro requests microphone permissions solely to facilitate interactive speaking exercises, Read Aloud practice, and automated scoring features.
            </p>
            <p className="text-xs text-blue-950 dark:text-blue-200">
              • <strong>Processing:</strong> Voice data is processed specifically for generating immediate speech-to-text or pronunciation feedback. Audio input is never sold, shared with third parties for marketing, or used for advertising profiling.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">4. Data Sharing and Disclosure</h3>
            <p>
              We respect your privacy and do not sell, trade, or rent your personal data to third parties. Information may only be disclosed to trusted service providers bound by strict confidentiality for platform hosting, error reporting, or legal requirements if required by applicable laws.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">5. Data Retention & User Rights</h3>
            <p>
              Account and activity data are retained for as long as your account is active or as needed to fulfill app functionality. Users can request the deletion of their personal data or account information at any time by contacting upskillprostar@gmail.com.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">Contact for Privacy Requests</h4>
            <p>Website: www.dipentamang.com.np</p>
            <p>Email: upskillprostar@gmail.com</p>
            <p>Phone: +977 9846764676</p>
          </div>
        </div>
      </div>
    </div>
  );
};
