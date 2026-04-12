import { useEffect, useState } from 'react';

import { useAuthStore } from '@/src/features/auth/store';
import { getNotifications } from './api';
import { NotificationItem } from './types';

export function useNotifications() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadNotifications = async () => {
        if (!userId) {
            setError('Kullanici bilgisi bulunamadi.');
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await getNotifications(userId);
            setNotifications(data);
        } catch (fetchError) {
            console.error(fetchError);
            setError('Bildirimler yuklenemedi.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, [userId]);

    const unreadCount = notifications.filter((item) => !item.is_read).length;

    return {
        notifications,
        isLoading,
        error,
        unreadCount,
        loadNotifications,
    };
}
