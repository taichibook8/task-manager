import apiClient from './client';
import { TaskTemplate, Task, ApiSuccessResponse } from '../types';

export interface CreateTemplateData {
    name: string;
    items: { title: string; description?: string; priority?: string; order?: number }[];
}

export interface UpdateTemplateData {
    name?: string;
    items?: { title: string; description?: string; priority?: string; order?: number }[];
}

export const getTemplates = async (): Promise<TaskTemplate[]> => {
    const response = await apiClient.get<ApiSuccessResponse<TaskTemplate[]>>('/templates');
    return response.data.data ?? [];
};

export const getTemplateById = async (id: string): Promise<TaskTemplate> => {
    const response = await apiClient.get<ApiSuccessResponse<TaskTemplate>>(`/templates/${id}`);
    return response.data.data;
};

export const createTemplate = async (data: CreateTemplateData): Promise<TaskTemplate> => {
    const response = await apiClient.post<ApiSuccessResponse<TaskTemplate>>('/templates', data);
    return response.data.data;
};

export const updateTemplate = async (id: string, data: UpdateTemplateData): Promise<TaskTemplate> => {
    const response = await apiClient.put<ApiSuccessResponse<TaskTemplate>>(`/templates/${id}`, data);
    return response.data.data;
};

export const deleteTemplate = async (id: string): Promise<void> => {
    await apiClient.delete(`/templates/${id}`);
};

export const createTasksFromTemplate = async (templateId: string): Promise<Task[]> => {
    const response = await apiClient.post<ApiSuccessResponse<Task[]>>(`/templates/${templateId}/create-tasks`);
    return response.data.data ?? [];
};
