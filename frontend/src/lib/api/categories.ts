import apiClient from './client';
import { Category, ApiSuccessResponse } from '../types';

export interface CreateCategoryData {
    name: string;
    color?: string;
    icon?: string;
    parentId?: string;
}

export interface UpdateCategoryData extends Partial<CreateCategoryData> { }

/**
 * カテゴリ一覧取得
 */
export const getCategories = async (): Promise<Category[]> => {
    const response = await apiClient.get<ApiSuccessResponse<Category[]>>('/categories');
    return response.data.data;
};

/**
 * カテゴリ詳細取得
 */
export const getCategoryById = async (id: string): Promise<Category> => {
    const response = await apiClient.get<ApiSuccessResponse<Category>>(`/categories/${id}`);
    return response.data.data;
};

/**
 * カテゴリ作成
 */
export const createCategory = async (data: CreateCategoryData): Promise<Category> => {
    const response = await apiClient.post<ApiSuccessResponse<Category>>('/categories', data);
    return response.data.data;
};

/**
 * カテゴリ更新
 */
export const updateCategory = async (id: string, data: UpdateCategoryData): Promise<Category> => {
    const response = await apiClient.put<ApiSuccessResponse<Category>>(`/categories/${id}`, data);
    return response.data.data;
};

/**
 * カテゴリ削除
 */
export const deleteCategory = async (id: string): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
};
