import React from 'react';
import { X, Bell, AlertTriangle } from 'lucide-react';
import { TemporaryNotice } from '../../types/index.ts';
import { dismissTemporaryNotice } from '../../services/storage.ts';

interface TemporaryNoticeModalProps {
  notice: TemporaryNotice | null;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const TemporaryNoticeModal: React.FC<TemporaryNoticeModalProps> = ({
  notice,
  userId,
  isOpen,
  onClose
}) => {
  if (!isOpen || !notice || !notice.active) return null;

  const handleDismiss = () => {
    dismissTemporaryNotice(notice.id, userId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-blue-50 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-base">Important Candidate Notice</h3>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close notice"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {notice.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-56 bg-slate-100">
              <img src={notice.imageUrl} alt={notice.title} className="w-full h-full object-cover" />
            </div>
          )}
          <h4 className="text-lg font-bold text-slate-900 dark:text-white">
            {notice.title}
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {notice.message}
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            You will not see this notice again once closed.
          </span>
          <button
            onClick={handleDismiss}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
