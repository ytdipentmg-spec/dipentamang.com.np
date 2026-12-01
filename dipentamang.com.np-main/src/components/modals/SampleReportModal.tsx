import React, { useState, useEffect } from 'react';
import { X, Columns2, FileText, Download, Printer, ZoomIn } from 'lucide-react';

interface SampleReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ViewMode = 'side_by_side' | 'full_plan' | 'single_plan';

export const SampleReportModal: React.FC<SampleReportModalProps> = ({ isOpen, onClose }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('side_by_side');

  // Support Escape key to close modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-4 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header with View Mode Switcher */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span className="text-teal-600 dark:text-teal-400">Official Mock Test Reports</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-300 font-bold">
                Sample Certificate
              </span>
            </h3>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              View certificate samples individually or side by side as issued by Upskill Pro.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-200 dark:bg-slate-700 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode('side_by_side')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'side_by_side'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Side by Side</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('full_plan')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'full_plan'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Full Plan</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('single_plan')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'single_plan'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Single Plan</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              title="Print Certificate"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Viewer */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/60 dark:bg-slate-950/60">
          {viewMode === 'side_by_side' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Full Plan Sample Card */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                      Mock Test Report <span className="text-rose-600">(Full Plan)</span>
                    </h4>
                  </div>
                  <button
                    onClick={() => setViewMode('full_plan')}
                    className="text-xs text-teal-600 dark:text-teal-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Expand</span>
                  </button>
                </div>
                <div className="bg-white rounded-2xl shadow-md border border-slate-200 dark:border-slate-800 p-2 overflow-hidden hover:shadow-xl transition-shadow">
                  <img
                    src="/assets/aistudio/Picsart_26-10-26_02-02-26-322_b37372ef.png"
                    alt="Mock Test Report (Full Plan)"
                    className="w-full h-auto block object-contain rounded-xl select-none"
                    draggable={false}
                  />
                </div>
              </div>

              {/* Single Plan Sample Card */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                      Mock Test Report <span className="text-rose-600">(Single Plan)</span>
                    </h4>
                  </div>
                  <button
                    onClick={() => setViewMode('single_plan')}
                    className="text-xs text-teal-600 dark:text-teal-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Expand</span>
                  </button>
                </div>
                <div className="bg-white rounded-2xl shadow-md border border-slate-200 dark:border-slate-800 p-2 overflow-hidden hover:shadow-xl transition-shadow">
                  <img
                    src="/assets/aistudio/Picsart_26-10-26_02-18-36-039_5f8e6a23.png"
                    alt="Mock Test Report (Single Plan)"
                    className="w-full h-auto block object-contain rounded-xl select-none"
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          )}

          {viewMode === 'full_plan' && (
            <div className="max-w-3xl mx-auto space-y-3">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Mock Test Report <span className="text-rose-600 font-black">(Full Plan)</span>
                </h4>
                <a
                  href="/assets/aistudio/Picsart_26-10-26_02-02-26-322_b37372ef.png"
                  download="Upskill_Full_Plan_Report_Sample.png"
                  className="px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold hover:bg-teal-100 flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Sample</span>
                </a>
              </div>
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-3 overflow-hidden">
                <img
                  src="/assets/aistudio/Picsart_26-10-26_02-02-26-322_b37372ef.png"
                  alt="Official Mock Test Report (Full Plan)"
                  className="w-full h-auto block object-contain rounded-xl select-none mx-auto max-h-[82vh]"
                  draggable={false}
                />
              </div>
            </div>
          )}

          {viewMode === 'single_plan' && (
            <div className="max-w-3xl mx-auto space-y-3">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Mock Test Report <span className="text-rose-600 font-black">(Single Plan)</span>
                </h4>
                <a
                  href="/assets/aistudio/Picsart_26-10-26_02-18-36-039_5f8e6a23.png"
                  download="Upskill_Single_Plan_Report_Sample.png"
                  className="px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold hover:bg-teal-100 flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Sample</span>
                </a>
              </div>
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-3 overflow-hidden">
                <img
                  src="/assets/aistudio/Picsart_26-10-26_02-18-36-039_5f8e6a23.png"
                  alt="Official Mock Test Report (Single Plan)"
                  className="w-full h-auto block object-contain rounded-xl select-none mx-auto max-h-[82vh]"
                  draggable={false}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>Upskill Pro Official Certificate Templates • Full Plan & Single Plan</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
