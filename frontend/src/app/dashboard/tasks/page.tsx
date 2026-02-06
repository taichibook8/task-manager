'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import * as taskApi from '@/lib/api/tasks';
import { useOnNewTaskShortcut } from '@/hooks/useKeyboardShortcuts';

export default function TasksPage() {
    const router = useRouter();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const { user, isAuthenticated, loadUser } = useAuthStore();
    const { createTask, updateTask, deleteTask, tasks, fetchTasks } = useTaskStore();

    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

    useOnNewTaskShortcut(() => {
        setSelectedTaskId(null);
        setIsTaskModalOpen(true);
    });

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

    if (!isAuthenticated || !user) {
        return (
            <div className="min-h-screen bg-apple-gray-50 dark:bg-apple-gray-900 flex items-center justify-center">
                <div className="text-apple-gray-600 dark:text-apple-gray-400">{t.loading}</div>
            </div>
        );
    }

    const handleTaskClick = (taskId: string) => {
        setSelectedTaskId(taskId);
        setIsTaskModalOpen(true);
    };

    const handleCreateTask = async (data: any) => {
        try {
            await createTask(data);
            setIsTaskModalOpen(false);
            setSelectedTaskId(null);
        } catch (error: any) {
            console.error('Failed to create task:', error);
            alert(error?.error?.message || t.taskCreateFailed);
        }
    };

    const handleUpdateTask = async (data: any) => {
        if (selectedTaskId) {
            try {
                await updateTask(selectedTaskId, data);
                setIsTaskModalOpen(false);
                setSelectedTaskId(null);
            } catch (error: any) {
                console.error('Failed to update task:', error);
                alert(error?.error?.message || t.taskUpdateFailed);
            }
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        try {
            await deleteTask(taskId);
            setIsTaskModalOpen(false);
            setSelectedTaskId(null);
        } catch (error: any) {
            console.error('Failed to delete task:', error);
            alert(error?.error?.message || t.taskDeleteFailed);
        }
    };

    const selectedTask = selectedTaskId ? tasks.find(t => t.id === selectedTaskId) : undefined;

    return (
        <div className="h-screen flex bg-apple-gray-50 dark:bg-apple-gray-900">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto">
                    <div className="max-w-4xl mx-auto px-8 py-8">
                        <div className="mb-6 flex justify-between items-center flex-wrap gap-4">
                            <h2 className="text-3xl font-bold text-apple-gray-900 dark:text-apple-gray-100">{t.taskList}</h2>
                            <div className="flex gap-2">
                                <Button
                                    variant="secondary"
                                    onClick={async () => {
                                        try {
                                            await taskApi.exportTasksCsv();
                                        } catch (e) {
                                            console.error(e);
                                            alert(t.downloadFailed);
                                        }
                                    }}
                                >
                                    {t.downloadTaskList}
                                </Button>
                                <Button
                                    onClick={() => {
                                        setSelectedTaskId(null);
                                        setIsTaskModalOpen(true);
                                    }}
                                    icon={
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                    }
                                >
                                    {t.addTask}
                                </Button>
                            </div>
                        </div>
                        <TaskList onTaskClick={handleTaskClick} />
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
                <TaskForm
                    task={selectedTask}
                    onSubmit={selectedTask ? handleUpdateTask : handleCreateTask}
                    onCancel={() => {
                        setIsTaskModalOpen(false);
                        setSelectedTaskId(null);
                    }}
                    onDelete={selectedTask ? handleDeleteTask : undefined}
                />
            </Modal>
        </div>
    );
}
