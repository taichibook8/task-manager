'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Modal } from '@/components/ui/Modal';
import { parseISO, startOfDay, endOfDay } from 'date-fns';
import { Task } from '@/lib/types';

export default function TodayPage() {
    const router = useRouter();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const { user, isAuthenticated, loadUser } = useAuthStore();
    const { tasks, fetchTasks, updateTask, deleteTask } = useTaskStore();
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated && user) {
            fetchTasks();
        }
    }, [isAuthenticated, user, fetchTasks]);

    const todayTasks = useMemo(() => {
        const todayEnd = endOfDay(new Date());
        const safeTasks = Array.isArray(tasks) ? tasks : [];
        return safeTasks
            .filter((task: Task) => {
                if (task.status === 'COMPLETED' || task.status === 'CANCELLED') return false;
                const due = task.dueDate ?? task.endDate;
                if (!due) return false;
                const dueDate = parseISO(due);
                return dueDate <= todayEnd;
            })
            .sort((a: Task, b: Task) => {
                const da = a.dueDate ?? a.endDate ?? '';
                const db = b.dueDate ?? b.endDate ?? '';
                if (!da) return 1;
                if (!db) return -1;
                return parseISO(da).getTime() - parseISO(db).getTime();
            });
    }, [tasks]);

    const handleTaskClick = (taskId: string) => {
        setSelectedTaskId(taskId);
        setIsTaskModalOpen(true);
    };

    const handleUpdateTask = async (data: Parameters<typeof updateTask>[1]) => {
        if (selectedTaskId) {
            try {
                await updateTask(selectedTaskId, data);
                setIsTaskModalOpen(false);
                setSelectedTaskId(null);
            } catch (err: unknown) {
                const e = err as { error?: { message?: string } };
                alert(e?.error?.message ?? t.taskUpdateFailed);
            }
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        try {
            await deleteTask(taskId);
            setIsTaskModalOpen(false);
            setSelectedTaskId(null);
        } catch (err: unknown) {
            const e = err as { error?: { message?: string } };
            alert(e?.error?.message ?? t.taskDeleteFailed);
        }
    };

    const selectedTask = selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) : undefined;

    if (!isAuthenticated || !user) {
        return (
            <div className="min-h-screen bg-apple-gray-50 dark:bg-apple-gray-900 flex items-center justify-center">
                <div className="text-apple-gray-600 dark:text-apple-gray-400">{t.loading}</div>
            </div>
        );
    }

    return (
        <div className="h-screen flex bg-apple-gray-50 dark:bg-apple-gray-900">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto">
                    <div className="max-w-4xl mx-auto px-8 py-8">
                        <h2 className="text-3xl font-bold text-apple-gray-900 dark:text-apple-gray-100 mb-6">{t.todayTasks}</h2>
                        <p className="text-apple-gray-600 dark:text-apple-gray-400 mb-4">
                            {t.todayTasksDesc}
                        </p>
                        {todayTasks.length === 0 ? (
                            <p className="text-apple-gray-500 dark:text-apple-gray-400">{t.noTasksToday}</p>
                        ) : (
                            <div className="space-y-3">
                                {todayTasks.map((task) => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onClick={() => handleTaskClick(task.id)}
                                        onDelete={deleteTask}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Modal
                isOpen={isTaskModalOpen}
                onClose={() => {
                    setIsTaskModalOpen(false);
                    setSelectedTaskId(null);
                }}
                title={selectedTask ? t.editTask : t.newTask}
                size="lg"
            >
                {selectedTask && (
                    <TaskForm
                        task={selectedTask}
                        onSubmit={handleUpdateTask}
                        onCancel={() => {
                            setIsTaskModalOpen(false);
                            setSelectedTaskId(null);
                        }}
                        onDelete={handleDeleteTask}
                    />
                )}
            </Modal>
        </div>
    );
}
