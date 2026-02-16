'use client';

import React, { useMemo } from 'react';
import { useCalendarStore } from '@/lib/stores/calendarStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { formatMonth, formatYear, formatDate } from '@/lib/utils/calendar';
import {
    getTasksForDate,
    getTimedTasksForDate,
    getAllDayTasksForDate,
    getTimedTaskLanes,
    getTaskMinutesRange,
    minutesToTime,
} from '@/lib/utils/taskUtils';
import { format } from 'date-fns';
import type { Task } from '@/lib/types';
import { useSafeLocale } from '@/hooks/useSafeLocale';
import { getTranslations } from '@/lib/i18n/translations';
import { getDateFnsLocale } from '@/lib/i18n/dateFnsLocale';

const HOUR_HEIGHT_PX = 48;
const MINUTES_PER_HOUR = 60;
const TOTAL_MINUTES = 24 * 60;

interface DayCalendarProps {
    onTaskClick?: (taskId: string) => void;
    onAddEvent?: (date: Date, startTime?: string, endTime?: string) => void;
}

function getTaskColor(task: Task): string {
    return task.color || (task.priority === 'HIGH' ? '#FF3B30' : task.priority === 'MEDIUM' ? '#FF9500' : '#007AFF');
}

export function DayCalendar({ onTaskClick, onAddEvent }: DayCalendarProps) {
    const locale = useSafeLocale();
    const t = getTranslations(locale);
    const dateFnsLocale = getDateFnsLocale(locale);
    const { currentDate, nextDay, prevDay, goToToday, viewMode, setViewMode } = useCalendarStore();
    const { tasks } = useTaskStore();

    const tasksForDay = useMemo(() => {
        const safeTasks = Array.isArray(tasks) ? tasks : [];
        return getTasksForDate(safeTasks, currentDate);
    }, [tasks, currentDate]);

    const timedTasks = useMemo(() => getTimedTasksForDate(tasksForDay, currentDate), [tasksForDay, currentDate]);
    const allDayTasks = useMemo(() => getAllDayTasksForDate(tasksForDay, currentDate), [tasksForDay, currentDate]);
    const lanes = useMemo(() => getTimedTaskLanes(timedTasks), [timedTasks]);

    const handleTimeSlotClick = (startMinutes: number) => {
        const startTime = minutesToTime(startMinutes);
        const endTime = minutesToTime(Math.min(startMinutes + 60, TOTAL_MINUTES));
        onAddEvent?.(currentDate, startTime, endTime);
    };

    return (
        <div className="h-full min-h-0 flex flex-col bg-white rounded-apple-xl shadow-apple p-4 md:p-6 dark:bg-apple-gray-900 dark:shadow-none dark:border dark:border-apple-gray-700">
            <div className="flex items-center justify-between mb-3 md:mb-4 flex-shrink-0">
                <button
                    type="button"
                    onClick={prevDay}
                    className="min-w-[44px] min-h-[44px] p-2 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700 rounded-xl transition-colors"
                    aria-label="前の日"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <div className="flex items-center gap-4 flex-wrap">
                    <h2 className="text-xl md:text-2xl font-bold text-apple-gray-900 dark:text-apple-gray-100" suppressHydrationWarning>
                        {formatYear(currentDate, locale)} {formatMonth(currentDate, locale)} {currentDate.getDate()}{locale === 'en' ? '' : '日'}
                    </h2>
                    <div className="flex rounded-xl overflow-hidden border border-apple-gray-200 dark:border-apple-gray-600">
                        {(['month', 'week', 'day'] as const).map((mode) => (
                            <button
                                key={mode}
                                type="button"
                                onClick={() => setViewMode(mode)}
                                className={`px-3 py-1 text-sm transition-colors min-h-[44px] ${
                                    viewMode === mode
                                        ? 'bg-apple-blue text-white'
                                        : 'bg-white dark:bg-apple-gray-700 text-apple-gray-600 dark:text-apple-gray-300 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-600'
                                }`}
                            >
                                {mode === 'month' ? t.viewMonth : mode === 'week' ? t.viewWeek : t.viewDay}
                            </button>
                        ))}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={nextDay}
                    className="min-w-[44px] min-h-[44px] p-2 hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700 rounded-xl transition-colors"
                    aria-label="次の日"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
            <button
                type="button"
                onClick={goToToday}
                className="self-center px-3 py-1 text-sm text-apple-blue hover:bg-apple-blue/10 rounded-xl transition-colors mb-4 min-h-[44px]"
            >
                {t.today}
            </button>

            <p className="text-sm text-apple-gray-600 dark:text-apple-gray-400 mb-2 flex-shrink-0" suppressHydrationWarning>
                {format(currentDate, locale === 'en' ? 'MMM d, EEE' : 'M月d日(E)', { locale: dateFnsLocale })}
            </p>

            {allDayTasks.length > 0 && (
                <div className="flex-shrink-0 mb-2 border-b border-apple-gray-200 dark:border-apple-gray-600 pb-2">
                    <div className="text-xs font-semibold text-apple-gray-500 dark:text-apple-gray-400 mb-1">{t.allDay}</div>
                    <div className="flex flex-wrap gap-2">
                        {allDayTasks.map((task) => (
                            <button
                                key={task.id}
                                type="button"
                                onClick={() => onTaskClick?.(task.id)}
                                className="px-3 py-1.5 rounded-xl text-left text-sm truncate max-w-[200px] hover:opacity-90 transition-opacity"
                                style={{
                                    backgroundColor: getTaskColor(task) + '30',
                                    color: getTaskColor(task),
                                    borderLeft: `4px solid ${getTaskColor(task)}`,
                                }}
                            >
                                {task.title}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* 時間軸: 0〜24時。縦に伸びるバーでタスク表示（月・週と異なる日専用レイアウト） */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden" style={{ minHeight: 200 }}>
                    <div className="flex" style={{ minHeight: 24 * HOUR_HEIGHT_PX }}>
                        {/* 時刻ラベル（縦軸） */}
                        <div
                            className="flex-shrink-0 flex flex-col text-xs text-apple-gray-500 dark:text-apple-gray-400"
                            style={{ width: '3rem' }}
                        >
                            {Array.from({ length: 25 }, (_, i) => (
                                <div
                                    key={i}
                                    className="pr-2 text-right leading-none flex items-center justify-end"
                                    style={{ height: HOUR_HEIGHT_PX, marginTop: i === 0 ? 0 : -2 }}
                                >
                                    {i === 0 ? '' : `${i}:00`}
                                </div>
                            ))}
                        </div>
                        {/* タイムライン本体（縦方向に伸びるバー用） */}
                        <div
                            className="flex-1 min-w-0 relative border-l border-apple-gray-200 dark:border-apple-gray-600 flex-shrink-0"
                            style={{ width: 'calc(100% - 3rem)', height: 24 * HOUR_HEIGHT_PX }}
                        >
                            {/* 1時間刻みの罫線 */}
                            {Array.from({ length: 25 }, (_, i) => (
                                <div
                                    key={i}
                                    className="absolute left-0 right-0 border-t border-apple-gray-100 dark:border-apple-gray-700"
                                    style={{
                                        top: i * HOUR_HEIGHT_PX,
                                        height: 0,
                                    }}
                                />
                            ))}
                            {/* 30分刻みの薄い罫線 */}
                            {Array.from({ length: 24 }, (_, i) => (
                                <div
                                    key={`half-${i}`}
                                    className="absolute left-0 right-0 border-t border-apple-gray-50 dark:border-apple-gray-800"
                                    style={{
                                        top: i * HOUR_HEIGHT_PX + HOUR_HEIGHT_PX / 2,
                                        height: 0,
                                    }}
                                />
                            ))}
                            {/* クリック可能な時間スロット */}
                            {Array.from({ length: 24 * 2 }, (_, i) => {
                                const startMinutes = i * 30;
                                return (
                                    <button
                                        key={i}
                                        type="button"
                                        className="absolute left-0 right-0 hover:bg-apple-blue/5 dark:hover:bg-apple-blue/10 transition-colors z-0"
                                        style={{
                                            top: (startMinutes / MINUTES_PER_HOUR) * HOUR_HEIGHT_PX,
                                            height: HOUR_HEIGHT_PX / 2,
                                        }}
                                        onClick={() => handleTimeSlotClick(startMinutes)}
                                        aria-label={`${minutesToTime(startMinutes)} に予定を追加`}
                                    />
                                );
                            })}
                            {/* タスク＝縦に伸びるバー（開始時刻〜終了時刻の高さで表示） */}
                            {timedTasks.map((task) => {
                                const range = getTaskMinutesRange(task);
                                if (!range) return null;
                                const lane = lanes.get(task.id);
                                const col = lane?.column ?? 0;
                                const total = lane?.totalColumns ?? 1;
                                const topPx = (range.start / MINUTES_PER_HOUR) * HOUR_HEIGHT_PX;
                                const heightPx = ((range.end - range.start) / MINUTES_PER_HOUR) * HOUR_HEIGHT_PX;
                                const gap = 4;
                                const barWidth = total > 0 ? `calc(${100 / total}% - ${gap}px)` : '100%';
                                const leftPercent = total > 0 ? (100 / total) * col : 0;
                                return (
                                    <button
                                        key={task.id}
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onTaskClick?.(task.id);
                                        }}
                                        className="absolute rounded-md text-left overflow-hidden shadow-sm hover:ring-2 hover:ring-white/50 dark:hover:ring-black/20 transition-all z-10"
                                        style={{
                                            top: topPx,
                                            height: Math.max(heightPx, 24),
                                            left: `calc(${leftPercent}% + ${gap / 2}px)`,
                                            width: barWidth,
                                            backgroundColor: getTaskColor(task),
                                            color: 'white',
                                            textShadow: '0 0 1px rgba(0,0,0,0.3)',
                                        }}
                                    >
                                        <span className="block text-xs font-medium px-2 pt-1 truncate">
                                            {task.startTime}
                                            {task.endTime ? `–${task.endTime}` : ''} {task.title}
                                        </span>
                                        {heightPx >= 40 && (
                                            <span className="block text-[10px] px-2 pb-1 opacity-90 line-clamp-2">
                                                {task.title}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
