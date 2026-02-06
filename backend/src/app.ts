import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';
import categoryRoutes from './routes/categoryRoutes';
import tagRoutes from './routes/tagRoutes';
import templateRoutes from './routes/templateRoutes';
import { errorHandler } from './middleware/errorHandler';

// 環境変数の読み込み
dotenv.config();

const app: Application = express();

// CORS設定（FRONTEND_URL 未設定時は 3000/3001/3002 を許可）
const devOrigins = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'];
const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((u) => u.trim())
    : devOrigins;
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

// レート制限（認証以外のAPI）。ログイン/登録は authLimiter のみ適用するため除外
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分
    max: 100, // 最大100リクエスト
    message: 'リクエストが多すぎます。しばらく待ってから再試行してください。',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path.startsWith('/api/auth'),
});
app.use(generalLimiter);

// ミドルウェア
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ルート
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/templates', templateRoutes);

// ヘルスチェック
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// エラーハンドラー（最後に配置）
app.use(errorHandler);

export default app;
