import { create } from 'zustand';
import { Category } from '../types';
import * as categoryApi from '../api/categories';

interface CategoryState {
    categories: Category[];
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchCategories: () => Promise<void>;
    createCategory: (data: any) => Promise<void>;
    updateCategory: (id: string, data: any) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    clearError: () => void;
}

export const useCategoryStore = create<CategoryState>((set) => ({
    categories: [],
    isLoading: false,
    error: null,

    fetchCategories: async () => {
        set({ isLoading: true, error: null });
        try {
            const categories = await categoryApi.getCategories();
            set({ categories, isLoading: false });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'カテゴリの取得に失敗しました';
            set({ error: errorMessage, isLoading: false });
        }
    },

    createCategory: async (data: any) => {
        set({ isLoading: true, error: null });
        try {
            const newCategory = await categoryApi.createCategory(data);
            set((state) => ({
                categories: [...state.categories, newCategory],
                isLoading: false,
            }));
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'カテゴリの作成に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    updateCategory: async (id: string, data: any) => {
        set({ isLoading: true, error: null });
        try {
            const updatedCategory = await categoryApi.updateCategory(id, data);
            set((state) => ({
                categories: state.categories.map((cat) =>
                    cat.id === id ? updatedCategory : cat
                ),
                isLoading: false,
            }));
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'カテゴリの更新に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    deleteCategory: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
            await categoryApi.deleteCategory(id);
            set((state) => ({
                categories: state.categories.filter((cat) => cat.id !== id),
                isLoading: false,
            }));
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'カテゴリの削除に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    clearError: () => set({ error: null }),
}));
