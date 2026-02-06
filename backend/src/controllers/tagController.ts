import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

// バリデーションスキーマ
const createTagSchema = z.object({
    name: z.string().min(1, 'タグ名は必須です'),
    color: z.string().regex(/^#[0-9A-F]{6}$/i, '有効な色コードを入力してください').optional(),
});

/**
 * タグ一覧取得
 */
export const getTags = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const tags = await prisma.tag.findMany({
            where: {
                userId: req.user.userId,
            },
            include: {
                _count: {
                    select: {
                        tasks: true,
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });

        successResponse(res, tags);
    } catch (error) {
        next(error);
    }
};

/**
 * タグ作成
 */
export const createTag = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const validatedData = createTagSchema.parse(req.body);

        const tag = await prisma.tag.create({
            data: {
                ...validatedData,
                userId: req.user.userId,
            },
        });

        successResponse(res, tag, 'タグを作成しました', 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * タグ削除
 */
export const deleteTag = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);

        // タグの所有権確認
        const existingTag = await prisma.tag.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingTag) {
            errorResponse(res, 'TAG_NOT_FOUND', 'タグが見つかりません', 404);
            return;
        }

        // タグを削除（TaskTagは自動削除される）
        await prisma.tag.delete({
            where: { id },
        });

        successResponse(res, { id }, 'タグを削除しました');
    } catch (error) {
        next(error);
    }
};
