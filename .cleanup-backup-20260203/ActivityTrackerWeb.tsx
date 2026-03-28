import React, { useMemo } from 'react';
import { Activity, X, Edit2, Settings, Flame, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

// Constants
const MONTHS = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
const DAYS_OF_WEEK_SPARSE = ['Tue', 'Thu', 'Sat'];
const DAYS_OF_WEEK_FULL = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEATMAP_ROWS = 7;
const HEATMAP_COLS = 24;

// Mock active cells data
const ACTIVE_CELLS = [
  { r: 4, c: 21 }, // Sat
  { r: 2, c: 23 }, // Thu
  { r: 1, c: 24 }, // Tue
];

// Calendar days data
const CALENDAR_DAYS = [
  { d: 26, other: true }, { d: 27, other: true }, { d: 28, selected: true, activity: true }, { d: 29, other: true }, { d: 30, other: true }, { d: 31, other: true }, { d: 1 },
  { d: 2, selected: true, activity: true }, { d: 3 }, { d: 4 }, { d: 5 }, { d: 6 }, { d: 7 }, { d: 8 },
  { d: 9 }, { d: 10 }, { d: 11 }, { d: 12 }, { d: 13 }, { d: 14 }, { d: 15 },
  { d: 16 }, { d: 17 }, { d: 18 }, { d: 19 }, { d: 20 }, { d: 21 }, { d: 22 },
  { d: 23 }, { d: 24 }, { d: 25 }, { d: 26 }, { d: 27 }, { d: 28 }, { d: 1, other: true },
  { d: 2, other: true }, { d: 3, other: true }, { d: 4, other: true }, { d: 5, other: true }, { d: 6, other: true }, { d: 7, other: true }, { d: 8, other: true },
];

// Tailwind class constants
const HEATMAP_CELL_ACTIVE = 'w-2.5 h-2.5 rounded-[2px] bg-blue-500';
const HEATMAP_CELL_INACTIVE = 'w-2.5 h-2.5 rounded-[2px] bg-gray-800';

interface HeatmapCellProps {
  active?: boolean;
}

const HeatmapCell = React.memo(({ active = false }: HeatmapCellProps) => (
  <div className={active ? HEATMAP_CELL_ACTIVE : HEATMAP_CELL_INACTIVE} />
));

HeatmapCell.displayName = 'HeatmapCell';

interface CalendarDayProps {
  day: number | string;
  isSelected?: boolean;
  isOtherMonth?: boolean;
  hasActivity?: boolean;
}

const CalendarDay = React.memo(({ day, isSelected, isOtherMonth, hasActivity }: CalendarDayProps) => {
  const dayClasses = useMemo(() => {
    const base = 'flex items-center justify-center w-10 h-10 rounded-xl transition-all';
    const selected = isSelected ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : '';
    const other = isOtherMonth ? 'text-gray-600' : 'text-gray-300';
    const hover = !isSelected && !isOtherMonth ? 'hover:bg-gray-800/50' : '';
    return `${base} ${selected} ${other} ${hover}`.trim();
  }, [isSelected, isOtherMonth]);

  return (
    <div className="relative flex flex-col items-center justify-center h-12 w-full cursor-pointer">
      <div className={dayClasses}>
        <span className="text-sm font-medium">{day}</span>
      </div>
      {hasActivity && (
        <div className="absolute bottom-1 w-1 h-1 bg-blue-500 rounded-full" />
      )}
    </div>
  );
});

CalendarDay.displayName = 'CalendarDay';

interface HeatmapGridProps {
  activeCells: typeof ACTIVE_CELLS;
  rows: number;
  cols: number;
}

const HeatmapGrid = React.memo(({ activeCells, rows, cols }: HeatmapGridProps) => {
  const activeCellsSet = useMemo(() => {
    const set = new Set<string>();
    activeCells.forEach(cell => set.add(`${cell.r},${cell.c}`));
    return set;
  }, [activeCells]);

  return (
    <div className="grid grid-flow-col grid-rows-7 gap-1 flex-1">
      {Array.from({ length: rows * cols }).map((_, i) => {
        const r = i % rows;
        const c = Math.floor(i / rows);
        const isActive = activeCellsSet.has(`${r},${c}`);
        return <HeatmapCell key={`${r}-${c}`} active={isActive} />;
      })}
    </div>
  );
});

HeatmapGrid.displayName = 'HeatmapGrid';

interface MonthLabelsProps {
  months: string[];
}

const MonthLabels = React.memo(({ months }: MonthLabelsProps) => (
  <div className="flex justify-between text-[10px] text-gray-500 mb-1 ml-8">
    {months.map(m => <span key={m}>{m}</span>)}
  </div>
));

MonthLabels.displayName = 'MonthLabels';

interface DayLabelsProps {
  days: string[];
}

const DayLabels = React.memo(({ days }: DayLabelsProps) => (
  <div className="flex flex-col justify-between text-[10px] text-gray-500 py-1 h-24">
    {days.map(d => <span key={d}>{d}</span>)}
  </div>
));

DayLabels.displayName = 'DayLabels';

interface CalendarGridProps {
  days: typeof CALENDAR_DAYS;
}

const CalendarGridComponent = React.memo(({ days }: CalendarGridProps) => (
  <div className="grid grid-cols-7 gap-y-1">
    {days.map((day, idx) => (
      <CalendarDay 
        key={idx} 
        day={day.d} 
        isSelected={day.selected} 
        isOtherMonth={day.other}
        hasActivity={day.activity}
      />
    ))}
  </div>
));

CalendarGridComponent.displayName = 'CalendarGrid';

const ActivityTracker = () => {
  const heatmapIndices = useMemo(
    () => Array.from({ length: HEATMAP_ROWS * HEATMAP_COLS }),
    []
  );

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-[#121214] rounded-3xl overflow-hidden border border-gray-800/50 shadow-2xl">
        {/* Header */}
        <div className="p-6 pb-4 flex justify-between items-start">
          <div className="flex gap-4">
            <Activity size={32} strokeWidth={2.5} className="text-white flex-shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Walk</h1>
              <p className="text-gray-500 text-sm">No Description</p>
            </div>
          </div>
          <button className="p-2 bg-gray-800/50 rounded-full text-gray-400 hover:text-white transition-colors flex-shrink-0">
            <X size={20} />
          </button>
        </div>

        {/* Heatmap Section */}
        <div className="px-6">
          <MonthLabels months={MONTHS} />
          <div className="flex gap-2">
            <DayLabels days={DAYS_OF_WEEK_SPARSE} />
            <HeatmapGrid activeCells={ACTIVE_CELLS} rows={HEATMAP_ROWS} cols={HEATMAP_COLS} />
          </div>
        </div>

        {/* Actions Bar */}
        <div className="px-6 py-6 flex items-center justify-between">
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-800/50 rounded-xl text-white text-sm font-medium border border-gray-700/30 hover:bg-gray-700/50 transition-colors">
              Daily
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 bg-gray-800/50 rounded-xl border border-gray-700/30 hover:bg-gray-700/50 transition-colors">
              <Flame size={16} className="text-orange-500 flex-shrink-0" />
              <span className="text-white text-sm font-medium">1</span>
            </button>
          </div>
          <div className="flex gap-2">
            <button className="p-2.5 bg-gray-800/50 rounded-xl text-gray-300 border border-gray-700/30 hover:text-white hover:bg-gray-700/50 transition-colors">
              <Edit2 size={18} />
            </button>
            <button className="p-2.5 bg-gray-800/50 rounded-xl text-gray-300 border border-gray-700/30 hover:text-white hover:bg-gray-700/50 transition-colors">
              <Settings size={18} />
            </button>
          </div>
        </div>

        <div className="mx-6 h-[1px] bg-gray-800/50" />

        {/* Calendar Section */}
        <div className="p-6">
          <div className="grid grid-cols-7 mb-4">
            {DAYS_OF_WEEK_FULL.map(day => (
              <span key={day} className="text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {day}
              </span>
            ))}
          </div>
          <CalendarGridComponent days={CALENDAR_DAYS} />
        </div>

        {/* Footer Navigation */}
        <div className="px-6 pb-8 flex items-center justify-between">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-900/50 rounded-xl border border-gray-800 text-white text-sm font-medium hover:bg-gray-800/50 transition-colors">
            <CalendarIcon size={16} className="text-gray-400" />
            Feb 2026
          </button>
          <div className="flex gap-2">
            <button className="p-3 bg-gray-900/50 rounded-xl border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800/50 transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button className="p-3 bg-gray-900/50 rounded-xl border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800/50 transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body {
          font-family: 'Inter', sans-serif;
          -webkit-font-smoothing: antialiased;
        }
      `}</style>
    </div>
  );
};

export default ActivityTracker;
