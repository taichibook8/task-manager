import { Request } from 'express';

// JWT Payload型
export interface JWTPayload {
    userId: string;
    email: string;
}

// 認証済みリクエスト型
export interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
    };
}

// APIレスポンス型
export interface ApiSuccessResponse<T = any> {
    success: true;
    data: T;
    message?: string;
}

export interface ApiErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: any;
    };
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;
