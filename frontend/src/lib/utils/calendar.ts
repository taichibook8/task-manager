import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, isToday as dateFnsIsToday } from 'date-fns';
import { ja } from 'date-fns/locale';
import { enUS } from 'date-fns/locale';
import type { Locale } from '@/lib/i18n/translations';
import { getDateFnsLocale } from '@/lib/i18n/dateFnsLocale';

/**
 * 月のカレンダーグリッド用の日付配列を生成
 * @param date - 基準日
 * @returns 6週間分の日付配列（42日分）
 */
export function getMonthDays(date: Date): Date[] {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // 日曜日始まり
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const days: Date[] = [];
    let currentDate = startDate;

    while (currentDate <= endDate) {
        days.push(currentDate);
        currentDate = addDays(currentDate, 1);
    }

    // 常に6週間分（42日）を返す
    while (days.length < 42) {
        days.push(addDays(days[days.length - 1], 1));
    }

    return days;
}

/**
 * 月の日数を取得
 */
export function getDaysInMonth(date: Date): number {
    return endOfMonth(date).getDate();
}

/**
 * 月初の曜日を取得（0=日曜日, 6=土曜日）
 */
export function getFirstDayOfMonth(date: Date): number {
    return startOfMonth(date).getDay();
}

/**
 * 今日の日付かどうか判定
 */
export function isToday(date: Date): boolean {
    return dateFnsIsToday(date);
}

/**
 * 同じ月かどうか判定
 */
export function isSameMonthUtil(date1: Date, date2: Date): boolean {
    return isSameMonth(date1, date2);
}

/**
 * 同じ日かどうか判定
 */
export function isSameDayUtil(date1: Date, date2: Date): boolean {
    return isSameDay(date1, date2);
}

/**
 * 日付を「YYYY-MM-DD」形式にフォーマット
 */
export function formatDate(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}

/**
 * 日付を「M月」/ "Jan" 等形式にフォーマット（locale で切り替え）
 */
export function formatMonth(date: Date, locale: Locale = 'ja'): string {
    const loc = getDateFnsLocale(locale);
    return format(date, locale === 'en' ? 'MMM' : 'M月', { locale: loc });
}

/**
 * 日付を「YYYY年」/ "2025" 等形式にフォーマット
 */
export function formatYear(date: Date, locale: Locale = 'ja'): string {
    const loc = getDateFnsLocale(locale);
    return format(date, locale === 'en' ? 'yyyy' : 'yyyy年', { locale: loc });
}

/**
 * 日付を「M月d日」形式にフォーマット
 */
export function formatMonthDay(date: Date, locale: Locale = 'ja'): string {
    const loc = getDateFnsLocale(locale);
    return format(date, locale === 'en' ? 'MMM d' : 'M月d日', { locale: loc });
}

/**
 * 曜日の配列（日曜日始まり）- 日本語固定（後方互換）。locale 対応は getWeekdays(locale) を使用
 */
export const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * 週ビュー用の日付配列（7日分）
 */
export function getWeekDays(date: Date): Date[] {
    const weekStart = startOfWeek(date, { weekStartsOn: 0 });
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
        days.push(addDays(weekStart, i));
    }
    return days;
}
