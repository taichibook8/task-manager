'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { QuickAdd } from '../tasks/QuickAdd';

export function Header() {
    const { user } = useAuthStore();
    const pathname = usePathname();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const showQuickAdd = pathname === '/dashboard' || pathname === '/dashboard/tasks' || pathname === '/dashboard/today';

    return (
        <header className="bg-white dark:bg-apple-gray-900 shadow-apple dark:border-b dark:border-apple-gray-700">
            <div className="px-6 md:px-8 py-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                    {showQuickAdd && <QuickAdd />}
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-medium text-apple-gray-900 dark:text-apple-gray-100">
                            {user?.name || t.user}
                        </p>
                        <p className="text-xs text-apple-gray-600 dark:text-apple-gray-400">{user?.email}</p>
                    </div>

                    <div className="w-10 h-10 bg-apple-blue rounded-full flex items-center justify-center text-white font-bold">
                        {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </div>
                </div>
            </div>
        </header>
    );
}
