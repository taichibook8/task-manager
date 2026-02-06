'use client';

import { useEffect, useCallback, useRef } from 'react';
import { Task } from '@/lib/types';
import { parseISO, differenceInMinutes } from 'date-fns';

/** 2点間の距離（m）を Haversine で計算 */
function getDistanceMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371000; // 地球の半径（m）
    const toRad = (d: number) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

const LOCATION_REMINDER_THRESHOLD_M = 500;

/**
 * ブラウザ通知の許可をリクエスト
 */
export function requestNotificationPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
        return Promise.resolve('denied');
    }
    if (Notification.permission === 'granted') {
        return Promise.resolve('granted');
    }
    if (Notification.permission !== 'denied') {
        return Notification.requestPermission();
    }
    return Promise.resolve(Notification.permission);
}

/**
 * タスクのリマインダーをチェックし、通知が必要なものを表示
 * 時間ベースのリマインダーと、場所ベースのリマインダー（notifyWhenNearby）の両方を扱う
 */
export function checkAndShowReminders(tasks: Task[]): void {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }

    const now = new Date();
    const safeTasks = Array.isArray(tasks) ? tasks : [];

    // 時間ベースのリマインダー
    safeTasks.forEach((task) => {
        if (!task.dueDate || task.status === 'COMPLETED' || task.status === 'CANCELLED') return;

        const reminderMinutes = task.reminderMinutes ?? 0;
        const dueDate = parseISO(task.dueDate);
        const reminderTime = new Date(dueDate.getTime() - reminderMinutes * 60 * 1000);

        const diff = differenceInMinutes(now, reminderTime);
        if (diff >= 0 && diff <= 5) {
            const notifiedKey = `notified_${task.id}_${reminderTime.getTime()}`;
            if (!sessionStorage.getItem(notifiedKey)) {
                try {
                    new Notification(`タスクのリマインダー: ${task.title}`, {
                        body: `期限: ${dueDate.toLocaleString('ja-JP')}`,
                        icon: '/favicon.ico',
                    });
                    sessionStorage.setItem(notifiedKey, '1');
                } catch (e) {
                    console.warn('Notification failed', e);
                }
            }
        }
    });

    // 場所ベースのリマインダー（notifyWhenNearby が true で緯度・経度があるタスク）
    const locationTasks = safeTasks.filter(
        (t) =>
            t.notifyWhenNearby &&
            t.latitude != null &&
            t.longitude != null &&
            t.status !== 'COMPLETED' &&
            t.status !== 'CANCELLED'
    );
    if (locationTasks.length === 0) return;

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const clat = pos.coords.latitude;
                const clon = pos.coords.longitude;
                locationTasks.forEach((task) => {
                    const dist = getDistanceMeters(clat, clon, task.latitude!, task.longitude!);
                    if (dist <= LOCATION_REMINDER_THRESHOLD_M) {
                        const notifiedKey = `notified_location_${task.id}`;
                        if (!sessionStorage.getItem(notifiedKey)) {
                            try {
                                const label = task.locationLabel ? ` (${task.locationLabel})` : '';
                                new Notification(`付近のタスク: ${task.title}`, {
                                    body: `この場所${label}に紐づいたタスクがあります。`,
                                    icon: '/favicon.ico',
                                });
                                sessionStorage.setItem(notifiedKey, '1');
                            } catch (e) {
                                console.warn('Notification failed', e);
                            }
                        }
                    }
                });
            },
            () => {},
            { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
        );
    }
}

/**
 * リマインダー通知用フック
 * タスク一覧を監視し、期限が近いタスクを通知
 */
export function useNotification(tasks: Task[], intervalMs = 60000) {
    const lastCheckRef = useRef<number>(0);

    const check = useCallback(() => {
        const now = Date.now();
        if (now - lastCheckRef.current < intervalMs / 2) return;
        lastCheckRef.current = now;
        checkAndShowReminders(tasks);
    }, [tasks, intervalMs]);

    useEffect(() => {
        requestNotificationPermission();
    }, []);

    useEffect(() => {
        check();
        const timer = setInterval(check, intervalMs);
        return () => clearInterval(timer);
    }, [check, intervalMs]);
}
