import { Request, Response, NextFunction } from 'express';
import { Prisma } from '../../generated/prisma';
import { errorResponse } from '../utils/apiResponse';

/**
 * グローバルエラーハンドラーミドルウェア
 */
export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    // エラーの詳細をログに記録（スタックトレース含む）
    console.error('Error:', {
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
        url: req.url,
        method: req.method,
    });

    // Prismaエラー
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        // 開発時はエラー詳細をログ（列なし・テーブルなしなど原因特定に有用）
        if (process.env.NODE_ENV !== 'production') {
            console.error('Prisma error:', err.code, err.message, err.meta);
        }
        // ユニーク制約違反
        if (err.code === 'P2002') {
            errorResponse(
                res,
                'DUPLICATE_ERROR',
                '指定されたデータはすでに存在します',
                409,
                process.env.NODE_ENV === 'development' ? { field: err.meta?.target } : undefined
            );
            return;
        }

        // レコードが見つからない
        if (err.code === 'P2025') {
            errorResponse(res, 'NOT_FOUND', '指定されたデータが見つかりません', 404);
            return;
        }

        // その他のPrismaエラー（列が存在しない等はスキーマとDBの不一致の可能性）
        errorResponse(res, 'DATABASE_ERROR', 'データベースエラーが発生しました', 500);
        return;
    }

    // Prisma検証エラー
    if (err instanceof Prisma.PrismaClientValidationError) {
        errorResponse(res, 'VALIDATION_ERROR', 'データの検証に失敗しました', 400);
        return;
    }

    // 一般的なエラー
    const errorMessage = process.env.NODE_ENV === 'production'
        ? '予期しないエラーが発生しました'
        : err.message;

    errorResponse(
        res,
        'INTERNAL_ERROR',
        errorMessage,
        500
    );
};
