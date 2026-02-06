import { Response, NextFunction } from 'express';
import { TaskStatus, Priority } from '../../generated/prisma';
import { z } from 'zod';
import { successResponse, errorResponse } from '../utils/apiResponse';
import { AuthRequest } from '../types';
import prisma from '../lib/prisma';

// 日付バリデーション関数
const dateValidator = (date: string | undefined) => {
    if (!date) return true;
    const parsedDate = new Date(date);
    const minDate = new Date('1900-01-01');
    const maxDate = new Date('2100-12-31');
    return !isNaN(parsedDate.getTime()) && parsedDate >= minDate && parsedDate <= maxDate;
};

// "HH:mm" 形式の時刻バリデーション
const timeValidator = (time: string | undefined) => {
    if (!time) return true;
    const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
    return !!match;
};

// nullをundefinedに変換するヘルパー（Prismaはnullを受け付けないため）
const nullToUndefined = <T>(v: T | null): T | undefined => (v === null ? undefined : v);

// バリデーションスキーマ（nullを許容しundefinedに変換）
const createTaskSchema = z.object({
    title: z.string().min(1, 'タイトルは必須です'),
    description: z.string().optional().nullable().transform(nullToUndefined),
    status: z.nativeEnum(TaskStatus).optional().nullable().transform(nullToUndefined),
    priority: z.nativeEnum(Priority).optional().nullable().transform(nullToUndefined),
    progress: z.union([z.number().min(0).max(100), z.null()]).optional().transform((v) => v ?? undefined),
    startDate: z.string().optional().refine(
        (date) => !date || dateValidator(date),
        '有効な日付を入力してください（1900年1月1日〜2100年12月31日）'
    ),
    dueDate: z.string().optional().refine(
        (date) => !date || dateValidator(date),
        '有効な日付を入力してください（1900年1月1日〜2100年12月31日）'
    ),
    endDate: z.string().optional().refine(
        (date) => !date || dateValidator(date),
        '有効な日付を入力してください（1900年1月1日〜2100年12月31日）'
    ),
    startTime: z.string().optional().refine((t) => !t || timeValidator(t), '有効な時刻を入力してください（HH:mm）').nullable().transform((v) => (v === '' ? undefined : v)),
    endTime: z.string().optional().refine((t) => !t || timeValidator(t), '有効な時刻を入力してください（HH:mm）').nullable().transform((v) => (v === '' ? undefined : v)),
    categoryId: z.string().optional().nullable().transform(nullToUndefined),
    isRecurring: z.boolean().optional(),
    recurringRule: z.string().optional().nullable().transform(nullToUndefined),
    reminderMinutes: z.union([z.number().min(0).max(10080), z.null()]).optional().transform((v) => v ?? undefined), // 最大7日=10080分
    color: z.string().optional().nullable().transform(nullToUndefined),
    tagIds: z.array(z.string()).optional().nullable().transform((v) => v ?? undefined),
    locationLabel: z.string().optional().nullable().transform(nullToUndefined),
    latitude: z.union([z.number().min(-90).max(90), z.null()]).optional().transform((v) => v ?? undefined),
    longitude: z.union([z.number().min(-180).max(180), z.null()]).optional().transform((v) => v ?? undefined),
    notifyWhenNearby: z.boolean().optional().nullable().transform(nullToUndefined),
});
const updateTaskSchema = createTaskSchema.partial();

const updateStatusSchema = z.object({
    status: z.nativeEnum(TaskStatus),
});

const updateProgressSchema = z.object({
    progress: z.number().min(0).max(100),
});

const updateDatesSchema = z.object({
    startDate: z.string().optional().refine((d) => !d || dateValidator(d), '有効な日付を入力してください'),
    dueDate: z.string().optional().refine((d) => !d || dateValidator(d), '有効な日付を入力してください'),
    endDate: z.string().optional().refine((d) => !d || dateValidator(d), '有効な日付を入力してください'),
    startTime: z.string().optional().refine((t) => !t || timeValidator(t), '有効な時刻（HH:mm）').nullable().transform((v) => (v === '' ? undefined : v)),
    endTime: z.string().optional().refine((t) => !t || timeValidator(t), '有効な時刻（HH:mm）').nullable().transform((v) => (v === '' ? undefined : v)),
});

/**
 * タスク一覧取得（フィルタ・ソート・ページネーション対応）
 */
