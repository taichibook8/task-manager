import apiClient from './client';
import { LoginRequest, RegisterRequest, AuthResponse, User, ApiSuccessResponse } from '../types';

/**
 * ユーザー登録
 */
export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiSuccessResponse<AuthResponse>>('/auth/register', data);
    return response.data.data;
};

/**
 * ログイン
 */
export const login = async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiSuccessResponse<AuthResponse>>('/auth/login', data);
    return response.data.data;
};

/**
 * 現在のユーザー情報取得
 */
export const getCurrentUser = async (): Promise<User> => {
    const response = await apiClient.get<ApiSuccessResponse<User>>('/auth/me');
    return response.data.data;
};

/**
 * ログアウト
 */
export const logout = (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};
