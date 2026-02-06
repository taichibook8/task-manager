'use client';

import { useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useCalendarStore } from '@/lib/stores/calendarStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';

const SHORTCUT_NEW_TASK = 'shortcut-new-task';

/** グローバルに「新規タスク」を要求するイベントを発火 */
export function dispatchNewTaskShortcut() {
    window.dispatchEvent(new CustomEvent(SHORTCUT_NEW_TASK));
}

/** 「新規タスク」ショートカットを購読 */
export function useOnNewTaskShortcut(handler: () => void) {
    useEffect(() => {
        const fn = () => handler();
        window.addEventListener(SHORTCUT_NEW_TASK, fn);
        return () => window.removeEventListener(SHORTCUT_NEW_TASK, fn);
    }, [handler]);
}

/** ダッシュボード用グローバルキーボードショートカット: / 検索, N 新規タスク, T 今日, 1/2/3 ビュー */
export function useKeyboardShortcuts() {
    const pathname = usePathname();
    const { goToToday, setViewMode } = useCalendarStore();

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            const inInput = /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName) || target?.isContentEditable;
            if (inInput && target.getAttribute('id') !== 'task-search-input') return;

            const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
            const mod = isMac ? e.metaKey : e.ctrlKey;

            // / : 検索フォーカス（タスク一覧ページ）
            if (e.key === '/' && !mod) {
                e.preventDefault();
                if (pathname === '/dashboard/tasks') {
                    document.getElementById('task-search-input')?.focus();
                }
                return;
            }

            // N : 新規タスク（タスク一覧 or ダッシュボード）
            if ((e.key === 'n' || e.key === 'N') && !mod) {
                if (pathname === '/dashboard/tasks' || pathname === '/dashboard') {
                    e.preventDefault();
                    dispatchNewTaskShortcut();
                }
                return;
            }

            // T : 今日へ（カレンダーページ）
            if ((e.key === 't' || e.key === 'T') && !mod) {
                if (pathname === '/dashboard') {
                    e.preventDefault();
                    goToToday();
                }
                return;
            }

            // 1 / 2 / 3 : 月・週・日ビュー（カレンダーページ）
            if (!mod && (e.key === '1' || e.key === '2' || e.key === '3')) {
                if (pathname === '/dashboard') {
                    e.preventDefault();
                    if (e.key === '1') setViewMode('month');
                    else if (e.key === '2') setViewMode('week');
                    else setViewMode('day');
                }
            }
        },
        [pathname, goToToday, setViewMode]
    );

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
}

const SHORTCUT_KEYS = [
    { key: '/', descriptionKey: 'shortcutSearch' as const },
    { key: 'N', descriptionKey: 'shortcutNewTask' as const },
    { key: 'T', descriptionKey: 'shortcutToday' as const },
    { key: '1', descriptionKey: 'shortcutMonthView' as const },
    { key: '2', descriptionKey: 'shortcutWeekView' as const },
    { key: '3', descriptionKey: 'shortcutDayView' as const },
] as const;

export const KEYBOARD_SHORTCUTS = SHORTCUT_KEYS;

/** Returns shortcuts with descriptions translated for the current locale. */
export function useKeyboardShortcutsDescriptions() {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    return SHORTCUT_KEYS.map(({ key, descriptionKey }) => ({
        key,
        description: t[descriptionKey],
    }));
}
