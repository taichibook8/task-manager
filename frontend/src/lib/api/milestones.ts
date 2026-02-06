import apiClient from './client';
import { Milestone, ApiSuccessResponse } from '../types';

export const getMilestones = async (taskId: string): Promise<Milestone[]> => {
    const response = await apiClient.get<ApiSuccessResponse<Milestone[]>>(`/tasks/${taskId}/milestones`);
    return response.data.data ?? [];
};

export const createMilestone = async (taskId: string, data: { title: string; date: string }): Promise<Milestone> => {
    const response = await apiClient.post<ApiSuccessResponse<Milestone>>(`/tasks/${taskId}/milestones`, data);
    return response.data.data;
};

export const updateMilestone = async (id: string, taskId: string, data: Partial<{ title: string; date: string; completed: boolean }>): Promise<Milestone> => {
    const response = await apiClient.put<ApiSuccessResponse<Milestone>>(`/tasks/${taskId}/milestones/${id}`, data);
    return response.data.data;
};

export const deleteMilestone = async (id: string, taskId: string): Promise<void> => {
    await apiClient.delete(`/tasks/${taskId}/milestones/${id}`);
};
