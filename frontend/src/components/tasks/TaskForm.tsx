'use client';

import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, Priority, Subtask, Milestone } from '@/lib/types';
import { Button } from '../ui/Button';
import { ConfirmModal } from '../ui/ConfirmModal';
import { useCategoryStore } from '@/lib/stores/categoryStore';
import { useTagStore } from '@/lib/stores/tagStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations, interpolate } from '@/lib/i18n/translations';
import * as subtaskApi from '@/lib/api/subtasks';
import * as milestoneApi from '@/lib/api/milestones';

interface TaskFormProps {
    task?: Task;
    onSubmit: (data: any) => void;
    onCancel: () => void;
    onDelete?: (taskId: string) => void;
    isLoading?: boolean;
}

const PRESET_COLORS = [
    '#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#5856D6', '#FF2D55', '#00C7BE',
];


export function TaskForm({ task, onSubmit, onCancel, onDelete, isLoading = false }: TaskFormProps) {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const statusOptions = [
        { value: 'TODO' as const, label: t.statusTodo },
        { value: 'IN_PROGRESS' as const, label: t.statusInProgress },
        { value: 'COMPLETED' as const, label: t.statusCompleted },
        { value: 'CANCELLED' as const, label: t.statusCancelled },
    ];
    const priorityOptions = [
        { value: 'LOW' as const, label: t.priorityLow },
        { value: 'MEDIUM' as const, label: t.priorityMedium },
        { value: 'HIGH' as const, label: t.priorityHigh },
    ];
    const recurringOptions = [
        { value: '{"frequency":"DAILY","interval":1}', label: t.recurringDaily },
        { value: '{"frequency":"WEEKLY","interval":1}', label: t.recurringWeekly },
        { value: '{"frequency":"MONTHLY","interval":1}', label: t.recurringMonthly },
        { value: '{"frequency":"YEARLY","interval":1}', label: t.recurringYearly },
    ];
    const reminderOptions = [
        { value: '', label: t.reminderNone },
        { value: '0', label: t.reminderOnTime },
        { value: '15', label: t.reminder15m },
        { value: '30', label: t.reminder30m },
        { value: '60', label: t.reminder1h },
        { value: '1440', label: t.reminder1d },
        { value: '2880', label: t.reminder2d },
    ];
    const { categories, fetchCategories } = useCategoryStore();
    const { tags, fetchTags } = useTagStore();

    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [status, setStatus] = useState<TaskStatus>(task?.status ?? TaskStatus.TODO);
    const [priority, setPriority] = useState<Priority>(task?.priority ?? Priority.MEDIUM);
    const [progress, setProgress] = useState(task?.progress || 0);
    const [color, setColor] = useState<string>(task?.color || PRESET_COLORS[0]);
    const [categoryId, setCategoryId] = useState<string>(task?.categoryId || '');
    const [tagIds, setTagIds] = useState<string[]>(
        task?.tags?.map((t) => t.tag.id) || []
    );
    const [startDate, setStartDate] = useState(task?.startDate ? task.startDate.substring(0, 10) : '');
    const [dueDate, setDueDate] = useState(task?.dueDate ? task.dueDate.substring(0, 10) : '');
    const [endDate, setEndDate] = useState(task?.endDate ? task.endDate.substring(0, 10) : '');
    const [startTime, setStartTime] = useState<string>(task?.startTime ?? '');
    const [endTime, setEndTime] = useState<string>(task?.endTime ?? '');
    const [isRecurring, setIsRecurring] = useState(task?.isRecurring || false);
    const [recurringRule, setRecurringRule] = useState(task?.recurringRule || '');
    const [reminderMinutes, setReminderMinutes] = useState<string>(
        task?.reminderMinutes !== undefined ? String(task.reminderMinutes) : ''
    );
    const [notifyWhenNearby, setNotifyWhenNearby] = useState<boolean>(!!task?.notifyWhenNearby);
    const [locationLabel, setLocationLabel] = useState<string>(task?.locationLabel || '');
    const [latitude, setLatitude] = useState<number | undefined>(task?.latitude);
    const [longitude, setLongitude] = useState<number | undefined>(task?.longitude);
    const [locationError, setLocationError] = useState<string>('');
    const [isGettingLocation, setIsGettingLocation] = useState(false);

    const [subtasks, setSubtasks] = useState<Subtask[]>(task?.subtasks || []);
    const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
    const [milestones, setMilestones] = useState<Milestone[]>(task?.milestones || []);
    const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
    const [newMilestoneDate, setNewMilestoneDate] = useState('');

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchCategories();
        fetchTags();
    }, [fetchCategories, fetchTags]);

    useEffect(() => {
        if (task) {
            setSubtasks(task.subtasks || []);
            setMilestones(task.milestones || []);
        }
        // task?.id のみ依存: 編集対象が変わったときだけフォームを同期
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [task?.id]);

    const handleConfirmDelete = async () => {
        if (!task || !onDelete) return;
        setIsDeleting(true);
        try {
            await onDelete(task.id);
            setShowDeleteConfirm(false);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const progressNum = typeof progress === 'number' && !Number.isNaN(progress) ? Math.max(0, Math.min(100, progress)) : 0;
        const reminderNum = reminderMinutes && reminderMinutes.trim() !== ''
            ? parseInt(reminderMinutes, 10)
            : undefined;

        const data: Record<string, unknown> = {
            title,
            description: description || undefined,
            status,
            priority,
            progress: progressNum,
            color: color || undefined,
            categoryId: categoryId || undefined,
            tagIds: tagIds.length > 0 ? tagIds : undefined,
            startDate: startDate && startDate.trim() !== '' ? new Date(startDate + 'T00:00:00').toISOString() : undefined,
            dueDate: dueDate && dueDate.trim() !== '' ? new Date(dueDate + 'T00:00:00').toISOString() : undefined,
            endDate: endDate && endDate.trim() !== '' ? new Date(endDate + 'T00:00:00').toISOString() : undefined,
            startTime: startTime.trim() ? startTime.trim() : undefined,
            endTime: endTime.trim() ? endTime.trim() : undefined,
            isRecurring,
            recurringRule: isRecurring && recurringRule ? recurringRule : undefined,
            reminderMinutes: reminderNum !== undefined && !Number.isNaN(reminderNum) ? reminderNum : undefined,
            notifyWhenNearby: notifyWhenNearby ? true : undefined,
            locationLabel: notifyWhenNearby && locationLabel ? locationLabel : undefined,
            latitude: notifyWhenNearby && latitude != null ? latitude : undefined,
            longitude: notifyWhenNearby && longitude != null ? longitude : undefined,
        };

        // null/undefined を除去（API が "Expected number, received null" を返すのを防ぐ）
        const cleaned = Object.fromEntries(
            Object.entries(data).filter(([, v]) => v != null)
        ) as Parameters<typeof onSubmit>[0];

        onSubmit(cleaned);
    };

    const handleAddSubtask = async () => {
        if (!newSubtaskTitle.trim() || !task) return;
        try {
            const created = await subtaskApi.createSubtask(task.id, { title: newSubtaskTitle.trim() });
            setSubtasks((prev) => [...prev, created]);
            setNewSubtaskTitle('');
        } catch (e) {
            console.error('Failed to add subtask', e);
        }
    };

    const handleToggleSubtask = async (subtask: Subtask) => {
        if (!task) return;
        try {
            const updated = await subtaskApi.updateSubtask(subtask.id, task.id, { completed: !subtask.completed });
            setSubtasks((prev) => prev.map((s) => (s.id === subtask.id ? updated : s)));
        } catch (e) {
            console.error('Failed to toggle subtask', e);
        }
    };

    const handleDeleteSubtask = async (subtask: Subtask) => {
        if (!task) return;
        try {
            await subtaskApi.deleteSubtask(subtask.id, task.id);
            setSubtasks((prev) => prev.filter((s) => s.id !== subtask.id));
        } catch (e) {
            console.error('Failed to delete subtask', e);
        }
    };

    const handleAddMilestone = async () => {
        if (!newMilestoneTitle.trim() || !newMilestoneDate || !task) return;
        try {
            const created = await milestoneApi.createMilestone(task.id, {
                title: newMilestoneTitle.trim(),
                date: new Date(newMilestoneDate + 'T00:00:00').toISOString(),
            });
            setMilestones((prev) => [...prev, created]);
            setNewMilestoneTitle('');
            setNewMilestoneDate('');
        } catch (e) {
            console.error('Failed to add milestone', e);
        }
    };

    const handleToggleMilestone = async (milestone: Milestone) => {
        if (!task) return;
        try {
            const updated = await milestoneApi.updateMilestone(milestone.id, task.id, { completed: !milestone.completed });
            setMilestones((prev) => prev.map((m) => (m.id === milestone.id ? updated : m)));
        } catch (e) {
            console.error('Failed to toggle milestone', e);
        }
    };

    const handleDeleteMilestone = async (milestone: Milestone) => {
        if (!task) return;
        try {
            await milestoneApi.deleteMilestone(milestone.id, task.id);
            setMilestones((prev) => prev.filter((m) => m.id !== milestone.id));
        } catch (e) {
            console.error('Failed to delete milestone', e);
        }
    };

    const toggleTag = (tagId: string) => {
        setTagIds((prev) =>
            prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
        );
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                    {t.title} <span className="text-apple-red">*</span>
                </label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent placeholder:dark:text-apple-gray-400"
                    placeholder={t.titlePlaceholder}
                />
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                    {t.description}
                </label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent resize-none placeholder:dark:text-apple-gray-400"
                    placeholder={t.descriptionPlaceholder}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.category}</label>
                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue"
                >
                    <option value="">{t.none}</option>
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.tags}</label>
                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleTag(tag.id)}
                            className={`px-3 py-1.5 rounded-xl text-sm transition-all ${
                                tagIds.includes(tag.id)
                                    ? 'ring-2 ring-apple-blue'
                                    : 'bg-apple-gray-100 hover:bg-apple-gray-200 dark:bg-apple-gray-700 dark:hover:bg-apple-gray-600 dark:text-apple-gray-100'
                            }`}
                            style={{
                                backgroundColor: tagIds.includes(tag.id) ? tag.color + '40' : undefined,
                                borderColor: tagIds.includes(tag.id) ? tag.color : undefined,
                            }}
                        >
                            {tag.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.status}
                    </label>
                    <select
                        id="status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as TaskStatus)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    >
                        {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.priority}
                    </label>
                    <select
                        id="priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Priority)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    >
                        {priorityOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.color}</label>
                <div className="flex flex-wrap gap-2">
                    {PRESET_COLORS.map((presetColor) => (
                        <button
                            key={presetColor}
                            type="button"
                            onClick={() => setColor(presetColor)}
                            className={`w-10 h-10 rounded-xl border-2 transition-all ${
                                color === presetColor ? 'border-apple-gray-900 ring-2 ring-apple-blue' : 'border-apple-gray-200 hover:border-apple-gray-400'
                            }`}
                            style={{ backgroundColor: presetColor }}
                            title={presetColor}
                        />
                    ))}
                </div>
            </div>

            <div>
                <label htmlFor="progress" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                    {t.progress}: {progress}%
                </label>
                <input
                    id="progress"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full"
                />
                <div className="w-full bg-apple-gray-200 dark:bg-apple-gray-600 rounded-full h-2 mt-2">
                    <div
                        className="bg-apple-blue rounded-full h-2 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.startDate}
                    </label>
                    <input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    />
                </div>
                <div>
                    <label htmlFor="dueDate" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.dueDate}
                    </label>
                    <input
                        id="dueDate"
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    />
                </div>
                <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.endDate}
                    </label>
                    <input
                        id="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="startTime" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.startTime}
                    </label>
                    <input
                        id="startTime"
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    />
                    <p className="text-xs text-apple-gray-500 dark:text-apple-gray-400 mt-1">{t.allDayHint}</p>
                </div>
                <div>
                    <label htmlFor="endTime" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">
                        {t.endTime}
                    </label>
                    <input
                        id="endTime"
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={isRecurring}
                        onChange={(e) => setIsRecurring(e.target.checked)}
                        className="rounded border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700"
                    />
                    <span className="text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200">{t.recurring}</span>
                </label>
                {isRecurring && (
                    <select
                        value={recurringRule}
                        onChange={(e) => setRecurringRule(e.target.value)}
                        className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                    >
                        {recurringOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.reminder}</label>
                <select
                    value={reminderMinutes}
                    onChange={(e) => setReminderMinutes(e.target.value)}
                    className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                >
                    {reminderOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* 場所でリマインダー */}
            <div className="space-y-2">
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={notifyWhenNearby}
                        onChange={(e) => {
                            setNotifyWhenNearby(e.target.checked);
                            if (!e.target.checked) setLocationError('');
                        }}
                        className="rounded border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700"
                    />
                    <span className="text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200">{t.locationReminder}</span>
                </label>
                {notifyWhenNearby && (
                    <div className="space-y-2 pl-6">
                        <input
                            type="text"
                            value={locationLabel}
                            onChange={(e) => setLocationLabel(e.target.value)}
                            placeholder={t.locationLabelPlaceholder}
                            className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                        />
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    setLocationError('');
                                    setIsGettingLocation(true);
                                    if (typeof navigator !== 'undefined' && navigator.geolocation) {
                                        navigator.geolocation.getCurrentPosition(
                                            (pos) => {
                                                setLatitude(pos.coords.latitude);
                                                setLongitude(pos.coords.longitude);
                                                setIsGettingLocation(false);
                                            },
                                            () => {
                                                setLocationError(t.locationError);
                                                setIsGettingLocation(false);
                                            },
                                            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
                                        );
                                    } else {
                                        setLocationError(t.locationUnavailable);
                                        setIsGettingLocation(false);
                                    }
                                }}
                                disabled={isGettingLocation}
                            >
                                {isGettingLocation ? t.gettingLocation : t.getLocation}
                            </Button>
                            {latitude != null && longitude != null && (
                                <span className="text-sm text-apple-gray-600 dark:text-apple-gray-400">
                                    ({latitude.toFixed(5)}, {longitude.toFixed(5)})
                                </span>
                            )}
                        </div>
                        {locationError && <p className="text-sm text-apple-red">{locationError}</p>}
                    </div>
                )}
            </div>

            {task && (
                <div>
                    <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.subtasks}</label>
                    <div className="space-y-2">
                        {subtasks.map((st) => (
                            <div key={st.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={st.completed}
                                    onChange={() => handleToggleSubtask(st)}
                                    className="rounded"
                                />
                                <span className={`flex-1 ${st.completed ? 'line-through text-apple-gray-500 dark:text-apple-gray-400' : ''}`}>
                                    {st.title}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteSubtask(st)}
                                    className="text-apple-red hover:bg-apple-red/10 p-1 rounded"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newSubtaskTitle}
                                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSubtask())}
                                placeholder={t.addSubtask}
                                className="flex-1 px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl text-sm"
                            />
                            <Button type="button" variant="ghost" onClick={handleAddSubtask} disabled={!newSubtaskTitle.trim()}>
                                {t.add}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {task && (
                <div>
                    <label className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-200 mb-2">{t.milestones}</label>
                    <div className="space-y-2">
                        {milestones.map((ms) => (
                            <div key={ms.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={ms.completed}
                                    onChange={() => handleToggleMilestone(ms)}
                                    className="rounded border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700"
                                />
                                <span className={`flex-1 ${ms.completed ? 'line-through text-apple-gray-500' : ''}`}>
                                    {ms.title} ({new Date(ms.date).toLocaleDateString(locale === 'en' ? 'en-US' : 'ja-JP')})
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteMilestone(ms)}
                                    className="text-apple-red hover:bg-apple-red/10 p-1 rounded"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                        <div className="flex gap-2 flex-wrap">
                            <input
                                type="text"
                                value={newMilestoneTitle}
                                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                                placeholder={t.milestoneTitlePlaceholder}
                                className="flex-1 min-w-[120px] px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-xl text-sm"
                            />
                            <input
                                type="date"
                                value={newMilestoneDate}
                                onChange={(e) => setNewMilestoneDate(e.target.value)}
                                className="px-3 py-2 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 rounded-xl text-sm"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={handleAddMilestone}
                                disabled={!newMilestoneTitle.trim() || !newMilestoneDate}
                            >
                                {t.add}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* ボタン */}
            <div className="flex justify-between items-center gap-3 pt-4">
                <div>
                    {task && onDelete && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setShowDeleteConfirm(true)}
                            disabled={isLoading}
                            className="text-apple-red hover:bg-apple-red/10"
                        >
                            {t.delete}
                        </Button>
                    )}
                </div>
                <div className="flex gap-3">
                    <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>
                        {t.cancel}
                    </Button>
                    <Button type="submit" variant="primary" isLoading={isLoading}>
                        {task ? t.update : t.create}
                    </Button>
                </div>
            </div>

            {task && onDelete && (
                <ConfirmModal
                    isOpen={showDeleteConfirm}
                    onClose={() => setShowDeleteConfirm(false)}
                    onConfirm={handleConfirmDelete}
                    title={t.confirmDelete}
                    message={interpolate(t.confirmDeleteTask, { title: task.title })}
                    confirmLabel={t.delete}
                    cancelLabel={t.cancel}
                    variant="danger"
                    isLoading={isDeleting}
                />
            )}
        </form>
    );
}
