import { supabase } from '@/src/services/supabase';
import { Category } from './types';

export const getCategories = async (userId: string): Promise<Category[]> => {
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

    if (error) throw error;

    return (data ?? []) as Category[];
};

export const createCategory = async (userId: string, name: string): Promise<Category> => {
    const { data, error } = await supabase
        .from('categories')
        .insert({ user_id: userId, name })
        .select('*')
        .single();

    if (error) throw error;

    return data as Category;
};

export const updateCategory = async (categoryId: string, name: string): Promise<Category> => {
    const { data, error } = await supabase
        .from('categories')
        .update({ name })
        .eq('id', categoryId)
        .select('*')
        .single();

    if (error) throw error;

    return data as Category;
};
