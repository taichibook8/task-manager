import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, JWTPayload } from '../types';
import { errorResponse } from '../utils/apiResponse';

/**
 * JWT認証ミドルウェア
 */
export const authenticateToken = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            errorResponse(res, 'UNAUTHORIZED', '認証トークンが提供されていません', 401);
            return;
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not defined');
        }

        const decoded = jwt.verify(token, secret) as JWTPayload;
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            errorResponse(res, 'INVALID_TOKEN', '無効な認証トークンです', 401);
            return;
        }

        if (error instanceof jwt.TokenExpiredError) {
            errorResponse(res, 'TOKEN_EXPIRED', '認証トークンの有効期限が切れています', 401);
            return;
        }

        errorResponse(res, 'AUTHENTICATION_ERROR', '認証エラーが発生しました', 500);
    }
};
