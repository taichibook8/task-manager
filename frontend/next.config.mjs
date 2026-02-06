/** @type {import('next').NextConfig} */
const nextConfig = {
    // サブパスで配信する場合は basePath を設定する。
    // 設定時は静的チャンクは /basePath/_next/... で配信される。
    // basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
};

export default nextConfig;
