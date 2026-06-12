import { create } from 'zustand';
import { Transaction } from './types';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from './api';

type AddInput = Omit<Transaction, 'id'>;

type TransactionsState = {
    transactions: Transaction[];
    isLoading: boolean;
    error: string | null;
    fetch: () => Promise<void>;
    add: (data: AddInput) => Promise<void>;
    update: (id: string, data: AddInput) => Promise<void>;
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
            throw error;
        }
    },

    update: async (id, data) => {
        set({ isLoading: true, error: null });
        try {
            const updatedTx = await updateTransaction(id, data);
            set((state) => ({
                transactions: state.transactions.map((transaction) =>
                    transaction.id === id ? updatedTx : transaction
                ),
                isLoading: false,
            }));
        } catch (error) {
            console.error(error);
            set({ isLoading: false, error: "Failed to update transaction" });
            throw error;
        }
    },

    remove: async (id) => {
        set({ isLoading: true, error: null });
        try {
            await deleteTransaction(id);
            set((state) => ({
                transactions: state.transactions.filter((t) => t.id !== id),
                isLoading: false,
            }));
        } catch (error) {
            console.error(error);
            set({ isLoading: false, error: "Failed to delete transaction" });
        }
    },

    clear: () => set({ transactions: [] }),
}));
