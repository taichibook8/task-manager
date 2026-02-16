'use client';

import React, { useMemo } from 'react';
import { useCalendarStore } from '@/lib/stores/calendarStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useSafeLocale } from '@/hooks/useSafeLocale';
import { getTranslations, getWeekdays } from '@/lib/i18n/translations';
import { getMonthDays, formatMonth, formatYear, formatDate } from '@/lib/utils/calendar';
import { getTasksForDate as getTasksForDateUtil, getTaskLaneMapForWeek } from '@/lib/utils/taskUtils';
import { DateCell } from './DateCell';

interface MonthCalendarProps {
    onTaskClick?: (taskId: string) => void;
}

/** グリッド定義はここだけ。7列・ヘッダー1行(2rem)・日付6行(均等) */
const GRID_HEADER_ROW = '2rem';
const GRID_COLS = 'repeat(7, minmax(0, 1fr))';
const GRID_ROWS_MONTH = `${GRID_HEADER_ROW} repeat(6, minmax(0, 1fr))`;

export function MonthCalendar({ onTaskClick }: MonthCalendarProps) {
    const locale = useSafeLocale();
    const t = getTranslations(locale);
    const weekdays = getWeekdays(locale);
    const { currentDate, nextMonth, prevMonth, goToToday, selectDateAndSwitchToDayView, viewMode, setViewMode } = useCalendarStore();
    const { tasks, updateTask } = useTaskStore();
    const days = getMonthDays(currentDate);

    const handleTaskDrop = (taskId: string, targetDate: Date) => {
        const dateStr = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).toISOString().split('T')[0];
        updateTask(taskId, { dueDate: dateStr + 'T00:00:00.000Z', startDate: dateStr + 'T00:00:00.000Z' });
    };

    const tasksByDate = useMemo(() => {
        const tasksMap = new Map<string, typeof tasks>();
        const safeTasks = Array.isArray(tasks) ? tasks : [];
        days.forEach((day) => {
            const dateStr = formatDate(day);
            const tasksOnDay = getTasksForDateUtil(safeTasks, day);
            if (tasksOnDay.length > 0) tasksMap.set(dateStr, tasksOnDay);
        });
        return tasksMap;
    }, [tasks, days]);

    const taskLaneByWeekIndex = useMemo(() => {
        const safeTasks = Array.isArray(tasks) ? tasks : [];
        const result: Map<string, number>[] = [];
        for (let w = 0; w < 6; w++) {
            const weekDays = days.slice(w * 7, w * 7 + 7);
            result.push(getTaskLaneMapForWeek(safeTasks, weekDays));
        }
        return result;
    }, [tasks, days]);

    const handleDateClick = (date: Date) => selectDateAndSwitchToDayView(date);
    const getTasksForDate = (date: Date): typeof tasks => tasksByDate.get(formatDate(date)) ?? [];

    return (
        <div className="h-full min-h-0 flex flex-col bg-white dark:bg-apple-gray-900 rounded-apple-xl shadow-apple p-4 md:p-6 dark:shadow-none dark:border dark:border-apple-gray-700">
            {/* ナビ・表示切替（従来どおり） */}
            <div className="flex items-center justify-between mb-3 md:mb-4 flex-shrink-0">
                <button onClick={prevMonth} className="p-2 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700 rounded-xl transition-colors text-apple-gray-900 dark:text-apple-gray-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <div className="flex items-center gap-4 flex-wrap">
                    <h2 className="text-xl md:text-2xl font-bold text-apple-gray-900 dark:text-apple-gray-100" suppressHydrationWarning>
                        {formatYear(currentDate, locale)} {formatMonth(currentDate, locale)}
                    </h2>
                    <div className="flex rounded-xl overflow-hidden border border-apple-gray-200 dark:border-apple-gray-600">
                        {(['month', 'week', 'day'] as const).map((mode) => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                className={`px-3 py-1 text-sm transition-colors ${
                                    viewMode === mode ? 'bg-apple-blue text-white' : 'bg-white dark:bg-apple-gray-700 text-apple-gray-600 dark:text-apple-gray-300 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-600'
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
                <button onClick={nextMonth} className="p-2 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700 rounded-xl transition-colors text-apple-gray-900 dark:text-apple-gray-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* グリッド：レイアウトはここで完結。子はDOM順に並ぶだけ */}
            <div
                className="flex-1 min-h-0 min-w-0 grid gap-0"
                style={{
                    gridTemplateColumns: GRID_COLS,
                    gridTemplateRows: GRID_ROWS_MONTH,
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
                {days.map((day, index) => {
                    const weekIndex = Math.floor(index / 7);
                    const taskToLane = taskLaneByWeekIndex[weekIndex];
                    const weekLaneCount = taskToLane?.size
                        ? Math.max(...Array.from(taskToLane.values())) + 1
                        : undefined;
                    return (
                        <div key={index} className="min-h-0 min-w-0 overflow-hidden">
                            <DateCell
                                date={day}
                                currentMonth={currentDate}
                                onClick={handleDateClick}
                                tasks={getTasksForDate(day)}
                                taskToLane={taskToLane}
                                weekLaneCount={weekLaneCount}
                                onTaskDrop={handleTaskDrop}
                                onTaskClick={onTaskClick}
                                viewVariant="month"
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
