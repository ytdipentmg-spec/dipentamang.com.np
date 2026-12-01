import React, { useState } from 'react';
import { Calendar as CalendarIcon, X, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface DateCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDate: (formattedDate: string) => void;
  initialValue?: string;
  title?: string;
  description?: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function getOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

export const DateCalendarModal: React.FC<DateCalendarModalProps> = ({
  isOpen,
  onClose,
  onSelectDate,
  initialValue = '',
  title = 'Select Date',
  description = 'Pick a date from the calendar or close to return to the question'
}) => {
  // Neutral dynamic default to today's date with zero answer hints or spoilers
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(now.getDate() || 1);
  const [formatStyle, setFormatStyle] = useState<'ordinal_of' | 'day_month' | 'month_day'>('ordinal_of');

  if (!isOpen) return null;

  // Days in month calculation
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(selectedYear, selectedMonth, 1).getDay(); // 0 = Sunday

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(prev => prev - 1);
    } else {
      setSelectedMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(prev => prev + 1);
    } else {
      setSelectedMonth(prev => prev + 1);
    }
  };

  const getFormattedDateString = (day: number, monthIdx: number): string => {
    const month = MONTH_NAMES[monthIdx];
    const ord = getOrdinal(day);
    if (formatStyle === 'ordinal_of') {
      return `${day}${ord} of ${month}`;
    } else if (formatStyle === 'day_month') {
      return `${day} ${month}`;
    } else {
      return `${month} ${day}`;
    }
  };

  const currentFormatted = getFormattedDateString(selectedDay, selectedMonth);

  const handleApply = () => {
    onSelectDate(currentFormatted);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-in zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Title and Close Button */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {title}
              </h4>
              <p className="text-[11px] text-slate-400">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
            title="Close calendar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Month & Year Navigation */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-xs font-black text-slate-800 dark:text-slate-200">
            {MONTH_NAMES[selectedMonth]} {selectedYear}
          </div>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <span>Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-8" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const isSelected = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs font-black'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Format Selector */}
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            <span>Date Format:</span>
            <span className="text-blue-600 dark:text-blue-400 font-mono font-bold">{currentFormatted}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => setFormatStyle('ordinal_of')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors truncate ${
                formatStyle === 'ordinal_of'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {selectedDay}{getOrdinal(selectedDay)} of {MONTH_NAMES[selectedMonth].substring(0, 3)}
            </button>
            <button
              type="button"
              onClick={() => setFormatStyle('day_month')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors truncate ${
                formatStyle === 'day_month'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {selectedDay} {MONTH_NAMES[selectedMonth].substring(0, 3)}
            </button>
            <button
              type="button"
              onClick={() => setFormatStyle('month_day')}
              className={`py-1.5 px-1.5 rounded-md text-[10px] font-bold transition-colors truncate ${
                formatStyle === 'month_day'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {MONTH_NAMES[selectedMonth].substring(0, 3)} {selectedDay}
            </button>
          </div>
        </div>

        {/* Action Buttons: Close Calendar & Apply Date */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close Calendar</span>
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Date</span>
          </button>
        </div>
      </div>
    </div>
  );
};
