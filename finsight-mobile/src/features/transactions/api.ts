import { api } from '../../services/api';
import { Transaction } from './types';

export const getTransactions = async (): Promise<Transaction[]> => {
    const response = await api.get('/transactions/');

    return response.data.map((item: any) => ({
        id: item.id,
        title: item.title,
        amount: item.amount,
        type: item.type,
        date: item.created_at,
        description: item.description ?? undefined,
        categoryId: item.category_id ?? undefined,
        moodTagId: item.mood_tag_id ?? undefined,
    }));
};

export const createTransaction = async (data: Omit<Transaction, 'id'>): Promise<Transaction> => {
    const payload = {
        title: data.title,
        amount: data.amount,
        type: data.type,
        description: data.description ?? null,
        category_id: data.categoryId ?? null,
        mood_tag_id: data.moodTagId ?? null,
    };

    const response = await api.post('/transactions/', payload);
    const item = response.data;

    return {
        id: item.id,
        title: item.title,
        amount: item.amount,
        type: item.type,
        date: item.created_at,
        description: item.description ?? undefined,
        categoryId: item.category_id ?? undefined,
        moodTagId: item.mood_tag_id ?? undefined,
    };
};

export const updateTransaction = async (id: string, data: Omit<Transaction, 'id'>): Promise<Transaction> => {
    const payload = {
        title: data.title,
        amount: data.amount,
        type: data.type,
        description: data.description ?? null,
        category_id: data.categoryId ?? null,
        mood_tag_id: data.moodTagId ?? null,
    };

    const response = await api.put(`/transactions/${id}`, payload);
    const item = response.data;

    return {
        id: item.id,
        title: item.title,
        amount: item.amount,
        type: item.type,
        date: item.created_at,
        description: item.description ?? undefined,
        categoryId: item.category_id ?? undefined,
        moodTagId: item.mood_tag_id ?? undefined,
    };
};

export const deleteTransaction = async (id: string): Promise<void> => {
    await api.delete(`/transactions/${id}`);
};
