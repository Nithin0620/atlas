'use client';

import React, { useMemo } from 'react';

interface ActivityHeatmapProps {
  activityData?: { date: string; count: number; minutes: number }[];
}

export function ActivityHeatmap({ activityData = [] }: ActivityHeatmapProps) {
  // Generate the last 12 weeks of dates (84 days)
  const { weeks, totalSessions, totalMinutes } = useMemo(() => {
    const dataMap: Record<string, { count: number; minutes: number }> = {};
    let totalS = 0;
    let totalM = 0;

    for (const item of activityData) {
      dataMap[item.date] = item;
      totalS += item.count;
      totalM += item.minutes;
    }

    const today = new Date();
    const days: { dateStr: string; dayOfWeek: number; count: number; minutes: number }[] = [];

    // Go back 84 days (12 full weeks)
    for (let i = 83; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = dataMap[dateStr] || { count: 0, minutes: 0 };
      days.push({
        dateStr,
        dayOfWeek: d.getDay(),
        count: entry.count,
        minutes: entry.minutes,
      });
    }

    // Group into columns of 7 days (weeks)
    const weekCols: (typeof days)[] = [];
    for (let i = 0; i < days.length; i += 7) {
      weekCols.push(days.slice(i, i + 7));
    }

    return { weeks: weekCols, totalSessions: totalS, totalMinutes: totalM };
  }, [activityData]);

  const getColorClass = (count: number) => {
    if (count === 0) return 'bg-white/5 border border-white/5';
    if (count === 1) return 'bg-sky-500/30 border border-sky-400/40 text-sky-200';
    if (count === 2) return 'bg-sky-500/60 border border-sky-400/60 text-white';
    return 'bg-sky-400 border border-sky-300 text-slate-950 font-bold';
  };

  return (
    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>Daily Learning & Voice Activity</span>
            <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-400/30 px-2 py-0.5 rounded-full font-bold">
              Last 12 Weeks
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            GitHub-style heatmap tracking voice tutoring calls, problem-solving, and study consistency.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-300">
          <div>
            <span className="text-sky-400 font-bold">{totalSessions}</span> sessions
          </div>
          <div>
            <span className="text-indigo-400 font-bold">{totalMinutes}</span> active mins
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1.5 min-w-full">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.dateStr}
                  title={`${day.dateStr}: ${day.count} sessions (${day.minutes} mins)`}
                  className={`w-4 h-4 rounded-md transition-all hover:scale-125 cursor-pointer ${getColorClass(
                    day.count
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-white/10">
        <span>Learn on Atlas every day to maintain streak</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded bg-white/5 border border-white/10 inline-block" />
          <span className="w-3 h-3 rounded bg-sky-500/30 inline-block" />
          <span className="w-3 h-3 rounded bg-sky-500/60 inline-block" />
          <span className="w-3 h-3 rounded bg-sky-400 inline-block" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
