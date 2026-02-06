import { create } from 'zustand';
import { Task, TaskStatus, Priority } from '../types';
import * as taskApi from '../api/tasks';
import { GetTasksParams } from '../api/tasks';

interface TaskState {
    tasks: Task[];
    isLoading: boolean;
    error: string | null;

    // Filters
    statusFilter: TaskStatus | 'ALL';
    priorityFilter: Priority | 'ALL';
    searchQuery: string;
    categoryFilter: string;

    // Actions
    fetchTasks: (params?: GetTasksParams) => Promise<void>;
    createTask: (data: any) => Promise<void>;
    updateTask: (id: string, data: any) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
    updateTaskProgress: (id: string, progress: number) => Promise<void>;

    setStatusFilter: (status: TaskStatus | 'ALL') => void;
    setPriorityFilter: (priority: Priority | 'ALL') => void;
    setSearchQuery: (query: string) => void;
    setCategoryFilter: (categoryId: string) => void;
    clearError: () => void;
    resetTasks: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
    tasks: [],
    isLoading: false,
    error: null,
    statusFilter: 'ALL',
    priorityFilter: 'ALL',
    searchQuery: '',
    categoryFilter: '',

    fetchTasks: async (params?: GetTasksParams) => {
        set({ isLoading: true, error: null });
        try {
            const state = get();
            const mergedParams = {
                ...params,
                status: state.statusFilter !== 'ALL' ? state.statusFilter : undefined,
                priority: state.priorityFilter !== 'ALL' ? state.priorityFilter : undefined,
                search: state.searchQuery.trim() || undefined,
                categoryId: state.categoryFilter || undefined,
            };
            const tasks = await taskApi.getTasks(mergedParams);
            set({ tasks: Array.isArray(tasks) ? tasks : [], isLoading: false });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タスクの取得に失敗しました';
            set({ error: errorMessage, isLoading: false });
        }
    },

    createTask: async (data: any) => {
        set({ isLoading: true, error: null });
        try {
            const newTask = await taskApi.createTask(data);
            set((state) => {
                const currentTasks = Array.isArray(state.tasks) ? state.tasks : [];
                return {
                    tasks: [newTask, ...currentTasks],
                    isLoading: false,
                };
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タスクの作成に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    updateTask: async (id: string, data: any) => {
        set({ isLoading: true, error: null });
        try {
            const updatedTask = await taskApi.updateTask(id, data);
            set((state) => {
                const currentTasks = Array.isArray(state.tasks) ? state.tasks : [];
                return {
                    tasks: currentTasks.map((task) =>
                        task.id === id ? updatedTask : task
                    ),
                    isLoading: false,
                };
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タスクの更新に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    deleteTask: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
            await taskApi.deleteTask(id);
            set((state) => {
                const currentTasks = Array.isArray(state.tasks) ? state.tasks : [];
                return {
                    tasks: currentTasks.filter((task) => task.id !== id),
                    isLoading: false,
                };
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'タスクの削除に失敗しました';
            set({ error: errorMessage, isLoading: false });
            throw error;
        }
    },

    updateTaskStatus: async (id: string, status: TaskStatus) => {
        try {
            const updatedTask = await taskApi.updateTaskStatus(id, status);
            set((state) => {
                const currentTasks = Array.isArray(state.tasks) ? state.tasks : [];
                return {
                    tasks: currentTasks.map((task) =>
                        task.id === id ? updatedTask : task
                    ),
                };
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || 'ステータスの更新に失敗しました';
            set({ error: errorMessage });
            throw error;
        }
    },

    updateTaskProgress: async (id: string, progress: number) => {
        try {
            const updatedTask = await taskApi.updateTaskProgress(id, progress);
            set((state) => {
                const currentTasks = Array.isArray(state.tasks) ? state.tasks : [];
                return {
                    tasks: currentTasks.map((task) =>
                        task.id === id ? updatedTask : task
                    ),
                };
            });
        } catch (error: any) {
            const errorMessage = error?.error?.message || '進捗率の更新に失敗しました';
            set({ error: errorMessage });
            throw error;
        }
    },

    setStatusFilter: (status: TaskStatus | 'ALL') => set({ statusFilter: status }),

    setPriorityFilter: (priority: Priority | 'ALL') => set({ priorityFilter: priority }),

    setSearchQuery: (query: string) => set({ searchQuery: query }),

    setCategoryFilter: (categoryId: string) => set({ categoryFilter: categoryId }),

    clearError: () => set({ error: null }),

    resetTasks: () => set({ tasks: [], error: null }),
}));
