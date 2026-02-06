import rateLimit from 'express-rate-limit';

/**
 * 認証エンドポイント用のレート制限
 * 成功したリクエストはカウントしない。失敗（401等）もカウントするが、
 * パスワード入力ミスでの再試行に耐えるよう余裕を持たせる。
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分
    max: 60, // 15分あたり60回（失敗リクエストもカウントするため多めに設定）
    skipSuccessfulRequests: true, // 成功したリクエストはカウントしない
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'リクエストが多すぎます。しばらく待ってから再試行してください。',
        },
    },
    standardHeaders: true,
    legacyHeaders: false,
});
