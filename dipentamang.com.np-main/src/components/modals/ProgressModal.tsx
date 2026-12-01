import React, { useState } from 'react';
import { X, PieChart, BarChart3, CheckCircle, Award, Ban, HelpCircle } from 'lucide-react';
import { User, PlanKey } from '../../types/index.ts';
import { getProgressStatsForCandidate } from '../../services/storage.ts';

interface ProgressModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({ user, isOpen, onClose }) => {
  const [selectedPlanFilter, setSelectedPlanFilter] = useState<PlanKey | 'all'>('all');

  if (!isOpen) return null;

  const candidateId = user?.id || '';
  const filterKey = selectedPlanFilter === 'all' ? undefined : selectedPlanFilter;
  const stats = getProgressStatsForCandidate(candidateId, filterKey);

  const { b1Count, a2Count, a1Count, cancelledCount, totalTests } = stats;

  // SVG Pie chart calculation
  const total = totalTests || 1; // avoid divide by zero
  const b1Angle = (b1Count / total) * 360;
  const a2Angle = (a2Count / total) * 360;
  const a1Angle = (a1Count / total) * 360;
  const cancelledAngle = (cancelledCount / total) * 360;

  // Helper to compute SVG arc coordinates
  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Learn About Your Progress
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Plan Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Filter by Assessment Plan:
            </span>
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setSelectedPlanFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedPlanFilter === 'all'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                All Attempts
              </button>
              <button
                onClick={() => setSelectedPlanFilter('single')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedPlanFilter === 'single'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Single Plan
              </button>
              <button
                onClick={() => setSelectedPlanFilter('full')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedPlanFilter === 'full'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Full Plan
              </button>
            </div>
          </div>

          {/* Pie Chart Card */}
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center gap-8 justify-center">
            {/* Pie Chart Visual */}
            <div className="relative w-48 h-48 shrink-0 flex items-center justify-center">
              {totalTests === 0 ? (
                <div className="w-44 h-44 rounded-full border-4 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-xs text-slate-400 text-center p-4 font-medium">
                  No submitted tests yet
                </div>
              ) : (
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {/* B1 slice */}
                  <circle
                    r="40"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="20"
                    strokeDasharray={`${(b1Count / totalTests) * 251.2} 251.2`}
                    strokeDashoffset="0"
                  />
                  {/* A2 slice */}
                  <circle
                    r="40"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="20"
                    strokeDasharray={`${(a2Count / totalTests) * 251.2} 251.2`}
                    strokeDashoffset={`${-((b1Count / totalTests) * 251.2)}`}
                  />
                  {/* A1 slice */}
                  <circle
                    r="40"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="20"
                    strokeDasharray={`${(a1Count / totalTests) * 251.2} 251.2`}
                    strokeDashoffset={`${-(((b1Count + a2Count) / totalTests) * 251.2)}`}
                  />
                  {/* Cancelled slice */}
                  <circle
                    r="40"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    stroke="#f43f5e"
                    strokeWidth="20"
                    strokeDasharray={`${(cancelledCount / totalTests) * 251.2} 251.2`}
                    strokeDashoffset={`${-(((b1Count + a2Count + a1Count) / totalTests) * 251.2)}`}
                  />
                </svg>
              )}
              {totalTests > 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">
                    {totalTests}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Total Tests
                  </span>
                </div>
              )}
            </div>

            {/* Legend & Count Breakdown */}
            <div className="space-y-3 w-full max-w-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-md bg-emerald-500 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    B1 Level Achieved
                  </span>
                </div>
                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                  {b1Count} ({totalTests > 0 ? Math.round((b1Count / totalTests) * 100) : 0}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-md bg-blue-500 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    A2 Level Achieved
                  </span>
                </div>
                <span className="text-sm font-black text-blue-600 dark:text-blue-400">
                  {a2Count} ({totalTests > 0 ? Math.round((a2Count / totalTests) * 100) : 0}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-md bg-amber-500 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    A1 Level Achieved
                  </span>
                </div>
                <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                  {a1Count} ({totalTests > 0 ? Math.round((a1Count / totalTests) * 100) : 0}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 rounded-md bg-rose-500 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Cancelled Tests
                  </span>
                </div>
                <span className="text-sm font-black text-rose-600 dark:text-rose-400">
                  {cancelledCount} ({totalTests > 0 ? Math.round((cancelledCount / totalTests) * 100) : 0}%)
                </span>
              </div>
            </div>
          </div>

          {/* Mathematical Denominator & Calculation Transparency */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
            <p className="font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Calculation & Category Definitions:</span>
            </p>
            <p>
              • <strong>Denominator:</strong> Total number of distinct test attempts initiated under the candidate account for the selected plan.
            </p>
            <p>
              • <strong>No Double Counting:</strong> Each test attempt has an immutable unique ID and is mapped to exactly one category: B1, A2, A1, or Cancelled.
            </p>
            <p>
              • <strong>Cancelled Status:</strong> Recorded if a candidate exits secure test conditions before submitting all parts.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
          >
            Close Progress
          </button>
        </div>
      </div>
    </div>
  );
};
