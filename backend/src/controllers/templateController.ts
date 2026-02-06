import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Priority } from '../../generated/prisma';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

const templateItemSchema = z.object({
    title: z.string().min(1, 'タイトルは必須です'),
    description: z.string().optional().nullable(),
    priority: z.nativeEnum(Priority).optional().nullable(),
    order: z.number().optional().nullable(),
});

const createTemplateSchema = z.object({
    name: z.string().min(1, 'テンプレート名は必須です'),
    items: z.array(templateItemSchema).min(1, '1件以上の項目が必要です'),
});

const updateTemplateSchema = z.object({
    name: z.string().min(1).optional(),
    items: z.array(templateItemSchema).optional(),
});

/**
 * テンプレート一覧取得
 */
export const getTemplates = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const templates = await prisma.taskTemplate.findMany({
            where: { userId: req.user.userId },
            include: { items: { orderBy: { order: 'asc' } } },
        });

        successResponse(res, templates);
    } catch (error) {
        next(error);
    }
};

/**
 * テンプレート1件取得
 */
export const getTemplateById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const template = await prisma.taskTemplate.findFirst({
            where: { id, userId: req.user.userId },
            include: { items: { orderBy: { order: 'asc' } } },
        });

        if (!template) {
            errorResponse(res, 'TEMPLATE_NOT_FOUND', 'テンプレートが見つかりません', 404);
            return;
        }

        successResponse(res, template);
    } catch (error) {
        next(error);
    }
};

/**
 * テンプレート作成
 */
export const createTemplate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const validated = createTemplateSchema.parse(req.body);
        const template = await prisma.taskTemplate.create({
            data: {
                userId: req.user.userId,
                name: validated.name,
                items: {
                    create: validated.items.map((item, index) => ({
                        title: item.title,
                        description: item.description ?? undefined,
                        priority: (item.priority ?? 'MEDIUM') as Priority,
                        order: item.order ?? index,
                    })),
                },
            },
            include: { items: { orderBy: { order: 'asc' } } },
        });

        successResponse(res, template, 'テンプレートを作成しました', 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * テンプレート更新
 */
export const updateTemplate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const existing = await prisma.taskTemplate.findFirst({
            where: { id, userId: req.user.userId },
        });

        if (!existing) {
            errorResponse(res, 'TEMPLATE_NOT_FOUND', 'テンプレートが見つかりません', 404);
            return;
        }

        const validated = updateTemplateSchema.parse(req.body);

        if (validated.items !== undefined) {
            await prisma.taskTemplateItem.deleteMany({ where: { templateId: id } });
        }

        const template = await prisma.taskTemplate.update({
            where: { id },
            data: {
                ...(validated.name !== undefined && { name: validated.name }),
                ...(validated.items !== undefined && {
                    items: {
                        create: validated.items.map((item, index) => ({
                            title: item.title,
                            description: item.description ?? undefined,
                            priority: (item.priority ?? 'MEDIUM') as Priority,
                            order: item.order ?? index,
                        })),
                    },
                }),
            },
            include: { items: { orderBy: { order: 'asc' } } },
        });

        successResponse(res, template, 'テンプレートを更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * テンプレート削除
 */
export const deleteTemplate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const existing = await prisma.taskTemplate.findFirst({
            where: { id, userId: req.user.userId },
        });

        if (!existing) {
            errorResponse(res, 'TEMPLATE_NOT_FOUND', 'テンプレートが見つかりません', 404);
            return;
        }

        await prisma.taskTemplate.delete({ where: { id } });
        successResponse(res, { id }, 'テンプレートを削除しました');
    } catch (error) {
        next(error);
    }
};

/**
 * テンプレートからタスクを一括作成
 */
export const createTasksFromTemplate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const template = await prisma.taskTemplate.findFirst({
            where: { id, userId: req.user.userId },
            include: { items: { orderBy: { order: 'asc' } } },
        });

        if (!template) {
            errorResponse(res, 'TEMPLATE_NOT_FOUND', 'テンプレートが見つかりません', 404);
            return;
        }

        const tasks = await prisma.$transaction(
            template.items.map((item) =>
                prisma.task.create({
                    data: {
                        userId: req.user!.userId,
                        title: item.title,
                        description: item.description ?? undefined,
                        priority: item.priority,
                        status: 'TODO',
                    },
                })
            )
        );

        successResponse(res, tasks, 'テンプレートからタスクを作成しました', 201);
    } catch (error) {
        next(error);
    }
};
