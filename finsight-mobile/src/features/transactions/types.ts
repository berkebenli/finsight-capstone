export type TransactionType = 'income' | 'expense';

export type Transaction = {
    id: string;
    title: string;
    amount: number;
    type: TransactionType;
    date: string; // ISO
    description?: string;
    categoryId?: string;
    moodTagId?: string;
};