export const getTasks = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const { status, priority, categoryId, search, sortBy = 'createdAt', order = 'desc', page, limit } = req.query;

        // ソートフィールドの検証（SQLインジェクション対策）
        const allowedSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'status', 'title'];
        const validatedSortBy = allowedSortFields.includes(sortBy as string) 
            ? sortBy as string 
            : 'createdAt';
        const validatedOrder = order === 'asc' ? 'asc' : 'desc';

        // ページネーション
        const pageNum = parseInt(page as string) || 1;
        const limitNum = Math.min(parseInt(limit as string) || 20, 100); // 最大100件
        const skip = (pageNum - 1) * limitNum;

        const where: any = {
            userId: req.user.userId,
        };

        if (status) where.status = status;
        if (priority) where.priority = priority;
        if (categoryId) where.categoryId = categoryId;
        if (search) {
            where.OR = [
                { title: { contains: search as string, mode: 'insensitive' } },
                { description: { contains: search as string, mode: 'insensitive' } },
            ];
        }

        // 総件数の取得
        const total = await prisma.task.count({ where });

        const tasks = await prisma.task.findMany({
            where,
            include: {
                category: true,
                tags: {
                    include: {
                        tag: true,
                    },
                },
                subtasks: true,
                milestones: true,
            },
            orderBy: {
                [validatedSortBy]: validatedOrder,
            },
            skip,
            take: limitNum,
        });

        successResponse(res, {
            tasks,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * タスク詳細取得
 */
export const getTaskById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);

        const task = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
            include: {
                category: true,
                tags: {
                    include: {
                        tag: true,
                    },
                },
                subtasks: {
                    orderBy: {
                        order: 'asc',
                    },
                },
                milestones: {
                    orderBy: {
                        date: 'asc',
                    },
                },
            },
        });

        if (!task) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        successResponse(res, task);
    } catch (error) {
        next(error);
    }
};

/**
 * タスク作成
 */
export const createTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const validatedData = createTaskSchema.parse(req.body);
        const { tagIds, ...taskData } = validatedData;

        // Prisma用にnullを除外（Prismaはnullを受け付けないフィールドあり）
        const createData: Record<string, unknown> = {
            ...taskData,
            userId: req.user.userId,
            startDate: taskData.startDate ? new Date(taskData.startDate) : undefined,
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : undefined,
            endDate: taskData.endDate ? new Date(taskData.endDate) : undefined,
            startTime: taskData.startTime ?? undefined,
            endTime: taskData.endTime ?? undefined,
            tags: tagIds && tagIds.length > 0 ? {
                create: tagIds.map((tagId: string) => ({ tagId })),
            } : undefined,
        };
        Object.keys(createData).forEach((k) => {
            if (createData[k] === null) delete createData[k];
        });

        const task = await prisma.task.create({
            data: createData as Parameters<typeof prisma.task.create>[0]['data'],
            include: {
                category: true,
                tags: {
                    include: {
                        tag: true,
                    },
                },
            },
        });

        successResponse(res, task, 'タスクを作成しました', 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};
/**
 * タスク更新
 */
export const updateTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const validatedData = updateTaskSchema.parse(req.body);
        const { tagIds, ...taskData } = validatedData;

        // タスクの所有権確認
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingTask) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        // タグの更新処理
        if (tagIds !== undefined) {
            // 既存のタグを削除
            await prisma.taskTag.deleteMany({
                where: { taskId: id },
            });

            // 新しいタグを追加
            if (tagIds.length > 0) {
                await prisma.taskTag.createMany({
                    data: tagIds.map((tagId: string) => ({
                        taskId: id,
                        tagId,
                    })),
                });
            }
        }

        // Prisma用にnullを除外（Prismaはnullを受け付けないフィールドあり）
        const updateData: Record<string, unknown> = {
            ...taskData,
            startDate: taskData.startDate ? new Date(taskData.startDate) : undefined,
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : undefined,
            endDate: taskData.endDate ? new Date(taskData.endDate) : undefined,
            startTime: taskData.startTime !== undefined ? taskData.startTime : undefined,
            endTime: taskData.endTime !== undefined ? taskData.endTime : undefined,
        };
        Object.keys(updateData).forEach((k) => {
            if (updateData[k] === null) delete updateData[k];
        });

        const task = await prisma.task.update({
            where: { id },
            data: updateData as Parameters<typeof prisma.task.update>[0]['data'],
            include: {
                category: true,
                tags: {
                    include: {
                        tag: true,
                    },
                },
                subtasks: true,
                milestones: true,
            },
        });

        successResponse(res, task, 'タスクを更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * タスク削除
 */
export const deleteTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);

        // タスクの所有権確認
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingTask) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        await prisma.task.delete({
            where: { id },
        });

        successResponse(res, { id }, 'タスクを削除しました');
    } catch (error) {
        next(error);
    }
};

