import { supabase } from '@/src/services/supabase';
import { Budget } from './types';

export const getBudgets = async (userId: string): Promise<Budget[]> => {
    const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        throw error;
    }

    return (data ?? []) as Budget[];
};
