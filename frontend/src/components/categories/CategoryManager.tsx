'use client';

import React, { useState, useEffect } from 'react';
import { useCategoryStore } from '@/lib/stores/categoryStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { Button } from '../ui/Button';

const PRESET_COLORS = [
    '#007AFF', // Apple Blue
    '#34C759', // Apple Green
    '#FF9500', // Apple Orange
    '#FF3B30', // Apple Red
    '#AF52DE', // Apple Purple
    '#5856D6', // Indigo
    '#FF2D55', // Pink
    '#00C7BE', // Teal
];

const PRESET_ICONS = ['📁', '💼', '🏠', '🎯', '💡', '🎨', '📊', '🔧', '📚', '🎓', '💰', '🎮'];

export function CategoryManager() {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const { categories, fetchCategories, createCategory, updateCategory, deleteCategory, isLoading, error } = useCategoryStore();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [color, setColor] = useState(PRESET_COLORS[0]);
    const [icon, setIcon] = useState(PRESET_ICONS[0]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingId) {
                await updateCategory(editingId, { name, color, icon });
            } else {
                await createCategory({ name, color, icon });
            }
            resetForm();
        } catch (err) {
            // エラーはstoreで管理
        }
    };

    const handleEdit = (categoryId: string) => {
        const category = categories.find((c) => c.id === categoryId);
        if (category) {
            setEditingId(categoryId);
            setName(category.name);
            setColor(category.color);
            setIcon(category.icon || PRESET_ICONS[0]);
            setIsFormOpen(true);
        }
    };

    const handleDelete = async (categoryId: string) => {
        if (confirm(t.confirmDeleteCategory)) {
            await deleteCategory(categoryId);
        }
    };

    const resetForm = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setName('');
        setColor(PRESET_COLORS[0]);
        setIcon(PRESET_ICONS[0]);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-apple-gray-900 dark:text-apple-gray-100">{t.categoryManage}</h2>
                {!isFormOpen && (
                    <Button onClick={() => setIsFormOpen(true)} icon={<span>+</span>}>
                        {t.addCategory}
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
                    <h3 className="text-lg font-semibold mb-4 text-apple-gray-900 dark:text-apple-gray-100">
                        {editingId ? t.editCategory : t.newCategory}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-apple-gray-700 mb-2">
                                {t.categoryName}
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="w-full px-4 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-apple focus:outline-none focus:ring-2 focus:ring-apple-blue"
                                placeholder={t.categoryNamePlaceholder}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                                {t.icon}
                            </label>
                            <div className="grid grid-cols-6 gap-2">
                                {PRESET_ICONS.map((presetIcon) => (
                                    <button
                                        key={presetIcon}
                                        type="button"
                                        onClick={() => setIcon(presetIcon)}
                                        className={`p-3 text-2xl rounded-apple border-2 transition-colors ${icon === presetIcon
                                                ? 'border-apple-blue bg-apple-blue/10'
                                                : 'border-apple-gray-300 hover:border-apple-blue/50'
                                            }`}
                                    >
                                        {presetIcon}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-apple-gray-700 mb-2">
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
                                {editingId ? t.update : t.create}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {/* カテゴリ一覧 */}
            <div className="grid gap-3">
                {categories.map((category) => (
                    <div
                        key={category.id}
                        className="bg-white dark:bg-apple-gray-700/50 rounded-apple-lg shadow-apple p-4 dark:border dark:border-apple-gray-600 flex items-center justify-between hover:shadow-apple-lg transition-shadow"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                                style={{ backgroundColor: category.color + '20' }}
                            >
                                {category.icon}
                            </div>
                            <div>
                                <h3 className="font-semibold text-apple-gray-900 dark:text-apple-gray-100">{category.name}</h3>
                                <p className="text-sm text-apple-gray-600 dark:text-apple-gray-400">
                                    {category._count?.tasks || 0} {t.tasksCount}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleEdit(category.id)}
                                className="px-3 py-1.5 text-sm text-apple-blue hover:bg-apple-blue/10 rounded-apple transition-colors"
                            >
                                {t.edit}
                            </button>
                            <button
                                onClick={() => handleDelete(category.id)}
                                className="px-3 py-1.5 text-sm text-apple-red hover:bg-apple-red/10 rounded-apple transition-colors"
                            >
                                {t.delete}
                            </button>
                        </div>
                    </div>
                ))}

                {categories.length === 0 && !isLoading && (
                    <div className="text-center py-12 text-apple-gray-600 dark:text-apple-gray-400">
                        {t.noCategories}
                    </div>
                )}
            </div>
        </div>
    );
}
