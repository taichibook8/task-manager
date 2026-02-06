'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations, interpolate } from '@/lib/i18n/translations';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import * as templateApi from '@/lib/api/templates';
import { TaskTemplate, TaskTemplateItem, Priority } from '@/lib/types';

export default function TemplatesPage() {
    const router = useRouter();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const priorityLabels: Record<Priority, string> = {
        LOW: t.priorityLow,
        MEDIUM: t.priorityMedium,
        HIGH: t.priorityHigh,
    };
    const { user, isAuthenticated, loadUser } = useAuthStore();
    const { fetchTasks } = useTaskStore();
    const [templates, setTemplates] = useState<TaskTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState<string | null>(null);
    const [createName, setCreateName] = useState('');
    const [createItems, setCreateItems] = useState<{ title: string; description: string; priority: Priority }[]>([
        { title: '', description: '', priority: Priority.MEDIUM },
    ]);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    useEffect(() => {
        if (!isAuthenticated) router.push('/login');
    }, [isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated && user) {
            templateApi
                .getTemplates()
                .then(setTemplates)
                .catch(() => setTemplates([]))
                .finally(() => setLoading(false));
        }
    }, [isAuthenticated, user]);

    const handleCreateTemplate = async () => {
        const name = createName.trim();
        const items = createItems.filter((i) => i.title.trim()).map((i) => ({ title: i.title.trim(), description: i.description.trim() || undefined, priority: i.priority }));
        if (!name || items.length === 0) {
            alert(t.templateValidation);
            return;
        }
        try {
            const created = await templateApi.createTemplate({ name, items });
            setTemplates((prev) => [...prev, created]);
            setIsCreateOpen(false);
            setCreateName('');
            setCreateItems([{ title: '', description: '', priority: Priority.MEDIUM }]);
        } catch (e: unknown) {
            const err = e as { error?: { message?: string } };
            alert(err?.error?.message ?? t.templateCreateFailed);
        }
    };

    const handleDeleteTemplate = async (id: string) => {
        try {
            await templateApi.deleteTemplate(id);
            setTemplates((prev) => prev.filter((t) => t.id !== id));
            setIsDeleteOpen(null);
        } catch (e: unknown) {
            const err = e as { error?: { message?: string } };
            alert(err?.error?.message ?? t.templateDeleteFailed);
        }
    };

    const handleCreateTasksFromTemplate = async (templateId: string) => {
        try {
            await templateApi.createTasksFromTemplate(templateId);
            await fetchTasks();
            alert(t.tasksCreated);
        } catch (e: unknown) {
            const err = e as { error?: { message?: string } };
            alert(err?.error?.message ?? t.taskCreateFailed);
        }
    };

    const addCreateItem = () => {
        setCreateItems((prev) => [...prev, { title: '', description: '', priority: Priority.MEDIUM }]);
    };

    const removeCreateItem = (index: number) => {
        setCreateItems((prev) => prev.filter((_, i) => i !== index));
    };

    const updateCreateItem = (index: number, field: 'title' | 'description' | 'priority', value: string) => {
        setCreateItems((prev) =>
            prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        );
    };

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
                        <div className="mb-6 flex justify-between items-center">
                            <h2 className="text-3xl font-bold text-apple-gray-900 dark:text-apple-gray-100">{t.templates}</h2>
                            <Button
                                onClick={() => setIsCreateOpen(true)}
                                icon={
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                }
                            >
                                {t.createTemplate}
                            </Button>
                        </div>
                        <p className="text-apple-gray-600 dark:text-apple-gray-400 mb-6">
                            {t.templatesDesc}
                        </p>
                        {loading ? (
                            <p className="text-apple-gray-500 dark:text-apple-gray-400">{t.loading}</p>
                        ) : templates.length === 0 ? (
                            <p className="text-apple-gray-500 dark:text-apple-gray-400">{t.noTemplates}</p>
                        ) : (
                            <div className="space-y-4">
                                {templates.map((tmpl) => (
                                    <div
                                        key={tmpl.id}
                                        className="bg-white dark:bg-apple-gray-900 rounded-apple-xl shadow-apple p-4 dark:shadow-none dark:border dark:border-apple-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                    >
                                        <div>
                                            <h3 className="font-semibold text-apple-gray-900 dark:text-apple-gray-100">{tmpl.name}</h3>
                                            <ul className="mt-2 text-sm text-apple-gray-600 dark:text-apple-gray-400 list-disc list-inside">
                                                {tmpl.items.slice(0, 5).map((item: TaskTemplateItem) => (
                                                    <li key={item.id}>{item.title}</li>
                                                ))}
                                                {tmpl.items.length > 5 && <li>{interpolate(t.otherCount, { n: tmpl.items.length - 5 })}</li>}
                                            </ul>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <Button
                                                size="sm"
                                                onClick={() => handleCreateTasksFromTemplate(tmpl.id)}
                                            >
                                            {t.createTasksFromTemplate}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="danger"
                                                onClick={() => setIsDeleteOpen(tmpl.id)}
                                            >
                                                {t.delete}
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Modal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                title={t.createTemplate}
                size="md"
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-1">{t.templateName}</label>
                        <input
                            type="text"
                            value={createName}
                            onChange={(e) => setCreateName(e.target.value)}
                            className="w-full px-4 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue"
                            placeholder={t.templateNamePlaceholder}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.items}</label>
                        {createItems.map((item, index) => (
                            <div key={index} className="flex gap-2 mb-2">
                                <input
                                    type="text"
                                    value={item.title}
                                    onChange={(e) => updateCreateItem(index, 'title', e.target.value)}
                                    className="flex-1 px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl text-sm"
                                    placeholder={t.title}
                                />
                                <select
                                    value={item.priority}
                                    onChange={(e) => updateCreateItem(index, 'priority', e.target.value)}
className="px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl text-sm"
                                    >
                                    {(['LOW', 'MEDIUM', 'HIGH'] as const).map((p) => (
                                        <option key={p} value={p}>{priorityLabels[p]}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => removeCreateItem(index)}
                                    className="px-2 text-apple-red hover:bg-apple-red/10 rounded-xl"
                                >
                                    {t.delete}
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={addCreateItem}
                            className="text-sm text-apple-blue hover:underline"
                        >
                            {t.addItem}
                        </button>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>{t.cancel}</Button>
                        <Button onClick={handleCreateTemplate}>{t.create}</Button>
                    </div>
                </div>
            </Modal>

            <ConfirmModal
                isOpen={!!isDeleteOpen}
                onClose={() => setIsDeleteOpen(null)}
                onConfirm={() => { if (isDeleteOpen) void handleDeleteTemplate(isDeleteOpen); }}
                title={t.confirmDelete}
                message={t.confirmDeleteTemplate}
                confirmLabel={t.delete}
                cancelLabel={t.cancel}
                variant="danger"
            />
        </div>
    );
}