/**
 * タスクステータス更新
 */
export const updateTaskStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }
        const id = String(req.params.id);
        const validatedData = updateStatusSchema.parse(req.body);

        const task = await prisma.task.updateMany({
            where: {
                id,
                userId: req.user.userId,
            },
            data: {
                status: validatedData.status,
            },
        });

        if (task.count === 0) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        const updatedTask = await prisma.task.findUnique({
            where: { id },
            include: {
                category: true,
            },
        });

        successResponse(res, updatedTask, 'ステータスを更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * タスク進捗率更新
 */
export const updateTaskProgress = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const validatedData = updateProgressSchema.parse(req.body);

        const task = await prisma.task.updateMany({
            where: {
                id,
                userId: req.user.userId,
            },
            data: {
                progress: validatedData.progress,
            },
        });

        if (task.count === 0) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        const updatedTask = await prisma.task.findUnique({
            where: { id },
            include: {
                category: true,
            },
        });

        successResponse(res, updatedTask, '進捗率を更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/**
 * タスク日付更新（ドラッグ&ドロップ用）
 */
export const updateTaskDates = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const id = String(req.params.id);
        const validatedData = updateDatesSchema.parse(req.body);

        const dateData: { startDate?: Date; dueDate?: Date; endDate?: Date; startTime?: string | null; endTime?: string | null } = {};
        if (validatedData.startDate !== undefined) dateData.startDate = new Date(validatedData.startDate);
        if (validatedData.dueDate !== undefined) dateData.dueDate = new Date(validatedData.dueDate);
        if (validatedData.endDate !== undefined) dateData.endDate = new Date(validatedData.endDate);
        if (validatedData.startTime !== undefined) dateData.startTime = validatedData.startTime ?? null;
        if (validatedData.endTime !== undefined) dateData.endTime = validatedData.endTime ?? null;

        const task = await prisma.task.updateMany({
            where: {
                id,
                userId: req.user.userId,
            },
            data: dateData,
        });

        if (task.count === 0) {
            errorResponse(res, 'TASK_NOT_FOUND', 'タスクが見つかりません', 404);
            return;
        }

        const updatedTask = await prisma.task.findUnique({
            where: { id },
            include: {
                category: true,
                tags: { include: { tag: true } },
                subtasks: true,
                milestones: true,
            },
        });

        successResponse(res, updatedTask, '日付を更新しました');
    } catch (error) {
        if (error instanceof z.ZodError) {
            errorResponse(res, 'VALIDATION_ERROR', error.errors[0].message, 400, error.errors);
            return;
        }
        next(error);
    }
};

/** CSV 1フィールドのエスケープ */
function escapeCsvField(val: string | null | undefined): string {
    const s = val == null ? '' : String(val);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
}

/** 日付を YYYY-MM-DD に */
function toDateOnly(d: Date | null | undefined): string {
    if (!d) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

/**
 * タスク一覧を CSV でエクスポート（UTF-8 BOM付き）
 * 列: タイトル, 説明, ステータス, 優先度, 開始日, 期限, 完了日, 開始時刻, 終了時刻, カテゴリ, タグ, 色, 作成日, 更新日
 */
export const exportTasksCsv = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            errorResponse(res, 'UNAUTHORIZED', '認証が必要です', 401);
            return;
        }

        const tasks = await prisma.task.findMany({
            where: { userId: req.user.userId },
            include: { category: true, tags: { include: { tag: true } } },
            orderBy: { createdAt: 'desc' },
        });

        const header = ['タイトル', '説明', 'ステータス', '優先度', '開始日', '期限', '完了日', '開始時刻', '終了時刻', 'カテゴリ', 'タグ', '色', '作成日', '更新日'];
        const rows = tasks.map((t) => [
            escapeCsvField(t.title),
            escapeCsvField(t.description),
            escapeCsvField(t.status),
            escapeCsvField(t.priority),
            toDateOnly(t.startDate),
            toDateOnly(t.dueDate),
            toDateOnly(t.endDate),
            escapeCsvField(t.startTime),
            escapeCsvField(t.endTime),
            escapeCsvField(t.category?.name),
            escapeCsvField(t.tags?.map((tt) => tt.tag.name).join(', ')),
            escapeCsvField(t.color),
            toDateOnly(t.createdAt),
            toDateOnly(t.updatedAt),
        ]);
        const csvBody = [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
        const bom = '\uFEFF';
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="tasks-export.csv"');
        res.send(bom + csvBody);
    } catch (error) {
        next(error);
    }
};
