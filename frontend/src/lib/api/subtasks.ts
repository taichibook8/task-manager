import apiClient from './client';
import { Subtask, ApiSuccessResponse } from '../types';

export const getSubtasks = async (taskId: string): Promise<Subtask[]> => {
    const response = await apiClient.get<ApiSuccessResponse<Subtask[]>>(`/tasks/${taskId}/subtasks`);
    return response.data.data ?? [];
};

export const createSubtask = async (taskId: string, data: { title: string; order?: number }): Promise<Subtask> => {
    const response = await apiClient.post<ApiSuccessResponse<Subtask>>(`/tasks/${taskId}/subtasks`, data);
    return response.data.data;
};

export const updateSubtask = async (id: string, taskId: string, data: Partial<{ title: string; completed: boolean; order: number }>): Promise<Subtask> => {
    const response = await apiClient.put<ApiSuccessResponse<Subtask>>(`/tasks/${taskId}/subtasks/${id}`, data);
    return response.data.data;
};

export const deleteSubtask = async (id: string, taskId: string): Promise<void> => {
    await apiClient.delete(`/tasks/${taskId}/subtasks/${id}`);
};
