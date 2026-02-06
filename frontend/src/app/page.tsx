'use client';

import Link from 'next/link';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';

export default function Home() {
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);

    return (
        <div className="min-h-screen bg-apple-gray-50 dark:bg-apple-gray-900 flex items-center justify-center p-8">
            <div className="max-w-2xl w-full text-center">
                <h1 className="text-5xl font-bold text-apple-gray-900 dark:text-apple-gray-100 mb-4">
                    Task Manager
                </h1>
                <p className="text-xl text-apple-gray-600 dark:text-apple-gray-400 mb-12">
                    {t.appTagline}
                </p>

                <div className="flex gap-4 justify-center">
                    <Link
                        href="/login"
                        className="px-8 py-4 bg-apple-blue text-white rounded-apple font-semibold hover:opacity-90 transition-opacity shadow-apple"
                    >
                        {t.login}
                    </Link>

                    <Link
                        href="/register"
                        className="px-8 py-4 bg-white dark:bg-apple-gray-900 text-apple-blue border-2 border-apple-blue rounded-apple font-semibold hover:bg-apple-gray-50 dark:hover:bg-apple-gray-700 transition-colors shadow-apple dark:border-apple-gray-600"
                    >
                        {t.signUp}
                    </Link>
                </div>

                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    <div className="bg-white dark:bg-apple-gray-900 p-6 rounded-apple-lg shadow-apple dark:border dark:border-apple-gray-700">
                        <div className="text-3xl mb-3">📅</div>
                        <h3 className="font-semibold text-lg mb-2 text-apple-gray-900 dark:text-apple-gray-100">{t.featureCalendar}</h3>
                        <p className="text-apple-gray-600 dark:text-apple-gray-400 text-sm">
                            {t.featureCalendarDesc}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-apple-gray-900 p-6 rounded-apple-lg shadow-apple dark:border dark:border-apple-gray-700">
                        <div className="text-3xl mb-3">📊</div>
                        <h3 className="font-semibold text-lg mb-2 text-apple-gray-900 dark:text-apple-gray-100">{t.featureProgress}</h3>
                        <p className="text-apple-gray-600 dark:text-apple-gray-400 text-sm">
                            {t.featureProgressDesc}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-apple-gray-900 p-6 rounded-apple-lg shadow-apple dark:border dark:border-apple-gray-700">
                        <div className="text-3xl mb-3">✨</div>
                        <h3 className="font-semibold text-lg mb-2 text-apple-gray-900 dark:text-apple-gray-100">{t.featureSimple}</h3>
                        <p className="text-apple-gray-600 dark:text-apple-gray-400 text-sm">
                            {t.featureSimpleDesc}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
