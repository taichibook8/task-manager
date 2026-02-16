'use client';

import React, { useMemo } from 'react';
import { useCalendarStore } from '@/lib/stores/calendarStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useSafeLocale } from '@/hooks/useSafeLocale';
import { getTranslations, getWeekdays } from '@/lib/i18n/translations';
import { getWeekDays, formatMonth, formatYear, formatDate } from '@/lib/utils/calendar';
import { getTasksForDate, getTaskLaneMapForWeek } from '@/lib/utils/taskUtils';
import { DateCell } from './DateCell';

interface WeekCalendarProps {
    onTaskClick?: (taskId: string) => void;
}

/** グリッド定義はここだけ。7列・ヘッダー1行(2rem)・日付1行(残り) */
const GRID_HEADER_ROW = '2rem';
const GRID_COLS = 'repeat(7, minmax(0, 1fr))';
const GRID_ROWS_WEEK = `${GRID_HEADER_ROW} minmax(0, 1fr)`;

export function WeekCalendar({ onTaskClick }: WeekCalendarProps) {
    const locale = useSafeLocale();
    const t = getTranslations(locale);
    const weekdays = getWeekdays(locale);
    const { currentDate, nextWeek, prevWeek, goToToday, selectDateAndSwitchToDayView, viewMode, setViewMode } = useCalendarStore();
    const { tasks, updateTask } = useTaskStore();
    const days = getWeekDays(currentDate);

    const handleTaskDrop = (taskId: string, targetDate: Date) => {
        const dateStr = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).toISOString().split('T')[0];
        updateTask(taskId, { dueDate: dateStr + 'T00:00:00.000Z', startDate: dateStr + 'T00:00:00.000Z' });
    };

    const tasksByDate = useMemo(() => {
        const tasksMap = new Map<string, typeof tasks>();
        const safeTasks = Array.isArray(tasks) ? tasks : [];
        days.forEach((day) => {
            const dateStr = formatDate(day);
            const tasksOnDay = getTasksForDate(safeTasks, day);
            if (tasksOnDay.length > 0) tasksMap.set(dateStr, tasksOnDay);
        });
        return tasksMap;
    }, [tasks, days]);

    const getTasksForDateFn = (date: Date) => tasksByDate.get(formatDate(date)) ?? [];
    const taskToLane = useMemo(() => {
        const safeTasks = Array.isArray(tasks) ? tasks : [];
        return getTaskLaneMapForWeek(safeTasks, days);
    }, [tasks, days]);
    const weekLaneCount = taskToLane?.size ? Math.max(...Array.from(taskToLane.values())) + 1 : undefined;

    return (
        <div className="h-full min-h-0 flex flex-col bg-white dark:bg-apple-gray-900 rounded-apple-xl shadow-apple p-4 md:p-6 dark:shadow-none dark:border dark:border-apple-gray-700">
            <div className="flex items-center justify-between mb-3 md:mb-4 flex-shrink-0">
                <button onClick={prevWeek} className="p-2 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700 rounded-xl transition-colors text-apple-gray-900 dark:text-apple-gray-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <div className="flex items-center gap-4 flex-wrap">
                    <h2 className="text-xl md:text-2xl font-bold text-apple-gray-900 dark:text-apple-gray-100" suppressHydrationWarning>
                        {formatYear(currentDate, locale)} {formatMonth(currentDate, locale)} {t.viewWeek}
                    </h2>
                    <div className="flex rounded-xl overflow-hidden border border-apple-gray-200 dark:border-apple-gray-600">
                        {(['month', 'week', 'day'] as const).map((mode) => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                className={`px-3 py-1 text-sm transition-colors ${
                                    viewMode === mode ? 'bg-apple-blue text-white' : 'bg-white dark:bg-apple-gray-700 text-apple-gray-600 dark:text-apple-gray-300 hover:bg-apple-gray-100 dark:hover:bg-apple-blue/10'
                                }`}
                            >
                                {mode === 'month' ? t.viewMonth : mode === 'week' ? t.viewWeek : t.viewDay}
                            </button>
                        ))}
                    </div>
                    <button onClick={goToToday} className="px-3 py-1 text-sm text-apple-blue hover:bg-apple-blue/10 rounded-xl transition-colors">
                        {t.today}
                    </button>
                </div>
                <button onClick={nextWeek} className="p-2 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700 rounded-xl transition-colors text-apple-gray-900 dark:text-apple-gray-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* グリッド：レイアウトはここで完結。子はDOM順に並ぶだけ */}
            <div
                className="flex-1 min-h-[200px] min-w-0 grid gap-0"
                style={{
                    gridTemplateColumns: GRID_COLS,
                    gridTemplateRows: GRID_ROWS_WEEK,
                }}
            >
                {weekdays.map((day) => (
                    <div
                        key={day}
                        className="flex items-center justify-center text-xs font-semibold text-apple-gray-600 dark:text-apple-gray-400"
                        style={{ minHeight: GRID_HEADER_ROW }}
                    >
                        {day}
                    </div>
                ))}
                {days.map((day, index) => (
                    <div key={index} className="min-h-0 min-w-0 overflow-hidden">
                        <DateCell
                            date={day}
                            currentMonth={currentDate}
                            onClick={selectDateAndSwitchToDayView}
                            tasks={getTasksForDateFn(day)}
                            taskToLane={taskToLane}
                            weekLaneCount={weekLaneCount}
                            onTaskDrop={handleTaskDrop}
                            onTaskClick={onTaskClick}
                            viewVariant="week"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
