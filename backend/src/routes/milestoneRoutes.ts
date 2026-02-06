import { Router } from 'express';
import { getMilestones, createMilestone, updateMilestone, deleteMilestone } from '../controllers/milestoneController';
import { authenticateToken } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.use(authenticateToken);

router.get('/', getMilestones);
router.post('/', createMilestone);
router.put('/:id', updateMilestone);
router.delete('/:id', deleteMilestone);

export default router;
