'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CalendarView } from '@/components/calendar/CalendarView';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Modal } from '@/components/ui/Modal';
import { useNotification } from '@/hooks/useNotification';
import { useOnNewTaskShortcut } from '@/hooks/useKeyboardShortcuts';

export default function DashboardPage() {
    const router = useRouter();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const { user, isAuthenticated, loadUser } = useAuthStore();
    const { fetchTasks, tasks, createTask, updateTask, deleteTask } = useTaskStore();
    useNotification(tasks, 60000);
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

    // 認証済みになったらタスクを取得（再ログイン・リロード時も確実に取得）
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
            alert(error?.error?.message || t.taskDeleteFailed);
        }
    };

    const selectedTask = selectedTaskId ? tasks.find(t => t.id === selectedTaskId) : undefined;

    return (
        <div className="h-screen flex bg-apple-gray-50 dark:bg-apple-gray-900">
            {/* サイドバー */}
            <Sidebar />

            {/* メインコンテンツ */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />

                <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    <div className="flex-1 flex flex-col min-h-0 px-4 py-4 md:px-6 md:py-6">
                        <CalendarView onTaskClick={handleTaskClick} />
                    </div>
                </main>
            </div>

            {/* タスク編集モーダル（日ビューでタスクをクリックしたとき） */}
            <Modal
                isOpen={isTaskModalOpen}
                onClose={() => {
                    setIsTaskModalOpen(false);
                    setSelectedTaskId(null);
                }}
                title={selectedTask ? t.editTask : t.newTask}
                size="lg"
            >
                {selectedTask ? (
                    <TaskForm
                        task={selectedTask}
                        onSubmit={handleUpdateTask}
                        onCancel={() => {
                            setIsTaskModalOpen(false);
                            setSelectedTaskId(null);
                        }}
                        onDelete={handleDeleteTask}
                    />
                ) : (
                    <TaskForm
                        onSubmit={handleCreateTask}
                        onCancel={() => {
                            setIsTaskModalOpen(false);
                            setSelectedTaskId(null);
                        }}
                    />
                )}
            </Modal>
        </div>
    );
}
