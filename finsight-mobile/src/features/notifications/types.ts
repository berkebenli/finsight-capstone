export type NotificationType = 'info' | 'warning' | 'success' | string;

export type NotificationItem = {
    id: string;
    user_id: string;
    title: string;
    message: string;
    type: NotificationType;
    is_read: boolean;
    created_at: string;
};
