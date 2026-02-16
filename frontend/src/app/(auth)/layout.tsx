'use client';

import { useLocaleStore } from '@/lib/stores/localeStore';
import { useSafeLocale } from '@/hooks/useSafeLocale';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    const locale = useSafeLocale();
    const setLocale = useLocaleStore((s) => s.setLocale);

    return (
        <div className="min-h-screen flex flex-col bg-apple-gray-50 dark:bg-apple-gray-900">
            <div className="flex justify-end p-4 gap-2">
                <span className="text-sm text-apple-gray-500 dark:text-apple-gray-400 self-center">
                    {locale === 'ja' ? '日本語' : 'Language'}
                </span>
                <button
                    type="button"
                    onClick={() => setLocale('ja')}
                    className={`px-3 py-1.5 rounded-lg text-sm min-h-[44px] min-w-[44px] ${
                        locale === 'ja'
                            ? 'bg-apple-blue text-white'
                            : 'bg-apple-gray-100 dark:bg-apple-gray-700 text-apple-gray-600 dark:text-apple-gray-300 hover:bg-apple-gray-200 dark:hover:bg-apple-gray-600'
                    }`}
                >
                    日本語
                </button>
                <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`px-3 py-1.5 rounded-lg text-sm min-h-[44px] min-w-[44px] ${
                        locale === 'en'
                            ? 'bg-apple-blue text-white'
                            : 'bg-apple-gray-100 dark:bg-apple-gray-700 text-apple-gray-600 dark:text-apple-gray-300 hover:bg-apple-gray-200 dark:hover:bg-apple-gray-600'
                    }`}
                >
                    English
                </button>
            </div>
            <main className="flex-1 flex items-center justify-center p-4">
                {children}
            </main>
        </div>
    );
}
