import { create } from 'zustand';

export type Transaction = {
    id: string;
    title: string;
    amount: number;
    type: 'income' | 'expense';
    createdAt: string; // ISO string (Date yerine string daha güvenli)
};

type AddInput = Omit<Transaction, 'id' | 'createdAt'>;

type TransactionsState = {
    transactions: Transaction[];
    add: (data: AddInput) => void;
    remove: (id: string) => void;
    clear: () => void;
};

function uid() {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const useTransactionsStore = create<TransactionsState>((set) => ({
    transactions: [],

    add: (data) =>
        set((state) => ({
            transactions: [
                {
                    id: uid(),
                    createdAt: new Date().toISOString(),
                    ...data,
                },
                ...state.transactions,
            ],
        })),

    remove: (id) =>
        set((state) => ({
            transactions: state.transactions.filter((t) => t.id !== id),
        })),

    clear: () => set({ transactions: [] }),
}));
