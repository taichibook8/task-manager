import app from './app';
import prisma from './lib/prisma';
import { validateEnv } from './utils/envValidator';

const DEFAULT_PORT = 3001;
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : DEFAULT_PORT;

/**
 * サーバー起動（EADDRINUSE 時は代替ポートでリトライ）
 */
const startServer = async () => {
    try {
        // 環境変数の検証
        validateEnv();

        // Prisma接続確認
        await prisma.$connect();
        console.log('✅ Database connected successfully');

        const tryListen = (port: number): Promise<void> =>
            new Promise((resolve, reject) => {
                const server = app.listen(port, () => {
                    console.log(`🚀 Server is running on http://localhost:${port}`);
                    console.log(`📊 Health check: http://localhost:${port}/health`);
                    console.log(`🔐 Auth API: http://localhost:${port}/api/auth`);
                    console.log(`📝 Tasks API: http://localhost:${port}/api/tasks`);
                    if (port !== DEFAULT_PORT) {
                        console.log('');
                        console.log('⚠️  ポート' + DEFAULT_PORT + 'が使用中のため ' + port + ' で起動しました。');
                        console.log('   フロントの .env に NEXT_PUBLIC_API_URL=http://localhost:' + port + '/api を設定してください。');
                        console.log('   または、ポート' + DEFAULT_PORT + 'を使っているプロセスを終了してから再起動してください。');
                    }
                    resolve();
                });
                server.on('error', (err: NodeJS.ErrnoException) => {
                    server.close();
                    if (err.code === 'EADDRINUSE') {
                        console.warn('⚠️  ポート ' + port + ' は使用中です。');
                        reject(err);
                    } else {
                        reject(err);
                    }
                });
            });

        let lastError: Error | null = null;
        for (let p = PORT; p < PORT + 5; p++) {
            try {
                await tryListen(p);
                return;
            } catch (err) {
                lastError = err as Error;
                if ((err as NodeJS.ErrnoException).code !== 'EADDRINUSE') break;
            }
        }
        console.error('❌ ポート ' + PORT + '～' + (PORT + 4) + ' がすべて使用中です。');
        console.error('   使用中のプロセスを終了してから再試行してください。');
        console.error('   PowerShell: Get-NetTCPConnection -LocalPort ' + DEFAULT_PORT + ' -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }');
        if (lastError) console.error(lastError.message);
        process.exit(1);
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

/**
 * グレースフルシャットダウン
 */
const shutdown = async () => {
    console.log('\n⏳ Shutting down gracefully...');

    try {
        await prisma.$disconnect();
        console.log('✅ Database disconnected');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
};

// シグナルハンドラー
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// サーバー起動
startServer();
