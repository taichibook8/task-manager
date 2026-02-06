import { create } from 'zustand';
import { Tag } from '../types';
import * as tagApi from '../api/tags';

interface TagState {
    tags: Tag[];
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchTags: () => Promise<void>;
    createTag: (data: any) => Promise<void>;
    deleteTag: (id: string) => Promise<void>;
    clearError: () => void;
}

export const useTagStore = create<TagState>((set) => ({
    tags: [],
    isLoading: false,
    error: null,

    fetchTags: async () => {
        set({ isLoading: true, error: null });
        try {
            const tags = await tagApi.getTags();
            set({ tags, isLoading: false });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タグの取得に失敗しました';
            set({ error: errorMessage, isLoading: false });
        }
    },

    createTag: async (data: any) => {
        set({ isLoading: true, error: null });
        try {
            const newTag = await tagApi.createTag(data);
            set((state) => ({
                tags: [...state.tags, newTag],
                isLoading: false,
            }));
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タグの作成に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    deleteTag: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
            await tagApi.deleteTag(id);
            set((state) => ({
                tags: state.tags.filter((tag) => tag.id !== id),
                isLoading: false,
            }));
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タグの削除に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    clearError: () => set({ error: null }),
}));
