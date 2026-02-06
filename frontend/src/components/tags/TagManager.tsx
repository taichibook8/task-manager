'use client';

import React, { useState, useEffect } from 'react';
import { useTagStore } from '@/lib/stores/tagStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { Button } from '../ui/Button';

const PRESET_COLORS = [
    '#6B7280', // Gray
    '#EF4444', // Red
    '#F59E0B', // Amber
    '#10B981', // Green
    '#3B82F6', // Blue
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#14B8A6', // Teal
];

export function TagManager() {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const { tags, fetchTags, createTag, deleteTag, isLoading, error } = useTagStore();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [name, setName] = useState('');
    const [color, setColor] = useState(PRESET_COLORS[0]);

    useEffect(() => {
        fetchTags();
    }, [fetchTags]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await createTag({ name, color });
            resetForm();
        } catch (err) {
            // エラーはstoreで管理
        }
    };

    const handleDelete = async (tagId: string) => {
        if (confirm(t.confirmDeleteTag)) {
            await deleteTag(tagId);
        }
    };

    const resetForm = () => {
        setIsFormOpen(false);
        setName('');
        setColor(PRESET_COLORS[0]);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-apple-gray-900 dark:text-apple-gray-100">{t.tagManage}</h2>
                {!isFormOpen && (
                    <Button onClick={() => setIsFormOpen(true)} icon={<span>+</span>}>
                        {t.addTag}
                    </Button>
                )}
            </div>

            {error && (
                <div className="bg-apple-red/10 border border-apple-red text-apple-red px-4 py-3 rounded-apple">
                    {error}
                </div>
            )}

            {/* フォーム */}
            {isFormOpen && (
                <div className="bg-white dark:bg-apple-gray-700/50 rounded-apple-lg shadow-apple p-6 dark:border dark:border-apple-gray-600">
                    <h3 className="text-lg font-semibold mb-4 text-apple-gray-900 dark:text-apple-gray-100">{t.newTag}</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                                {t.tagName}
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-apple focus:outline-none focus:ring-2 focus:ring-apple-blue"
                                placeholder={t.tagNamePlaceholder}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                                {t.colorLabel}
                            </label>
                            <div className="grid grid-cols-4 gap-2">
                                {PRESET_COLORS.map((presetColor) => (
                                    <button
                                        key={presetColor}
                                        type="button"
                                        onClick={() => setColor(presetColor)}
                                        className={`h-10 rounded-apple border-2 transition-all ${color === presetColor
                                                ? 'border-apple-gray-900 scale-110'
                                                : 'border-apple-gray-300 hover:scale-105'
                                            }`}
                                        style={{ backgroundColor: presetColor }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Button type="button" variant="ghost" onClick={resetForm}>
                                {t.cancel}
                            </Button>
                            <Button type="submit" isLoading={isLoading}>
                                {t.create}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {/* タグ一覧 */}
            <div className="flex flex-wrap gap-3">
                {tags.map((tag) => (
                    <div
                        key={tag.id}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white dark:bg-apple-gray-700 dark:text-apple-gray-100 shadow-apple hover:shadow-apple-lg transition-shadow dark:border dark:border-apple-gray-600"
                        style={{ borderLeft: `4px solid ${tag.color}` }}
                    >
                        <span className="text-apple-gray-900 dark:text-apple-gray-100">{tag.name}</span>
                        <span className="text-apple-gray-500 dark:text-apple-gray-400 text-xs">
                            ({tag._count?.tasks || 0})
                        </span>
                        <button
                            onClick={() => handleDelete(tag.id)}
                            className="ml-2 text-apple-red hover:bg-apple-red/10 rounded-full p-1 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                ))}

                {tags.length === 0 && !isLoading && (
                    <div className="w-full text-center py-12 text-apple-gray-600 dark:text-apple-gray-400">
                        {t.noTags}
                    </div>
                )}
            </div>
        </div>
    );
}
