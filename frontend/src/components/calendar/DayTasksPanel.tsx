'use client';

import React from 'react';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useSafeLocale } from '@/hooks/useSafeLocale';
import { getTranslations } from '@/lib/i18n/translations';
import { getDateFnsLocale } from '@/lib/i18n/dateFnsLocale';
import { getTasksForDate } from '@/lib/utils/taskUtils';
import { format } from 'date-fns';
import { Task } from '@/lib/types';

interface DayTasksPanelProps {
    selectedDate: Date;
    onTaskClick?: (taskId: string) => void;
}

export function DayTasksPanel({ selectedDate, onTaskClick }: DayTasksPanelProps) {
    const locale = useSafeLocale();
    const t = getTranslations(locale);
    const dateFnsLocale = getDateFnsLocale(locale);
    const statusLabels: Record<string, string> = {
        TODO: t.statusTodo,
        IN_PROGRESS: t.statusInProgress,
        COMPLETED: t.statusCompleted,
        CANCELLED: t.statusCancelled,
    };
    const { tasks } = useTaskStore();
    const safeTasks = Array.isArray(tasks) ? tasks : [];
    const tasksForDay = getTasksForDate(safeTasks, selectedDate);
    const dateLabel = format(selectedDate, locale === 'en' ? 'MMM d, EEE' : 'M月d日(E)', { locale: dateFnsLocale });

    return (
        <div suppressHydrationWarning>
            {tasksForDay.length === 0 ? (
                <p className="text-apple-gray-500 text-sm">{t.noTasksOnDay}</p>
            ) : (
                <ul className="space-y-2">
                    {tasksForDay.map((task: Task) => (
                        <li key={task.id}>
                            <button
                                type="button"
                                onClick={() => onTaskClick?.(task.id)}
                                className="w-full text-left px-4 py-3 rounded-xl border border-apple-gray-200 hover:border-apple-blue/50 hover:bg-apple-blue/5 transition-colors"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-medium text-apple-gray-900 truncate">{task.title}</span>
                                    <span className="text-xs text-apple-gray-500 shrink-0">
                                        {statusLabels[task.status] ?? task.status}
                                    </span>
                                </div>
                                {task.dueDate && (
                                    <p className="text-xs text-apple-gray-500 mt-1">
                                        <span suppressHydrationWarning>{t.due}: {format(new Date(task.dueDate), locale === 'en' ? 'MMM d' : 'M/d', { locale: dateFnsLocale })}</span>
                                    </p>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
