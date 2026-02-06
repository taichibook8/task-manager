import apiClient from './client';
import { Task, TaskStatus, Priority, ApiSuccessResponse } from '../types';

export interface CreateTaskData {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: Priority;
    progress?: number;
    startDate?: string;
    dueDate?: string;
    endDate?: string;
    startTime?: string | null;  // "HH:mm"
    endTime?: string | null;    // "HH:mm"
    categoryId?: string;
    isRecurring?: boolean;
    recurringRule?: string;
    reminderMinutes?: number;
    color?: string;
    tagIds?: string[];
    locationLabel?: string;
    latitude?: number;
    longitude?: number;
    notifyWhenNearby?: boolean;
}

export interface UpdateTaskData extends Partial<CreateTaskData> { }

export interface GetTasksParams {
    status?: TaskStatus;
    priority?: Priority;
    categoryId?: string;
    search?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
}

/**
 * タスク一覧取得
 * バックエンドは { tasks, pagination } を返すため、tasks 配列だけ返す
 */
export const getTasks = async (params?: GetTasksParams): Promise<Task[]> => {
    const response = await apiClient.get<ApiSuccessResponse<{ tasks: Task[]; pagination?: unknown }>>('/tasks', { params });
    const data = response.data.data;
    return Array.isArray(data) ? data : (data?.tasks ?? []);
};

/**
 * タスク詳細取得
 */
export const getTaskById = async (id: string): Promise<Task> => {
    const response = await apiClient.get<ApiSuccessResponse<Task>>(`/tasks/${id}`);
    return response.data.data;
};

/**
 * タスク作成
 */
export const createTask = async (data: CreateTaskData): Promise<Task> => {
    const response = await apiClient.post<ApiSuccessResponse<Task>>('/tasks', data);
    return response.data.data;
};

/**
 * タスク更新
 */
export const updateTask = async (id: string, data: UpdateTaskData): Promise<Task> => {
    const response = await apiClient.put<ApiSuccessResponse<Task>>(`/tasks/${id}`, data);
    return response.data.data;
};

/**
 * タスク削除
 */
export const deleteTask = async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
};

/**
 * タスクステータス更新
 */
export const updateTaskStatus = async (id: string, status: TaskStatus): Promise<Task> => {
    const response = await apiClient.patch<ApiSuccessResponse<Task>>(`/tasks/${id}/status`, { status });
    return response.data.data;
};

/**
 * タスク進捗率更新
 */
export const updateTaskProgress = async (id: string, progress: number): Promise<Task> => {
    const response = await apiClient.patch<ApiSuccessResponse<Task>>(`/tasks/${id}/progress`, { progress });
    return response.data.data;
};

/**
 * タスク日付更新（ドラッグ&ドロップ用）
 */
export const updateTaskDates = async (id: string, data: { startDate?: string; dueDate?: string; endDate?: string; startTime?: string | null; endTime?: string | null }): Promise<Task> => {
    const response = await apiClient.patch<ApiSuccessResponse<Task>>(`/tasks/${id}/dates`, data);
    return response.data.data;
};

/**
 * CSV エクスポート（UTF-8 BOM）。Blob でダウンロード
 */
export const exportTasksCsv = async (): Promise<void> => {
    const response = await apiClient.get('/tasks/export', { responseType: 'blob' });
    const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};
