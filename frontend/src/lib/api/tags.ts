import apiClient from './client';
import { Tag, ApiSuccessResponse } from '../types';

export interface CreateTagData {
    name: string;
    color?: string;
}

/**
 * タグ一覧取得
 */
export const getTags = async (): Promise<Tag[]> => {
    const response = await apiClient.get<ApiSuccessResponse<Tag[]>>('/tags');
    return response.data.data;
};

/**
 * タグ作成
 */
export const createTag = async (data: CreateTagData): Promise<Tag> => {
    const response = await apiClient.post<ApiSuccessResponse<Tag>>('/tags', data);
    return response.data.data;
};

/**
 * タグ削除
 */
export const deleteTag = async (id: string): Promise<void> => {
    await apiClient.delete(`/tags/${id}`);
};
