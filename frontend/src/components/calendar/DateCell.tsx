'use client';

import React from 'react';
import { isToday, isSameMonthUtil } from '@/lib/utils/calendar';
import { useCalendarStore } from '@/lib/stores/calendarStore';
import { isTaskStartDate, isTaskDueDate, getTaskAbbreviation } from '@/lib/utils/taskUtils';
import type { Task } from '@/lib/types';

const DRAG_DATA_KEY = 'application/x-task-id';
const MAX_BARS = 8;
const BAR_HEIGHT_NORMAL = 18;
const BAR_HEIGHT_MEDIUM = 14;
const BAR_HEIGHT_COMPACT = 10;

/** セル内レイアウトは親グリッドに合わせる。余白・日付行高さはここで固定（1箇所の定義） */
const CELL_PADDING_Y = '0.25rem'; // py-1
const DATE_ROW_HEIGHT = '1.75rem'; // h-7

type ViewVariant = 'month' | 'week';

interface DateCellProps {
    date: Date;
    currentMonth: Date;
    onClick?: (date: Date) => void;
    tasks?: Task[];
    taskToLane?: Map<string, number>;
    weekLaneCount?: number;
    onTaskDrop?: (taskId: string, targetDate: Date) => void;
    onTaskClick?: (taskId: string) => void;
    /** 月表示: 時間なし。週表示: カテゴリ・タグ付きの箇条書き */
    viewVariant?: ViewVariant;
}

function getTaskColor(task: Task): string {
    return task.color || (
        task.priority === 'HIGH' ? '#FF3B30' :
        task.priority === 'MEDIUM' ? '#FF9500' : '#007AFF'
    );
}

/** その日のタスクの平均進捗率（0〜100）。タスクがなければ null */
function getDayProgressPercent(tasks: Task[]): number | null {
    if (tasks.length === 0) return null;
    const sum = tasks.reduce((acc, t) => acc + (t.progress ?? 0), 0);
    return Math.round(sum / tasks.length);
}

/** 長期タスク用：進捗率で色の濃さを変える opacity（0.2〜1） */
function getProgressOpacity(task: Task): number {
    const p = task.progress ?? 0;
    return Math.min(1, 0.2 + (p / 100) * 0.8);
}

