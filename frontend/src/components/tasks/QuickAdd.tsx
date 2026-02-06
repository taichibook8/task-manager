'use client';

import React, { useState } from 'react';
import { useTaskStore } from '@/lib/stores/taskStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { parseNaturalLanguageInput } from '@/lib/utils/naturalLanguageDate';

interface QuickAddProps {
    placeholder?: string;
    onTaskCreated?: () => void;
}

export function QuickAdd({ placeholder, onTaskCreated }: QuickAddProps) {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const resolvedPlaceholder = placeholder ?? t.quickAddPlaceholder;
    const [title, setTitle] = useState('');
    const { createTask } = useTaskStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const t = title.trim();
        if (!t) return;
        try {
            const parsed = parseNaturalLanguageInput(t);
            const payload: Parameters<typeof createTask>[0] = {
                title: parsed.title || t,
            };
            if (parsed.dueDate) {
                payload.dueDate = parsed.dueDate.toISOString();
                payload.startDate = parsed.startDate?.toISOString() ?? parsed.dueDate.toISOString();
            }
            if (parsed.startTime) payload.startTime = parsed.startTime;
            if (parsed.endTime) payload.endTime = parsed.endTime;
            await createTask(payload);
            setTitle('');
            onTaskCreated?.();
        } catch (e) {
            console.error('Quick add failed', e);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2 flex-1 max-w-md">
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={resolvedPlaceholder}
                className="flex-1 px-4 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
            />
            <button
                type="submit"
                disabled={!title.trim()}
                className="px-4 py-2 bg-apple-blue text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {t.add}
            </button>
        </form>
    );
}
