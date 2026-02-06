import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

const createSubtaskSchema = z.object({
    title: z.string().min(1, 'タイトルは必須です'),
    order: z.union([z.number(), z.null()]).optional().transform((v) => v ?? undefined),
});

const nullToUndefined = <T>(v: T | null): T | undefined => (v === null ? undefined : v);

const updateSubtaskSchema = z.object({
    title: z.string().min(1).optional().nullable().transform(nullToUndefined),
    completed: z.boolean().optional().nullable().transform(nullToUndefined),
    order: z.union([z.number(), z.null()]).optional().transform((v) => v ?? undefined),
});

/**
 * サブタスク一覧取得
 */
export const getSubtasks = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const taskId = String(req.params.taskId);

        const task = await prisma.task.findFirst({
            where: { id: taskId, userId: req.user.userId },
        });

        if (!task) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        const subtasks = await prisma.subtask.findMany({
            where: { taskId },
            orderBy: { order: 'asc' },
        });

        successResponse(res, subtasks);
    } catch (error) {
        next(error);
    }
};

/**
 * サブタスク作成
 */
export const createSubtask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const taskId = String(req.params.taskId);
        const validatedData = createSubtaskSchema.parse(req.body);

        const task = await prisma.task.findFirst({
            where: { id: taskId, userId: req.user.userId },
        });

        if (!task) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        const maxOrder = await prisma.subtask.aggregate({
            where: { taskId },
            _max: { order: true },
        });
        const order = validatedData.order ?? (maxOrder._max.order ?? -1) + 1;

        const subtask = await prisma.subtask.create({
            data: {
                taskId,
                title: validatedData.title,
                order,
            },
        });

        successResponse(res, subtask, 'サブタスクを作成しました', 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * サブタスク更新
 */
export const updateSubtask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const validatedData = updateSubtaskSchema.parse(req.body);

        const subtask = await prisma.subtask.findFirst({
            where: { id },
            include: { task: true },
        });

        if (!subtask || subtask.task.userId !== req.user.userId) {
            errorResponse(res, 'SUBTASK_NOT_FOUND', 'サブタスクが見つかりません', 404);
            return;
        }

        const updated = await prisma.subtask.update({
            where: { id },
            data: validatedData,
        });

        successResponse(res, updated, 'サブタスクを更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * サブタスク削除
 */
export const deleteSubtask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);

        const subtask = await prisma.subtask.findFirst({
            where: { id },
            include: { task: true },
        });

        if (!subtask || subtask.task.userId !== req.user.userId) {
            errorResponse(res, 'SUBTASK_NOT_FOUND', 'サブタスクが見つかりません', 404);
            return;
        }

        await prisma.subtask.delete({
            where: { id },
        });

        successResponse(res, { id }, 'サブタスクを削除しました');
    } catch (error) {
        next(error);
    }
};
