import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale } from '@/lib/i18n/translations';

const LOCALE_KEY = 'task-manager-locale';

/** SSR・ハイドレーション対策: サーバーとクライアント初回で同じ値にするため常に 'ja' を初期値に。実際の locale は persist 復元後に useSafeLocale で利用。 */
function getDefaultLocale(): Locale {
    return 'ja';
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
