import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

// パスワード強度（8文字以上・大文字・小文字・数字・記号を各1文字以上）
const passwordSchema = z.string()
    .min(8, 'パスワードは8文字以上である必要があります')
    .regex(/[A-Z]/, '大文字を1文字以上含めてください')
    .regex(/[a-z]/, '小文字を1文字以上含めてください')
    .regex(/[0-9]/, '数字を1文字以上含めてください')
    .regex(/[^A-Za-z0-9]/, '記号を1文字以上含めてください');

const registerSchema = z.object({
    email: z.string().email('有効なメールアドレスを入力してください'),
    password: passwordSchema,
    name: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email('有効なメールアドレスを入力してください'),
    password: z.string().min(1, 'パスワードを入力してください'),
});

/**
 * ユーザー登録
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // バリデーション
        const validatedData = registerSchema.parse(req.body);

        // メールアドレスの重複チェック
        const existingUser = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (existingUser) {
            errorResponse(res, 'EMAIL_EXISTS', 'このメールアドレスは既に登録されています', 409);
            return;
        }

        // パスワードのハッシュ化
        const hashedPassword = await bcrypt.hash(validatedData.password, 10);

        // ユーザー作成
        const user = await prisma.user.create({
            data: {
                email: validatedData.email,
                password: hashedPassword,
                name: validatedData.name,
            },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            },
        });

        // JWTトークン生成
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not defined');
        }

        const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            secret,
            { expiresIn } as jwt.SignOptions
        );

        successResponse(
            res,
            {
                user,
                token,
            },
            'ユーザー登録が完了しました',
            201
        );
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        // エラーハンドラーミドルウェアに渡す
        next(error);
    }
};

/**
 * ログイン
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // バリデーション
        const validatedData = loginSchema.parse(req.body);

        // ユーザー検索
        const user = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (!user) {
            errorResponse(res, 'INVALID_CREDENTIALS', 'メールアドレスまたはパスワードが正しくありません', 401);
            return;
        }

        // パスワード検証
        const isValidPassword = await bcrypt.compare(validatedData.password, user.password);

        if (!isValidPassword) {
            errorResponse(res, 'INVALID_CREDENTIALS', 'メールアドレスまたはパスワードが正しくありません', 401);
            return;
        }

        // JWTトークン生成
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not defined');
        }

        const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            secret,
            { expiresIn } as jwt.SignOptions
        );

        successResponse(res, {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                createdAt: user.createdAt,
            },
            token,
        }, 'ログインに成功しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        // エラーハンドラーミドルウェアに渡す
        next(error);
    }
};

/**
 * 現在のユーザー情報取得
 */
export const me = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            errorResponse(res, 'USER_NOT_FOUND', 'ユーザーが見つかりません', 404);
            return;
        }

        successResponse(res, user);
    } catch (error) {
        // エラーハンドラーミドルウェアに渡す
        next(error);
    }
};
