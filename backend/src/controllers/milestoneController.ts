import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

// 日付バリデーション
const dateValidator = (date: string | undefined) => {
    if (!date) return false;
    const parsedDate = new Date(date);
    return !isNaN(parsedDate.getTime());
};

const createMilestoneSchema = z.object({
    title: z.string().min(1, 'タイトルは必須です'),
    date: z.string().refine(dateValidator, '有効な日付を入力してください'),
});

const updateMilestoneSchema = z.object({
    title: z.string().min(1).optional(),
    date: z.string().optional().refine((d) => !d || dateValidator(d), '有効な日付を入力してください'),
    completed: z.boolean().optional(),
});

/**
 * マイルストーン一覧取得
 */
export const getMilestones = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

        const milestones = await prisma.milestone.findMany({
            where: { taskId },
            orderBy: { date: 'asc' },
        });

        successResponse(res, milestones);
    } catch (error) {
        next(error);
    }
};

/**
 * マイルストーン作成
 */
export const createMilestone = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const taskId = String(req.params.taskId);
        const validatedData = createMilestoneSchema.parse(req.body);

        const task = await prisma.task.findFirst({
            where: { id: taskId, userId: req.user.userId },
        });

        if (!task) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        const milestone = await prisma.milestone.create({
            data: {
                taskId,
                title: validatedData.title,
                date: new Date(validatedData.date),
            },
        });

        successResponse(res, milestone, 'マイルストーンを作成しました', 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * マイルストーン更新
 */
export const updateMilestone = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const validatedData = updateMilestoneSchema.parse(req.body);

        const milestone = await prisma.milestone.findFirst({
            where: { id },
            include: { task: true },
        });

        if (!milestone || milestone.task.userId !== req.user.userId) {
            errorResponse(res, 'MILESTONE_NOT_FOUND', 'マイルストーンが見つかりません', 404);
            return;
        }

        const updated = await prisma.milestone.update({
            where: { id },
            data: {
                ...validatedData,
                date: validatedData.date ? new Date(validatedData.date) : undefined,
            },
        });

        successResponse(res, updated, 'マイルストーンを更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * マイルストーン削除
 */
export const deleteMilestone = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);

        const milestone = await prisma.milestone.findFirst({
            where: { id },
            include: { task: true },
        });

        if (!milestone || milestone.task.userId !== req.user.userId) {
            errorResponse(res, 'MILESTONE_NOT_FOUND', 'マイルストーンが見つかりません', 404);
            return;
        }

        await prisma.milestone.delete({
            where: { id },
        });

        successResponse(res, { id }, 'マイルストーンを削除しました');
    } catch (error) {
        next(error);
    }
};
