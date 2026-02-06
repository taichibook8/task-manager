'use client';

import { useEffect } from 'react';
import { useThemeStore } from '@/lib/stores/themeStore';
import { useLocaleStore } from '@/lib/stores/localeStore';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useThemeStore((s) => s.theme);
    const locale = useLocaleStore((s) => s.locale);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    useEffect(() => {
        document.documentElement.lang = locale === 'ja' ? 'ja' : 'en';
    }, [locale]);

    return <>{children}</>;
}
