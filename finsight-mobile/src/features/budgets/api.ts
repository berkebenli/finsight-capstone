import { supabase } from '@/src/services/supabase';
import { Budget } from './types';

export type BudgetPayload = {
    user_id: string;
    category_id?: string | null;
    limit_amount: number;
    spent_amount?: number;
    period: string;
};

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

export const createBudget = async (payload: BudgetPayload): Promise<Budget> => {
    const { data, error } = await supabase
        .from('budgets')
        .insert({
            ...payload,
            spent_amount: payload.spent_amount ?? 0,
        })
        .select('*')
        .single();

    if (error) {
        throw error;
    }

    return data as Budget;
};

export const updateBudget = async (id: string, payload: Omit<BudgetPayload, 'user_id'>): Promise<Budget> => {
    const { data, error } = await supabase
        .from('budgets')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();

    if (error) {
        throw error;
    }

    return data as Budget;
};

export const deleteBudget = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id);

    if (error) {
        throw error;
    }
};
