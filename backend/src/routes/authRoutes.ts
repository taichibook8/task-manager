import { Router } from 'express';
import { register, login, me } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

// 公開ルート（レート制限付き）
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

// 認証が必要なルート
router.get('/me', authenticateToken, me);

export default router;
