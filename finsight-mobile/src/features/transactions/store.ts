import { create } from 'zustand';
import { Transaction } from './types';
import { getTransactions, createTransaction } from './api';

type AddInput = Omit<Transaction, 'id'>;

type TransactionsState = {
    transactions: Transaction[];
    isLoading: boolean;
    error: string | null;
    fetch: () => Promise<void>;
    add: (data: AddInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
    clear: () => void;
};

export const useTransactionsStore = create<TransactionsState>((set, get) => ({
    transactions: [],
    isLoading: false,
    error: null,

    fetch: async () => {
        set({ isLoading: true, error: null });
        try {
            const data = await getTransactions();
            set({ transactions: data, isLoading: false });
        } catch (error) {
            console.error(error);
            set({ isLoading: false, error: "Failed to fetch transactions" });
        }
    },

    add: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const newTx = await createTransaction(data);
            set((state) => ({
                transactions: [newTx, ...state.transactions],
                isLoading: false
            }));
        } catch (error) {
            console.error(error);
            set({ isLoading: false, error: "Failed to create transaction" });
        }
    },

    remove: async (id) => {
        // Optimistic update or API call needed? 
        // Backend didn't specify delete endpoint yet.
        // For MVP, just remove from local state
        set((state) => ({
            transactions: state.transactions.filter((t) => t.id !== id),
        }));
    },

    clear: () => set({ transactions: [] }),
}));
