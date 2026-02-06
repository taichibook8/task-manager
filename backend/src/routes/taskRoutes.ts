import { Router } from 'express';
import {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    updateTaskProgress,
    updateTaskDates,
    exportTasksCsv,
} from '../controllers/taskController';
import { authenticateToken } from '../middleware/auth';
import subtaskRoutes from './subtaskRoutes';
import milestoneRoutes from './milestoneRoutes';

const router = Router();

// すべてのルートに認証が必要
router.use(authenticateToken);

// エクスポート（/:id より前に定義）
router.get('/export', exportTasksCsv);

// タスクCRUD
router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

// タスクステータス・進捗・日付更新
router.patch('/:id/status', updateTaskStatus);
router.patch('/:id/progress', updateTaskProgress);
router.patch('/:id/dates', updateTaskDates);

// サブタスク・マイルストーン（:taskId でネスト）
router.use('/:taskId/subtasks', subtaskRoutes);
router.use('/:taskId/milestones', milestoneRoutes);

export default router;
