/**
 * 環境変数の検証
 * アプリケーション起動時に必須環境変数の存在を確認
 */
export const validateEnv = (): void => {
    const requiredEnvVars = [
        'DATABASE_URL',
        'JWT_SECRET',
    ];

    const missingVars: string[] = [];

    for (const envVar of requiredEnvVars) {
        if (!process.env[envVar]) {
            missingVars.push(envVar);
        }
    }

    if (missingVars.length > 0) {
        console.error('❌ 必須環境変数が設定されていません:');
        missingVars.forEach((envVar) => {
            console.error(`   - ${envVar}`);
        });
        console.error('\n.envファイルを確認してください。');
        process.exit(1);
    }

    if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
        console.warn('⚠️  JWT_SECRETは32文字以上を推奨します。');
    }
};
