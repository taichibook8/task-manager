import { create } from 'zustand';
import { User } from '../types';
import * as authApi from '../api/auth';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name?: string) => Promise<void>;
    logout: () => void;
    loadUser: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const { user, token } = await authApi.login({ email, password });

            // LocalStorageに保存
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            set({
                user,
                token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'ログインに失敗しました';
            set({
                error: errorMessage,
                isLoading: false,
            });
            throw error;
        }
    },

    register: async (email: string, password: string, name?: string) => {
        set({ isLoading: true, error: null });
        try {
            const { user, token } = await authApi.register({ email, password, name });

            // LocalStorageに保存
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            set({
                user,
                token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || '登録に失敗しました';
            set({
                error: errorMessage,
                isLoading: false,
            });
            throw error;
        }
    },

    logout: () => {
        authApi.logout();
        set({
            user: null,
            token: null,
            isAuthenticated: false,
            error: null,
        });
    },

    loadUser: async () => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (!token || !userStr) {
            set({ isAuthenticated: false });
            return;
        }

        set({ isLoading: true });
        try {
            const user = await authApi.getCurrentUser();
            set({
                user,
                token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            // トークンが無効な場合はクリア
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            set({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },

    clearError: () => {
        set({ error: null });
    },
}));
