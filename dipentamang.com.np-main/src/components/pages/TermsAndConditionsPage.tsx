import React from 'react';
import { ShieldCheck, ArrowLeft, FileText, AlertTriangle } from 'lucide-react';

interface TermsProps {
  onBack: () => void;
}

export const TermsAndConditionsPage: React.FC<TermsProps> = ({ onBack }) => {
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
            Legal Agreement
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
            Upskill Pro Terms and Conditions
          </h1>
          <p className="text-xs text-slate-400 mt-1">Effective & Binding Document</p>
        </div>

        {/* Source Note */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Age & Eligibility Clause (Section 4):</span>
          </p>
          <p>
            Upskill Pro is strictly for Candidates aged 18 years and over and to be used only for its sole purpose of assessing a Candidate's capability in the English language.
          </p>
        </div>

        <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-6 leading-relaxed">
          <p>
            These Upskill Pro Terms and Conditions (the "Terms") govern the license and use of Upskill Pro. These Terms, together with any order constitute the valid, complete and binding contract between the user of Upskill Pro and Upskill Pro itself.
          </p>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">1. Definitions and Interpretation</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li><strong>1.1 Business Day:</strong> Every day, but which is not a long public holiday (like Dashain, Tihar or occasional long holiday) in Nepal.</li>
              <li><strong>1.2 Single Plan:</strong> Plan that Candidate has paid to use on Speaking Only and which has been verified by admin for certain limited time.</li>
              <li><strong>1.3 Full Plan:</strong> Plan that Candidate has paid to use on full skills (Speaking, Reading, Writing and Listening) verified by admin for certain limited time.</li>
              <li><strong>1.4 Exam Focus:</strong> Plan that Candidate can purchase to use on full skills with online class only when exam is near and verified by admin.</li>
              <li><strong>1.5 Candidate(s) / You / Your:</strong> Individual candidate or authorized individual accessing through an affiliated Institution.</li>
              <li><strong>1.6 Developer:</strong> Dipen Tamang (DT), who developed this site and maintains right to monitor any malpractice during tests.</li>
              <li><strong>1.7 Quest:</strong> An event or curated pool of providing questions related to exam preparation.</li>
              <li><strong>1.8 Intellectual Property:</strong> All intellectual property rights of DT or Dipen Tamang including software, question banks, and audio materials.</li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">2. Introduction & Ownership</h3>
            <p>
              2.1 Upskill Pro is provided and owned by Dipen Tamang, who has achieved B1 on all skills (Reading, Listening, Speaking and Writing) in Cambridge Upskill English Proficiency examination standards.
            </p>
            <p>
              2.2 By using the Upskill Pro App or website www.dipentamang.com.np, you confirm that you agree to, and are bound by, these Terms.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">3. Test Regulations for Candidates</h3>
            <p>
              3.1 Candidates must register directly or through an affiliated institution.
            </p>
            <p>
              3.2 We reserve the right to withhold accounts or investigate attempts where malpractice or automated bots are detected.
            </p>
            <p>
              3.3 Contact enquiries: <strong>upskillprostar@gmail.com</strong> or <strong>+977 9846764676</strong>.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">4. Age Eligibility & Test Plans</h3>
            <p>
              4.1 Upskill Pro is strictly for Candidates aged 18 years and over.
            </p>
            <p>
              4.2 Paid plans receive randomized questions from the approved Question Bank / Quest pool (except Speaking Part 1 which is not randomized). Free practice tests receive canonical demonstration questions matching the official demonstration videos.
            </p>
            <p>
              4.3 Test Reports indicate language capabilities in relation to CEFR. Results are intended for developmental practice and self-study purposes.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">5. Jurisdiction</h3>
            <p>
              8.3 These Terms shall be governed by and construed in accordance with the laws of Nepal. Any dispute arising out of the supply and purchase of Upskill Pro shall be subject to the exclusive jurisdiction of the Nepalese Courts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
