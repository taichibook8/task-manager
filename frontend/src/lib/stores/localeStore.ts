import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale } from '@/lib/i18n/translations';

const LOCALE_KEY = 'task-manager-locale';

function getDefaultLocale(): Locale {
    if (typeof navigator === 'undefined') return 'ja';
    const lang = navigator.language.toLowerCase();
    if (lang.startsWith('ja')) return 'ja';
    return 'en';
}

interface LocaleState {
    locale: Locale;
    setLocale: (locale: Locale) => void;
}

export const useLocaleStore = create<LocaleState>()(
    persist(
        (set) => ({
            locale: getDefaultLocale(),
            setLocale: (locale: Locale) => {
                set({ locale });
                if (typeof document !== 'undefined') {
                    document.documentElement.lang = locale === 'ja' ? 'ja' : 'en';
                }
            },
        }),
        { name: LOCALE_KEY }
    )
);
