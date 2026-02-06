import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Axiosクライアントの作成
const apiClient: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// リクエストインターセプター（認証トークンの追加）
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// レスポンスインターセプター（エラーハンドリング）
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            // サーバーからのエラーレスポンス
            const status = error.response.status;
            let errorData = error.response.data;

            // 429: レート制限超過時はメッセージを統一（body が期待形でない場合のフォールバック）
            if (status === 429) {
                const message =
                    errorData?.error?.message ||
                    (typeof errorData === 'string' ? errorData : null) ||
                    'リクエストが多すぎます。しばらく待ってから再試行してください。';
                errorData = {
                    success: false,
                    error: { code: 'RATE_LIMIT_EXCEEDED', message },
                };
            }

            // 401: ログイン/登録APIの場合はリダイレクトしない（認証失敗メッセージを表示するため）
            const requestUrl = error.config?.url ?? '';
            const isAuthEndpoint = requestUrl.includes('auth/login') || requestUrl.includes('auth/register');
            if (status === 401 && !isAuthEndpoint) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }

            return Promise.reject(errorData);
        } else if (error.request) {
            // リクエストは送信されたがレスポンスがない
            return Promise.reject({
                success: false,
                error: {
                    code: 'NETWORK_ERROR',
                    message: 'ネットワークエラーが発生しました',
                },
            });
        } else {
            // リクエスト設定時のエラー
            return Promise.reject({
                success: false,
                error: {
                    code: 'REQUEST_ERROR',
                    message: 'リクエストエラーが発生しました',
                },
            });
        }
    }
);

export default apiClient;
