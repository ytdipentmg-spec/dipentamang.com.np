import React, { useState } from 'react';
import {
  FileText,
  Award,
  Trash2,
  ChevronRight,
  Clock,
  Calendar,
  AlertCircle,
  AlertTriangle,
  X,
  CheckCircle2
} from 'lucide-react';
import { User, TestAttempt } from '../../types/index.ts';
import { getAllAttempts, deleteAttempt, logAuditEvent } from '../../services/storage.ts';

interface MyReportsPageProps {
  user: User | null;
  onViewReport: (attemptId: string) => void;
  onViewCertificate: (attempt: TestAttempt) => void;
  onOpenAuth: () => void;
}

export const MyReportsPage: React.FC<MyReportsPageProps> = ({
  user,
  onViewReport,
  onViewCertificate,
  onOpenAuth
}) => {
  // Reactive state from storage
  const [attempts, setAttempts] = useState<TestAttempt[]>(() => getAllAttempts());
  const userAttempts = user ? attempts.filter(a => a.candidateId === user.id) : [];

  // Optional Delete confirmation state
  const [reportToDelete, setReportToDelete] = useState<TestAttempt | null>(null);
  const [showClearConfirmModal, setShowClearConfirmModal] = useState<boolean>(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Latest Full Plan result
  const latestFull = userAttempts.find(a => !a.isPractice && (a.isFullCompletedReport || a.planKey === 'full' || a.planKey === 'exam_focus'));
  // Latest Single Plan result (or speaking only report)
  const latestSingle = userAttempts.find(a => !a.isPractice && (a.planKey === 'single' || (a.skill === 'speaking' && !a.isFullCompletedReport)));

  // Trigger optional delete modal for single report
  const handleOpenDeleteReport = (e: React.MouseEvent, attempt: TestAttempt) => {
    e.stopPropagation();
    setReportToDelete(attempt);
  };

  // Perform confirmed deletion
  const handleConfirmDelete = () => {
    if (!reportToDelete) return;
    const targetId = reportToDelete.id;
    const reportTitle = reportToDelete.isPractice
      ? 'Practice Test Report'
      : (reportToDelete.planName || 'Upskill Mock Report');

    deleteAttempt(targetId, user?.name || 'Candidate');
    const updated = getAllAttempts();
    setAttempts(updated);
    setReportToDelete(null);

    setFeedbackToast(`Successfully deleted ${reportTitle}.`);
    setTimeout(() => {
      setFeedbackToast(null);
    }, 3500);
  };

  // Perform confirmed clear all history
  const handleConfirmClearAll = () => {
    userAttempts.forEach(a => deleteAttempt(a.id, user?.name || 'Candidate'));
    const updated = getAllAttempts();
    setAttempts(updated);
    logAuditEvent('CLEAR_HISTORY', user?.name || 'Candidate', 'Cleared candidate test history');
    setShowClearConfirmModal(false);

    setFeedbackToast('All test reports have been cleared from your history.');
    setTimeout(() => {
      setFeedbackToast(null);
    }, 3500);
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Sign In to View Reports</h2>
        <p className="text-xs text-slate-500">Sign in to review your past performance reports and certifications.</p>
        <button
          onClick={onOpenAuth}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto relative">
      {/* Toast Notification */}
      {feedbackToast && (
        <div className="fixed top-20 right-6 z-50 animate-in fade-in slide-in-from-top-4 flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xl border border-slate-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{feedbackToast}</span>
          <button
            onClick={() => setFeedbackToast(null)}
            className="ml-2 text-slate-400 hover:text-white dark:hover:text-slate-900"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
          My Reports
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review your verified examination scorecards, skill breakdowns, and recognized CEFR certificates.
        </p>
      </div>

      {/* Top 2 Cards: Latest Exam Result (Full Plan) & (Single Plan) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Latest Exam Result (Full Plan) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
            <span className="text-base">🎓</span>
            <span>Latest Exam Result (Full Plan)</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center py-2">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Reading</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {latestFull ? (latestFull.overallCefrLevel || 'B1') : '—'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Writing</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {latestFull ? (latestFull.overallCefrLevel || 'B1') : '—'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Speaking</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {latestFull ? (latestFull.overallCefrLevel || 'B1') : '—'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Listening</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {latestFull ? (latestFull.overallCefrLevel || 'B1') : '—'}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              disabled={!latestFull}
              onClick={() => {
                if (latestFull) {
                  onViewCertificate(latestFull);
                }
              }}
              className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-colors ${
                latestFull
                  ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{latestFull ? 'View Report / Certificate' : 'No Full Plan Exam Report Yet'}</span>
            </button>
          </div>
        </div>

        {/* Latest Exam Result (Single Plan) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
            <span className="text-base">🎓</span>
            <span>Latest Exam Result (Single Plan)</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center py-2">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Reading</span>
              <span className="text-xl font-black text-slate-400">—</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Writing</span>
              <span className="text-xl font-black text-slate-400">—</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Speaking</span>
              <span className={`text-xl font-black ${latestSingle ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>
                {latestSingle ? (latestSingle.overallCefrLevel || 'B1') : '—'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Listening</span>
              <span className="text-xl font-black text-slate-400">—</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              disabled={!latestSingle}
              onClick={() => {
                if (latestSingle) {
                  onViewCertificate(latestSingle);
                }
              }}
              className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-colors ${
                latestSingle
                  ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{latestSingle ? 'View Report / Certificate' : 'No Single Plan Exam Report Yet'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Test History List */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs">
            TEST HISTORY ({userAttempts.length})
          </h3>

          {userAttempts.length > 0 && (
            <button
              type="button"
              onClick={() => setShowClearConfirmModal(true)}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {userAttempts.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
            No test records found. Take a practice or assessment test to generate reports.
          </div>
        ) : (
          <div className="space-y-3">
            {userAttempts.map((att, idx) => (
              <div
                key={att.id}
                onClick={() => onViewCertificate(att)}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-teal-400 dark:hover:border-teal-600 cursor-pointer transition-all flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-4">
                  {/* CEFR Level Box */}
                  <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-center flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] font-bold uppercase text-slate-400">LEVEL</span>
                    <span className="text-xl font-black text-teal-700 dark:text-teal-300">
                      {att.overallCefrLevel || 'B1'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {att.isPractice ? 'Upskill Practice Report' : (att.planName ? `${att.planName} Report` : `Upskill Mock Report #${idx + 1}`)}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(att.startedAt).toLocaleDateString()}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{Math.floor((att.durationSeconds || 1200) / 60)}m {(att.durationSeconds || 1200) % 60}s</span>
                      </span>
                      <span>•</span>
                      {att.isPractice ? (
                        <span className="font-semibold text-slate-400">Practice Evaluation</span>
                      ) : (
                        <span className="font-bold text-teal-600 dark:text-teal-400">
                          Score: {att.weightedScorePercentage || 80}% (100% Scale)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onViewCertificate(att); }}
                    className="p-2 px-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 text-xs font-bold hover:bg-teal-100 flex items-center gap-1.5 cursor-pointer"
                    title="View Certificate / Report"
                  >
                    <Award className="w-4 h-4 text-amber-500" />
                    <span className="hidden sm:inline">Certificate</span>
                  </button>

                  {/* Optional Delete Button */}
                  <button
                    type="button"
                    onClick={(e) => handleOpenDeleteReport(e, att)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    title="Delete this report"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* OPTIONAL DELETE MODAL: SINGLE REPORT */}
      {/* ========================================================================= */}
      {reportToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Delete Test Report?
              </h3>
              <p className="text-xs text-slate-500">
                You have the option to cancel or permanently remove this scorecard from your history.
              </p>
            </div>

            {/* Item preview card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
              <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                <span>{reportToDelete.isPractice ? 'Upskill Practice Report' : (reportToDelete.planName || 'Mock Test Report')}</span>
                <span className="text-blue-600 dark:text-blue-400 font-black">Level {reportToDelete.overallCefrLevel || 'B1'}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Date: {new Date(reportToDelete.startedAt).toLocaleDateString()}</span>
                <span>Score: {reportToDelete.scoreOutOf56 || 33}/56</span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                ID: {reportToDelete.id}
              </div>
            </div>

            <div className="text-[11px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200 dark:border-amber-900">
              Note: This action is permanent and cannot be undone.
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReportToDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-500/25 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Report</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* OPTIONAL DELETE MODAL: CLEAR ALL HISTORY */}
      {/* ========================================================================= */}
      {showClearConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Clear All Test History?
              </h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to delete all <strong>{userAttempts.length}</strong> reports in your account?
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-500/25 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Reports</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
