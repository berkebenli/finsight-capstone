import { api } from '../../services/api';
import { Transaction, TransactionAnalysis } from './types';

const mapTransaction = (item: any): Transaction => ({
    id: item.id,
    title: item.title,
    amount: item.amount,
    type: item.type,
    date: item.created_at,
    description: item.description ?? undefined,
    categoryId: item.category_id ?? undefined,
    moodTagId: item.mood_tag_id ?? undefined,
    sentimentScore: item.sentiment_score ?? undefined,
    spendingNature: item.spending_nature ?? undefined,
});

export const getTransactions = async (): Promise<Transaction[]> => {
    const response = await api.get('/transactions/');

    return response.data.map(mapTransaction);
};

export const analyzeTransaction = async (description: string): Promise<TransactionAnalysis> => {
    const response = await api.post('/transactions/analyze', { description });

    return {
        sentimentScore: response.data.sentiment_score,
        spendingNature: response.data.spending_nature,
        moodSuggestion: response.data.mood_suggestion,
        analysisSource: response.data.analysis_source,
        suggestedTitle: response.data.suggested_title ?? undefined,
        suggestedAmount: response.data.suggested_amount ?? undefined,
        suggestedCategory: response.data.suggested_category ?? undefined,
        suggestedMoodTag: response.data.suggested_mood_tag ?? undefined,
    };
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

    return mapTransaction(item);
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

    return mapTransaction(item);
};

export const deleteTransaction = async (id: string): Promise<void> => {
    await api.delete(`/transactions/${id}`);
};
