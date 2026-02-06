import { Router } from 'express';
import { getSubtasks, createSubtask, updateSubtask, deleteSubtask } from '../controllers/subtaskController';
import { authenticateToken } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.use(authenticateToken);

router.get('/', getSubtasks);
router.post('/', createSubtask);
router.put('/:id', updateSubtask);
router.delete('/:id', deleteSubtask);

export default router;
