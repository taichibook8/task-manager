'use client';

import type { Locale } from '@/lib/i18n/translations';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { useHydrated } from './useHydrated';

/**
 * ハイドレーション対策: マウント前は常に 'ja' を返し、サーバーとクライアント初回を一致させる。
 * マウント後はストア（localStorage 復元含む）の locale を使用。
 */
export function useSafeLocale(): Locale {
    const hydrated = useHydrated();
    const locale = useLocaleStore((s) => s.locale);
    return hydrated ? locale : 'ja';
}
