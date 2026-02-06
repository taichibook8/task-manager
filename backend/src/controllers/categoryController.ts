import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

// バリデーションスキーマ
const createCategorySchema = z.object({
    name: z.string().min(1, 'カテゴリ名は必須です'),
    color: z.string().regex(/^#[0-9A-F]{6}$/i, '有効な色コードを入力してください').optional(),
    icon: z.string().optional(),
    contextType: z.enum(['WORK', 'PERSONAL']).optional().nullable(),
    parentId: z.string().optional(),
});

const updateCategorySchema = createCategorySchema.partial();

/**
 * 循環参照をチェックする再帰関数
 * @param categoryId チェック対象のカテゴリID
 * @param newParentId 新しい親カテゴリID
 * @param visited 訪問済みカテゴリIDのセット（循環検出用）
 * @returns 循環参照がある場合true
 */
const checkCircularReference = async (
    categoryId: string,
    newParentId: string,
    visited: Set<string> = new Set()
): Promise<boolean> => {
    // 自分自身を親に設定しようとしている場合
    if (categoryId === newParentId) {
        return true;
    }

    // 既に訪問済みの場合は循環参照
    if (visited.has(newParentId)) {
        return true;
    }

    // 新しい親カテゴリを取得
    const parentCategory = await prisma.category.findUnique({
        where: { id: newParentId },
        select: { id: true, parentId: true },
    });

    if (!parentCategory) {
        return false;
    }

    // 親カテゴリが自分自身を指している場合
    if (parentCategory.id === categoryId) {
        return true;
    }

    // 親カテゴリにさらに親がある場合、再帰的にチェック
    if (parentCategory.parentId) {
        visited.add(newParentId);
        return await checkCircularReference(categoryId, parentCategory.parentId, visited);
    }

    return false;
};

/**
 * カテゴリ一覧取得
 */
export const getCategories = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const categories = await prisma.category.findMany({
            where: {
                userId: req.user.userId,
            },
            include: {
                parent: true,
                children: true,
                _count: {
                    select: {
                        tasks: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        successResponse(res, categories);
    } catch (error) {
        next(error);
    }
};

/**
 * カテゴリ詳細取得
 */
export const getCategoryById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);

        const category = await prisma.category.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
            include: {
                parent: true,
                children: true,
                tasks: {
                    take: 10,
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });

        if (!category) {
            errorResponse(res, 'CATEGORY_NOT_FOUND', 'カテゴリが見つかりません', 404);
            return;
        }

        successResponse(res, category);
    } catch (error) {
        next(error);
    }
};

/**
 * カテゴリ作成
 */
export const createCategory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const validatedData = createCategorySchema.parse(req.body);

        // 親カテゴリが指定されている場合、存在確認と循環参照チェック
        if (validatedData.parentId) {
            const parentCategory = await prisma.category.findFirst({
                where: {
                    id: validatedData.parentId,
                    userId: req.user.userId,
                },
            });

            if (!parentCategory) {
                errorResponse(res, 'PARENT_NOT_FOUND', '親カテゴリが見つかりません', 404);
                return;
            }

            // 循環参照チェック（新規作成時は自分自身をチェックする必要はないが、将来の拡張に備えて）
            // 新規作成時は親カテゴリが自分自身になることはないため、チェックは不要
        }

        const category = await prisma.category.create({
            data: {
                ...validatedData,
                userId: req.user.userId,
            },
            include: {
                parent: true,
            },
        });

        successResponse(res, category, 'カテゴリを作成しました', 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * カテゴリ更新
 */
export const updateCategory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }
        const id = String(req.params.id);
        const validatedData = updateCategorySchema.parse(req.body);

        // カテゴリの所有権確認
        const existingCategory = await prisma.category.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingCategory) {
            errorResponse(res, 'CATEGORY_NOT_FOUND', 'カテゴリが見つかりません', 404);
            return;
        }

        // 親カテゴリの循環参照チェック（再帰的）
        if (validatedData.parentId) {
            const hasCircularRef = await checkCircularReference(id, validatedData.parentId);
            if (hasCircularRef) {
                errorResponse(res, 'CIRCULAR_REFERENCE', '循環参照が検出されました。親カテゴリを変更できません', 400);
                return;
            }
        }

        const category = await prisma.category.update({
            where: { id },
            data: validatedData,
            include: {
                parent: true,
                children: true,
            },
        });

        successResponse(res, category, 'カテゴリを更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * カテゴリ削除
 */
export const deleteCategory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        // カテゴリの所有権確認
        const existingCategory = await prisma.category.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
            include: {
                _count: {
                    select: {
                        tasks: true,
                        children: true,
                    },
                },
            },
        });

        if (!existingCategory) {
            errorResponse(res, 'CATEGORY_NOT_FOUND', 'カテゴリが見つかりません', 404);
            return;
        }

        // 子カテゴリがある場合は削除不可
        if (existingCategory._count.children > 0) {
            errorResponse(res, 'HAS_CHILDREN', '子カテゴリが存在するため削除できません', 400);
            return;
        }

        // タスクが紐付いている場合、カテゴリをnullに設定
        if (existingCategory._count.tasks > 0) {
            await prisma.task.updateMany({
                where: {
                    categoryId: String(id),
                },
                data: {
                    categoryId: null,
                },
            });
        }

        await prisma.category.delete({
            where: { id },
        });

        successResponse(res, { id }, 'カテゴリを削除しました');
    } catch (error) {
        next(error);
    }
};
