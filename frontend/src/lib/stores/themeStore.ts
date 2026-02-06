import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark';

interface ThemeState {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const THEME_KEY = 'task-manager-theme';

function applyTheme(theme: Theme) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (theme === 'dark') {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set, get) => ({
            theme: 'light',
            setTheme: (theme: Theme) => {
                set({ theme });
                applyTheme(theme);
            },
            toggleTheme: () => {
                const next = get().theme === 'light' ? 'dark' : 'light';
                get().setTheme(next);
            },
        }),
        { name: THEME_KEY }
    )
);

