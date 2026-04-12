import { supabase } from '@/src/services/supabase';
import { NotificationItem } from './types';

export const getNotifications = async (userId: string): Promise<NotificationItem[]> => {
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        throw error;
    }

    return (data ?? []) as NotificationItem[];
};
