'use client';

import React, { useState } from 'react';
import { Task } from '@/lib/types';
import { Badge } from '../ui/Badge';
import { formatMonthDay } from '@/lib/utils/calendar';
import { ConfirmModal } from '../ui/ConfirmModal';

interface TaskCardProps {
    task: Task;
    onClick?: () => void;
    onDelete?: (taskId: string) => void;
}

const statusLabels = {
    TODO: '未着手',
    IN_PROGRESS: '進行中',
    COMPLETED: '完了',
    CANCELLED: 'キャンセル',
};

const priorityLabels = {
    LOW: '低',
    MEDIUM: '中',
    HIGH: '高',
};

export function TaskCard({ task, onClick, onDelete }: TaskCardProps) {
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onDelete) setIsConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!onDelete) return;
        setIsDeleting(true);
        try {
            await onDelete(task.id);
            setIsConfirmOpen(false);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
        <div
            onClick={onClick}
            className="bg-white dark:bg-apple-gray-900 rounded-apple-xl shadow-apple p-4 dark:shadow-none dark:border dark:border-apple-gray-700 hover:shadow-apple-lg transition-all duration-200 cursor-pointer border border-transparent hover:border-apple-blue/30 dark:hover:border-apple-blue/50"
        >
            {/* ヘッダー */}
            <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-apple-gray-900 dark:text-apple-gray-100 flex-1">{task.title}</h3>
                <div className="flex items-center gap-2">
                    {onDelete && (
                        <button
                            type="button"
                            onClick={handleDeleteClick}
                            className="p-1.5 rounded-xl text-apple-gray-400 hover:text-apple-red hover:bg-apple-red/10 transition-colors"
                            title="削除"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    )}
                    <Badge variant="priority" priority={task.priority}>
                        {priorityLabels[task.priority]}
                    </Badge>
                </div>
            </div>

            {/* 説明 */}
            {task.description && (
                <p className="text-sm text-apple-gray-600 dark:text-apple-gray-400 mb-3 line-clamp-2">
                    {task.description}
                </p>
            )}

            {/* 進捗バー */}
            {task.progress !== undefined && task.progress > 0 && (
                <div className="mb-3">
                    <div className="flex justify-between text-xs text-apple-gray-600 mb-1">
                        <span>進捗</span>
                        <span>{task.progress}%</span>
                    </div>
                    <div className="w-full bg-apple-gray-200 rounded-full h-2">
                        <div
                            className="bg-apple-blue rounded-full h-2 transition-all duration-300"
                            style={{ width: `${task.progress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* フッター */}
            <div className="flex items-center justify-between">
                <Badge variant="status" status={task.status}>
                    {statusLabels[task.status]}
                </Badge>

                {task.dueDate && (
                    <span className="text-xs text-apple-gray-500">
                        期限: {formatMonthDay(new Date(task.dueDate))}
                    </span>
                )}
            </div>

            {/* カテゴリ */}
            {task.category && (
                <div className="mt-2 flex items-center gap-2">
                    <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: task.category.color }}
                    />
                    <span className="text-xs text-apple-gray-600">{task.category.name}</span>
                </div>
            )}
        </div>

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="削除の確認"
                message={`「${task.title}」を削除しますか？`}
                confirmLabel="削除"
                cancelLabel="キャンセル"
                variant="danger"
                isLoading={isDeleting}
            />
        </>
    );
}
