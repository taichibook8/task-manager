'use client';

import React, { useEffect, useCallback } from 'react';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useCategoryStore } from '@/lib/stores/categoryStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { TaskCard } from './TaskCard';
import { TaskStatus, Priority } from '@/lib/types';

interface TaskListProps {
    onTaskClick?: (taskId: string) => void;
}

export function TaskList({ onTaskClick }: TaskListProps) {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const {
        tasks,
        isLoading,
        error,
        statusFilter,
        priorityFilter,
        searchQuery,
        categoryFilter,
        fetchTasks,
        deleteTask,
        setStatusFilter,
        setPriorityFilter,
        setSearchQuery,
        setCategoryFilter,
    } = useTaskStore();
    const { categories, fetchCategories } = useCategoryStore();

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleSearch = useCallback(() => {
        fetchTasks();
    }, [fetchTasks]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks, statusFilter, priorityFilter, searchQuery, categoryFilter]);

    const safeTasks = Array.isArray(tasks) ? tasks : [];
    const filteredTasks = safeTasks.filter((task) => {
        if (statusFilter !== 'ALL' && task.status !== statusFilter) return false;
        if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) return false;
        if (categoryFilter && task.categoryId !== categoryFilter) return false;
        return true;
    });

    return (
        <div className="bg-white dark:bg-apple-gray-900 rounded-apple-xl shadow-apple p-6 dark:shadow-none dark:border dark:border-apple-gray-700">
            <div className="mb-6 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <h2 className="text-2xl font-bold text-apple-gray-900 dark:text-apple-gray-100">{t.taskList}</h2>

                    <div className="flex flex-wrap gap-3 items-center">
                        <div className="flex gap-2">
                            <input
                                id="task-search-input"
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder={t.searchPlaceholder}
                                className="px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue w-40 md:w-48 min-h-[44px]"
                            />
                            <button
                                onClick={handleSearch}
                                className="px-3 py-2 bg-apple-blue text-white rounded-xl text-sm hover:opacity-90"
                            >
                                {t.search}
                            </button>
                        </div>
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue"
                        >
                            <option value="">{t.allCategories}</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'ALL')}
                            className="px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue"
                        >
                            <option value="ALL">{t.allStatuses}</option>
                            <option value="TODO">{t.statusTodo}</option>
                            <option value="IN_PROGRESS">{t.statusInProgress}</option>
                            <option value="COMPLETED">{t.statusCompleted}</option>
                            <option value="CANCELLED">{t.statusCancelled}</option>
                        </select>
                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value as Priority | 'ALL')}
                            className="px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue"
                        >
                            <option value="ALL">{t.allPriorities}</option>
                            <option value="HIGH">{t.priorityHigh}</option>
                            <option value="MEDIUM">{t.priorityMedium}</option>
                            <option value="LOW">{t.priorityLow}</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* エラー表示 */}
            {error && (
                <div className="bg-apple-red/10 border border-apple-red text-apple-red px-4 py-3 rounded-xl mb-4">
                    {error}
                </div>
            )}

            {/* ローディング */}
            {isLoading && (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-apple-blue"></div>
                </div>
            )}

            {/* タスク一覧 */}
            {!isLoading && (
                <>
                    {filteredTasks.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-5xl mb-4">📝</div>
                            <p className="text-apple-gray-600 dark:text-apple-gray-400">
                            {safeTasks.length === 0 ? t.noTasks : t.noTasksFiltered}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredTasks.map((task) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    onClick={() => onTaskClick && onTaskClick(task.id)}
                                    onDelete={deleteTask}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
