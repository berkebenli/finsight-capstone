import { useEffect, useState } from 'react';

import { useAuthStore } from '@/src/features/auth/store';
import { getBudgets } from './api';
import { Budget } from './types';

export function useBudgets() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadBudgets = async () => {
        if (!userId) {
            setError('Kullanici bilgisi bulunamadi.');
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await getBudgets(userId);
            setBudgets(data);
        } catch (fetchError) {
            console.error(fetchError);
            setError('Butceler yuklenemedi.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadBudgets();
    }, [userId]);

    return {
        budgets,
        isLoading,
        error,
        loadBudgets,
    };
}
