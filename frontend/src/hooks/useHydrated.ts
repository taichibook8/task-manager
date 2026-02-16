'use client';

import { useState, useEffect } from 'react';

/**
 * SSR/ハイドレーション対策: クライアントでマウント済みになるまで false。
 * 初回レンダー（サーバーとクライアント初回）では false なので、
 * この値に依存して「マウント後だけ別の値を出す」ようにすると
 * サーバーとクライアントの出力を揃えられる。
 */
export function useHydrated(): boolean {
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => {
        setHydrated(true);
    }, []);
    return hydrated;
}
