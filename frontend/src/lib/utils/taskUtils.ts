import { Task } from '../types';
import { isSameDay, parseISO, startOfDay } from 'date-fns';

/** "HH:mm" を 0〜24*60-1 の分に変換。無効なら null */
export function timeToMinutes(timeStr: string | null | undefined): number | null {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(timeStr.trim());
    if (!match) return null;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

/** 分を "HH:mm" に変換 */
export function minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/** タスクが時間指定あり（その日の予定）か */
export function hasTimeRange(task: Task): boolean {
    return timeToMinutes(task.startTime ?? undefined) !== null;
}

/** その日の時間付きタスクのみ（開始・終了がその日で、startTime あり） */
export function getTimedTasksForDate(tasks: Task[], date: Date): Task[] {
    return tasks.filter((task) => {
        if (timeToMinutes(task.startTime ?? undefined) === null) return false;
        return isTaskOnDate(task, date);
    });
}

/** 終日タスク（startTime なし）のみ */
export function getAllDayTasksForDate(tasks: Task[], date: Date): Task[] {
    return tasks.filter((task) => {
        if (timeToMinutes(task.startTime ?? undefined) !== null) return false;
        return isTaskOnDate(task, date);
    });
}

/** 時間付きタスクの開始・終了（分）。終了は当日でクリップ（最大24*60） */
export function getTaskMinutesRange(task: Task): { start: number; end: number } | null {
    const start = timeToMinutes(task.startTime ?? undefined);
    if (start === null) return null;
    let end = timeToMinutes(task.endTime ?? undefined);
    if (end === null) end = start + 60;
    if (end <= start) end = start + 60;
    return { start, end: Math.min(end, 24 * 60) };
}

/**
 * 時間付きタスクの横レーン（Apple風: 重なりは横にずらす）
 * @returns Map<taskId, { column, totalColumns }>
 */
export function getTimedTaskLanes(tasks: Task[]): Map<string, { column: number; totalColumns: number }> {
    const withRange = tasks
        .map((task) => {
            const range = getTaskMinutesRange(task);
            return range ? { task, ...range } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
    withRange.sort((a, b) => a.start - b.start || a.task.id.localeCompare(b.task.id));

    const result = new Map<string, { column: number; totalColumns: number }>();
    let maxCol = 0;
    for (const curr of withRange) {
        let col = 0;
        for (const [tid, info] of Array.from(result.entries())) {
            const other = withRange.find((x) => x.task.id === tid);
            if (other && other.end > curr.start) col = Math.max(col, info.column + 1);
        }
        result.set(curr.task.id, { column: col, totalColumns: 0 });
        maxCol = Math.max(maxCol, col);
    }
    const totalColumns = maxCol + 1;
    result.forEach((v) => { v.totalColumns = totalColumns; });
    return result;
}

/**
 * 特定日のタスクを取得（開始日〜期限日の間の全日を含む）
 */
export function getTasksForDate(tasks: Task[], date: Date): Task[] {
    return tasks.filter((task) => isTaskOnDate(task, date));
}

/**
 * タスクが特定日に該当するか判定
 * 開始日と期限（dueDate / endDate）の間のすべての日に true を返す
 */
export function isTaskOnDate(task: Task, date: Date): boolean {
    const day = startOfDay(date);

    // 開始日と期限の両方がある場合：期間内の全日にマーク
    const rangeEnd = task.dueDate ?? task.endDate;
    if (task.startDate && rangeEnd) {
        const start = startOfDay(parseISO(task.startDate));
        const end = startOfDay(parseISO(rangeEnd));
        return day >= start && day <= end;
    }

    // 開始日のみ：その日だけ
    if (task.startDate && isSameDay(parseISO(task.startDate), date)) {
        return true;
    }

    // 期限のみ：その日だけ
    if (task.dueDate && isSameDay(parseISO(task.dueDate), date)) {
        return true;
    }
    if (task.endDate && !task.dueDate && isSameDay(parseISO(task.endDate), date)) {
        return true;
    }

    return false;
}

/**
 * タスクの期間を計算（日数）
 */
export function getTaskDuration(task: Task): number | null {
    if (!task.startDate || !task.endDate) {
        return null;
    }

    const start = parseISO(task.startDate);
    const end = parseISO(task.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
}

/**
 * タスクが長期タスクかどうか判定
 */
export function isLongTermTask(task: Task): boolean {
    const duration = getTaskDuration(task);
    return duration !== null && duration > 1;
}

/**
 * 指定日がタスクの開始日かどうか
 */
export function isTaskStartDate(task: Task, date: Date): boolean {
    if (!task.startDate) return false;
    return isSameDay(parseISO(task.startDate), date);
}

/**
 * 指定日がタスクの期限日かどうか（dueDate または endDate）
 */
export function isTaskDueDate(task: Task, date: Date): boolean {
    const endDate = task.dueDate ?? task.endDate;
    if (!endDate) return false;
    return isSameDay(parseISO(endDate), date);
}

/**
 * 週内のタスクにレーン（行）を割り当て。同じタスクは常に同じ行になるようにする
 * @param tasks 全タスク
 * @param weekDays 週の7日分の日付
 * @returns Map<taskId, laneIndex>
 */
export function getTaskLaneMapForWeek(tasks: Task[], weekDays: Date[]): Map<string, number> {
    const taskIds = new Set<string>();
    weekDays.forEach((day) => {
        getTasksForDate(tasks, day).forEach((t) => taskIds.add(t.id));
    });
    const tasksInWeek = tasks.filter((t) => taskIds.has(t.id));
    // 開始日が早い順、同点なら id でソート（一意の並びを保証）
    tasksInWeek.sort((a, b) => {
        const aStart = a.startDate ? parseISO(a.startDate).getTime() : Infinity;
        const bStart = b.startDate ? parseISO(b.startDate).getTime() : Infinity;
        if (aStart !== bStart) return aStart - bStart;
        return (a.id || '').localeCompare(b.id || '');
    });
    const map = new Map<string, number>();
    tasksInWeek.forEach((t, i) => map.set(t.id, i));
    return map;
}

/**
 * カレンダーセル用のタスク略称（最大文字数で切り詰め）
 */
export function getTaskAbbreviation(title: string, maxLen: number = 4): string {
    const t = (title || '').trim();
    if (!t) return '—';
    // 絵文字・サロゲートペアを考慮してスライス
    const segments = Array.from(t);
    if (segments.length <= maxLen) return t;
    return segments.slice(0, maxLen).join('') + (segments.length > maxLen ? '…' : '');
}
