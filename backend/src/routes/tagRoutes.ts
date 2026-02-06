import { Router } from 'express';
import { getTags, createTag, deleteTag } from '../controllers/tagController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// すべてのルートに認証が必要
router.use(authenticateToken);

router.get('/', getTags);
router.post('/', createTag);
router.delete('/:id', deleteTag);

export default router;
