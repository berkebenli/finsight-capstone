import { api } from '../../services/api';
import { Transaction } from './types';

// Backward compatibility types for Frontend
// Backend expects: description, transaction_date, amount, type, category_id
// Frontend uses: title, date, amount, type, categoryId (optional)

export const getTransactions = async (): Promise<Transaction[]> => {
    const response = await api.get('/transactions/');
    // Transform Backend Data to Frontend Model
    return response.data.map((item: any) => ({
        id: item.id,
        title: item.description || 'No Description',
        amount: item.amount,
        type: item.type,
        date: item.transaction_date,
        categoryId: item.category_id?.toString(), // API returns int
    }));
};

export const createTransaction = async (data: Omit<Transaction, 'id'>): Promise<Transaction> => {
    const payload = {
        amount: data.amount,
        description: data.title,
        type: data.type,
        transaction_date: data.date,
        category_id: data.categoryId ? parseInt(data.categoryId) : 1, // Default category if missing
    };

    const response = await api.post('/transactions/', payload);
    const item = response.data;

    return {
        id: item.id,
        title: item.description,
        amount: item.amount,
        type: item.type,
        date: item.transaction_date,
        categoryId: item.category_id?.toString(),
    };
};