/** hex を rgba に変換（alpha 0〜1） */
function hexToRgba(hex: string, alpha: number): string {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) return hex;
    const r = parseInt(m[1], 16);
    const g = parseInt(m[2], 16);
    const b = parseInt(m[3], 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

export function DateCell({
    date,
    currentMonth,
    onClick,
    tasks = [],
    taskToLane,
    weekLaneCount,
    onTaskDrop,
    onTaskClick,
    viewVariant = 'month',
}: DateCellProps) {
    const { selectedDate } = useCalendarStore();
    const isCurrentMonth = isSameMonthUtil(date, currentMonth);
    const isTodayDate = isToday(date);
    const isSelected = selectedDate && date.getTime() === selectedDate.getTime();

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onClick?.(date);
    };

    const handleDragOver = (e: React.DragEvent) => {
        if (onTaskDrop && e.dataTransfer.types.includes(DRAG_DATA_KEY)) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData(DRAG_DATA_KEY);
        if (taskId && onTaskDrop && isCurrentMonth) {
            onTaskDrop(taskId, date);
        }
    };

    return (
        <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="w-full h-full min-h-0 min-w-0 overflow-hidden"
        >
            <div
                role="button"
                tabIndex={0}
                onClick={handleClick}
                onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && onClick) {
                        e.preventDefault();
                        onClick(date);
                    }
                }}
                className={`
                    w-full h-full min-h-0 flex flex-col text-left overflow-hidden cursor-pointer rounded-none transition-colors duration-200
                    ${!isCurrentMonth ? 'text-apple-gray-300 dark:text-apple-gray-600' : 'text-apple-gray-900 dark:text-apple-gray-100'}
                    ${isSelected && !isTodayDate ? 'bg-apple-blue/10 dark:bg-apple-blue/20 border-2 border-apple-blue' : ''}
                    ${isCurrentMonth && !isTodayDate && !isSelected ? 'hover:bg-apple-gray-100 dark:hover:bg-apple-gray-700' : ''}
                `}
                style={{ paddingTop: CELL_PADDING_Y, paddingBottom: CELL_PADDING_Y }}
            >
                {/* 日付行：高さ固定（親グリッドと揃えるためここで1箇所定義） */}
                <div
                    className="flex items-center flex-shrink-0"
                    style={{ minHeight: DATE_ROW_HEIGHT, height: DATE_ROW_HEIGHT }}
                    suppressHydrationWarning
                >
                    {isTodayDate && isCurrentMonth ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 flex-shrink-0 text-xs font-bold rounded-full bg-apple-blue text-white">
                            {date.getDate()}
                        </span>
                    ) : (
                        <span className="text-xs font-medium pl-1">{date.getDate()}</span>
                    )}
                </div>

                {/* 月表示：その日の進捗率を小さなプログレスバーで表示 */}
                {isCurrentMonth && viewVariant === 'month' && (() => {
                    const dayProgress = getDayProgressPercent(tasks);
                    if (dayProgress === null) return null;
                    return (
                        <div className="flex-shrink-0 w-full h-1 rounded-full bg-apple-gray-200 dark:bg-apple-gray-600 overflow-hidden mt-0.5" title={`${dayProgress}%`}>
                            <div
                                className="h-full rounded-full bg-apple-blue transition-all"
                                style={{ width: `${dayProgress}%` }}
                            />
                        </div>
                    );
                })()}

                {/* タスクバー領域：残りを占有。レイアウトは親の行高に合わせるだけ */}
                {isCurrentMonth && (taskToLane?.size || tasks.length > 0) && (() => {
                    const orderedSlots: (Task | null)[] = [];
                    if (taskToLane && taskToLane.size > 0) {
                        const maxLane = Math.max(...Array.from(taskToLane.values()));
                        for (let lane = 0; lane <= Math.min(maxLane, MAX_BARS - 1); lane++) {
                            const task = tasks.find((t) => taskToLane.get(t.id) === lane);
                            orderedSlots.push(task || null);
                        }
                    } else {
                        orderedSlots.push(...tasks.slice(0, MAX_BARS));
                    }
                    if (orderedSlots.length === 0) return null;

                    const barGapPx = 2;
                    const barHeightPx = BAR_HEIGHT_NORMAL;
                    const slotHeightPx = barHeightPx + barGapPx;
                    const totalSlotsHeight = MAX_BARS * slotHeightPx - barGapPx;

                    return (
                        <div
                            className="flex flex-col flex-shrink-0 overflow-hidden w-full"
                            style={{ gap: barGapPx, minHeight: totalSlotsHeight }}
                        >
                            {orderedSlots.map((taskOrNull, slotIndex) => {
                                if (!taskOrNull) {
                                    return (
                                        <div
                                            key={`empty-${slotIndex}`}
                                            className="min-w-0 flex-shrink-0"
                                            style={{ height: barHeightPx }}
                                            aria-hidden
                                        />
                                    );
                                }
                                const task = taskOrNull;
                                const color = getTaskColor(task);
                                const isLongTerm = task.startDate && (task.dueDate || task.endDate);
                                const barAlpha = isLongTerm ? getProgressOpacity(task) : 1;
                                const barBg = isLongTerm ? hexToRgba(color, barAlpha) : color;
                                const isStart = isTaskStartDate(task, date);
                                const isDue = isTaskDueDate(task, date);
                                const isMultiDay = isLongTerm;
                                const isStartOfWeek = date.getDay() === 0;
                                const isEndOfWeek = date.getDay() === 6;
                                const barRoundLeft = isStart || !isMultiDay || (isMultiDay && isStartOfWeek);
                                const barRoundRight = isDue || !isMultiDay || (isMultiDay && isEndOfWeek);
                                const showText = isStart || !isMultiDay || (isMultiDay && isStartOfWeek);
                                const abbrev = getTaskAbbreviation(task.title, viewVariant === 'month' ? 8 : 12);

                                if (viewVariant === 'week') {
                                    return (
                                        <div
                                            key={task.id}
                                            draggable
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onTaskClick?.(task.id);
                                            }}
                                            onDragStart={(e) => {
                                                e.dataTransfer.setData(DRAG_DATA_KEY, task.id);
                                                e.dataTransfer.effectAllowed = 'move';
                                                e.stopPropagation();
                                            }}
                                            className="flex flex-col min-w-0 py-1 px-1.5 cursor-grab active:cursor-grabbing rounded-lg border-l-2 border-apple-gray-200 dark:border-apple-gray-600 bg-apple-gray-50 dark:bg-apple-gray-800/80"
                                            style={{ borderLeftColor: color }}
                                            title={task.title + '（クリックで編集・ドラッグで日付変更）'}
                                        >
                                            <span className="truncate text-[11px] font-medium text-apple-gray-900 dark:text-apple-gray-100">
                                                {task.title}
                                            </span>
                                            <div className="flex flex-wrap gap-1 mt-0.5">
                                                {task.category && (
                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-apple-gray-200 dark:bg-apple-gray-600 text-apple-gray-700 dark:text-apple-gray-300 truncate max-w-[80px]">
                                                        {task.category.name}
                                                    </span>
                                                )}
                                                {task.tags?.map(({ tag }) => (
                                                    <span
                                                        key={tag.id}
                                                        className="text-[9px] px-1.5 py-0.5 rounded truncate max-w-[72px]"
                                                        style={{
                                                            backgroundColor: (tag.color || '#007AFF') + '30',
                                                            color: tag.color || '#007AFF',
                                                        }}
                                                    >
                                                        {tag.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div
                                        key={task.id}
                                        draggable
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onTaskClick?.(task.id);
                                        }}
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData(DRAG_DATA_KEY, task.id);
                                            e.dataTransfer.effectAllowed = 'move';
                                            e.stopPropagation();
                                        }}
                                        className={`
                                            flex items-center min-w-0 flex-shrink-0 py-0.5 cursor-grab active:cursor-grabbing
                                            ${barRoundLeft && barRoundRight ? 'rounded-xl' : ''}
                                            ${barRoundLeft && !barRoundRight ? 'rounded-l-xl' : ''}
                                            ${!barRoundLeft && barRoundRight ? 'rounded-r-xl' : ''}
                                        `}
                                        style={{
                                            height: barHeightPx,
                                            backgroundColor: barBg,
                                            color: barAlpha < 0.6 ? 'rgba(0,0,0,0.8)' : 'white',
                                            textShadow: barAlpha < 0.6 ? 'none' : '0 0 1px rgba(0,0,0,0.3)',
                                        }}
                                        title={task.title + (isLongTerm ? ` ${task.progress ?? 0}%` : '') + '（クリックで編集・ドラッグで日付変更）'}
                                    >
                                        {showText && (
                                            <span className={`truncate flex-1 min-w-0 font-medium pl-1 text-[10px]`}>
                                                {abbrev}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                            {tasks.length > MAX_BARS && (
                                <span className="text-[8px] text-apple-gray-500 dark:text-apple-gray-400 flex-shrink-0">+{tasks.length - MAX_BARS}</span>
                            )}
                        </div>
                    );
                })()}
            </div>
        </div>
    );
}
