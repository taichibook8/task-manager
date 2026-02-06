import {
    addDays,
    addWeeks,
    setHours,
    setMinutes,
    setSeconds,
    startOfDay,
    nextMonday,
    nextTuesday,
    nextWednesday,
    nextThursday,
    nextFriday,
    nextSaturday,
    nextSunday,
    parseISO,
    isValid,
} from 'date-fns';

export interface ParsedNaturalLanguageInput {
    title: string;
    dueDate?: Date;
    startDate?: Date;
    /** "HH:mm" 形式。時刻指定がある場合 */
    startTime?: string;
    endTime?: string;
}

const WEEKDAY_MAP: Record<string, (d: Date) => Date> = {
    月: nextMonday,
    火: nextTuesday,
    水: nextWednesday,
    木: nextThursday,
    金: nextFriday,
    土: nextSaturday,
    日: nextSunday,
};

/**
 * 日本語の自然言語日付表現をパースし、タイトルと日時を分離する。
 * 例: 「明日10時にミーティング」→ { title: 'ミーティング', dueDate: Date }
 */
export function parseNaturalLanguageInput(text: string): ParsedNaturalLanguageInput {
    const trimmed = text.trim();
    if (!trimmed) return { title: trimmed };

    const now = new Date();
    let title = trimmed;
    let baseDate: Date | undefined;
    let hour: number | undefined;
    let minute: number | undefined;
    let startTime: string | undefined;
    let endTime: string | undefined;

    // 0) 時刻範囲 "10:00-11:30" または "10:00〜11:30"
    const timeRangeMatch = trimmed.match(/(\d{1,2}):(\d{2})\s*[-–～〜]\s*(\d{1,2}):(\d{2})/);
    if (timeRangeMatch) {
        const h1 = parseInt(timeRangeMatch[1], 10);
        const m1 = parseInt(timeRangeMatch[2], 10);
        const h2 = parseInt(timeRangeMatch[3], 10);
        const m2 = parseInt(timeRangeMatch[4], 10);
        if (h1 >= 0 && h1 <= 23 && m1 >= 0 && m1 <= 59 && h2 >= 0 && h2 <= 23 && m2 >= 0 && m2 <= 59) {
            startTime = `${h1.toString().padStart(2, '0')}:${m1.toString().padStart(2, '0')}`;
            endTime = `${h2.toString().padStart(2, '0')}:${m2.toString().padStart(2, '0')}`;
            title = trimmed.replace(/(\d{1,2}):(\d{2})\s*[-–～〜]\s*(\d{1,2}):(\d{2})\s*/g, '').trim();
        }
    }

    // 1) 来週月曜 など
    const nextWeekDayMatch = trimmed.match(/来週\s*([月火水木金土日])/);
    if (nextWeekDayMatch) {
        const dayFn = WEEKDAY_MAP[nextWeekDayMatch[1]];
        if (dayFn) {
            let d = dayFn(now);
            if (d <= now) d = addWeeks(d, 1);
            baseDate = startOfDay(d);
            title = trimmed.replace(/来週\s*[月火水木金土日]\s*/g, '').trim();
        }
    }

    // 2) 明日・今日・明後日 など（baseDate が未設定のとき）
    if (!baseDate) {
        if (/明日|あした|あす/.test(trimmed)) {
            baseDate = startOfDay(addDays(now, 1));
            title = trimmed.replace(/明日|あした|あす\s*/g, '').trim();
        } else if (/明後日|あさって/.test(trimmed)) {
            baseDate = startOfDay(addDays(now, 2));
            title = trimmed.replace(/明後日|あさって\s*/g, '').trim();
        } else if (/今日|きょう/.test(trimmed)) {
            baseDate = startOfDay(now);
            title = trimmed.replace(/今日|きょう\s*/g, '').trim();
        } else if (/昨日|きのう/.test(trimmed)) {
            baseDate = startOfDay(addDays(now, -1));
            title = trimmed.replace(/昨日|きのう\s*/g, '').trim();
        }
    }

    // 3) 日付のみ: 12/5, 12月5日, 2025-01-15（baseDate を上書き）
    const dateSlashMatch = trimmed.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
    const dateJaMatch = trimmed.match(/(\d{1,2})月\s*(\d{1,2})日?/);
    const isoMatch = trimmed.match(/\d{4}-\d{2}-\d{2}/);

    if (dateSlashMatch) {
        const m = parseInt(dateSlashMatch[1], 10);
        const d = parseInt(dateSlashMatch[2], 10);
        const y = dateSlashMatch[3] ? parseInt(dateSlashMatch[3], 10) : now.getFullYear();
        const fullYear = y < 100 ? 2000 + y : y;
        baseDate = startOfDay(new Date(fullYear, m - 1, d));
        title = trimmed.replace(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*/g, '').trim();
    } else if (dateJaMatch) {
        const m = parseInt(dateJaMatch[1], 10);
        const d = parseInt(dateJaMatch[2], 10);
        baseDate = startOfDay(new Date(now.getFullYear(), m - 1, d));
        title = trimmed.replace(/(\d{1,2})月\s*\d{1,2}日?\s*/g, '').trim();
    } else if (isoMatch) {
        const parsed = parseISO(isoMatch[0]);
        if (isValid(parsed)) {
            baseDate = startOfDay(parsed);
            title = trimmed.replace(/\d{4}-\d{2}-\d{2}\s*/g, '').trim();
        }
    }

    // 4) 時刻: 10時、10:30、10時半（範囲がまだ未設定のとき）
    if (!startTime) {
        const timeMatch = trimmed.match(/(\d{1,2})[時:：](\d{0,2})?|(\d{1,2})時半/);
        if (timeMatch) {
            hour = parseInt(timeMatch[1] ?? timeMatch[3]!, 10);
            if (timeMatch[2]) minute = parseInt(timeMatch[2], 10);
            else if (/半/.test(trimmed)) minute = 30;
            else minute = 0;
            if (hour >= 0 && hour <= 23) {
                const m = minute ?? 0;
                startTime = `${hour.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
                // デフォルト1時間後
                const endHour = m === 30 ? hour + 1 : hour + 1;
                const endMin = m;
                endTime = `${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`;
                title = title
                    .replace(/(\d{1,2})[時:：](\d{0,2})?/g, '')
                    .replace(/(\d{1,2})時半/g, '')
                    .trim();
            }
        }
    }

    // タイトルが空なら元の文字列を使用（日時だけ入力した場合など）
    if (!title) title = trimmed;

    // 先頭の助詞を除去
    title = title.replace(/^[にでを]\s*/, '').trim() || title;

    let dueDate: Date | undefined;
    if (baseDate) {
        dueDate = new Date(baseDate);
        if (hour != null && hour >= 0 && hour <= 23) {
            dueDate = setSeconds(setMinutes(setHours(dueDate, hour), minute ?? 0), 0);
        }
        if (!isValid(dueDate)) dueDate = undefined;
    }

    return {
        title: title || trimmed,
        dueDate,
        startDate: dueDate,
        startTime,
        endTime,
    };
}
