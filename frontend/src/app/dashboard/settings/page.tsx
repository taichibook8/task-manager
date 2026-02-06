'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { useThemeStore } from '@/lib/stores/themeStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CategoryManager } from '@/components/categories/CategoryManager';
import { TagManager } from '@/components/tags/TagManager';
import { useKeyboardShortcutsDescriptions } from '@/hooks/useKeyboardShortcuts';

export default function SettingsPage() {
    const router = useRouter();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);
    const shortcuts = useKeyboardShortcutsDescriptions();
    const { user, isAuthenticated, loadUser } = useAuthStore();
    const { theme, setTheme } = useThemeStore();

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, router]);

    if (!isAuthenticated || !user) {
        return (
            <div className="min-h-screen bg-apple-gray-50 dark:bg-apple-gray-900 flex items-center justify-center">
                <div className="text-apple-gray-600 dark:text-apple-gray-400">{t.loading}</div>
            </div>
        );
    }

    return (
        <div className="h-screen flex bg-apple-gray-50 dark:bg-apple-gray-900">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto">
                    <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-8">
                        <h1 className="text-3xl font-bold text-apple-gray-900 dark:text-apple-gray-100">{t.settings}</h1>

                        <div className="bg-white dark:bg-apple-gray-900 rounded-apple-lg shadow-apple p-6 dark:border dark:border-apple-gray-700">
                            <h2 className="text-lg font-semibold text-apple-gray-900 dark:text-apple-gray-100 mb-4">{t.display}</h2>
                            <div className="flex items-center justify-between">
                                <span className="text-apple-gray-700 dark:text-apple-gray-300">{t.darkMode}</span>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={theme === 'dark'}
                                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                    className={`relative inline-flex h-7 w-12 min-w-[44px] min-h-[44px] items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-apple-blue ${
                                        theme === 'dark' ? 'bg-apple-blue' : 'bg-apple-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                            theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-apple-gray-900 rounded-apple-lg shadow-apple p-6 dark:border dark:border-apple-gray-700">
                            <h2 className="text-lg font-semibold text-apple-gray-900 dark:text-apple-gray-100 mb-4">{t.keyboardShortcuts}</h2>
                            <ul className="space-y-2 text-apple-gray-700 dark:text-apple-gray-300">
                                {shortcuts.map(({ key, description }) => (
                                    <li key={key} className="flex items-center gap-4">
                                        <kbd className="px-2 py-1 bg-apple-gray-200 dark:bg-apple-gray-600 rounded text-sm font-mono min-w-[2rem] text-center">{key}</kbd>
                                        <span>{description}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-white dark:bg-apple-gray-900 rounded-apple-lg shadow-apple p-6 dark:border dark:border-apple-gray-700">
                            <CategoryManager />
                        </div>

                        <div className="bg-white dark:bg-apple-gray-900 rounded-apple-lg shadow-apple p-6 dark:border dark:border-apple-gray-700">
                            <TagManager />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
