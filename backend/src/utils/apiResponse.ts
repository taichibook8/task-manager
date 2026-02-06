import { Response } from 'express';
import { ApiSuccessResponse, ApiErrorResponse } from '../types';

/**
 * 成功レスポンスを送信
 */
export const successResponse = <T>(
    res: Response,
    data: T,
    message?: string,
    statusCode: number = 200
): Response<ApiSuccessResponse<T>> => {
    return res.status(statusCode).json({
        success: true,
        data,
        ...(message && { message }),
    });
};

/**
 * エラーレスポンスを送信
 */
export const errorResponse = (
    res: Response,
    code: string,
    message: string,
    statusCode: number = 400,
    details?: any
): Response<ApiErrorResponse> => {
    return res.status(statusCode).json({
        success: false,
        error: {
            code,
            message,
            ...(details && { details }),
        },
    });
};
