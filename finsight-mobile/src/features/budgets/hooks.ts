import { useCallback, useEffect, useState } from 'react';

import { useAuthStore } from '@/src/features/auth/store';
import { createBudget, deleteBudget, getBudgets, updateBudget } from './api';
import { Budget } from './types';

export function useBudgets() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadBudgets = useCallback(async () => {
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
    }, [userId]);

    useEffect(() => {
        loadBudgets();
    }, [userId, loadBudgets]);

    const addBudget = async (payload: { category_id?: string | null; limit_amount: number; period: string }) => {
        if (!userId) {
            setError('Kullanici bilgisi bulunamadi.');
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const created = await createBudget({
                user_id: userId,
                category_id: payload.category_id,
                limit_amount: payload.limit_amount,
                period: payload.period,
            });
            setBudgets((current) => [created, ...current]);
            return created;
        } catch (saveError) {
            console.error(saveError);
            setError('Butce kaydedilemedi.');
            throw saveError;
        } finally {
            setIsSaving(false);
        }
    };

    const editBudget = async (
        id: string,
        payload: { category_id?: string | null; limit_amount: number; period: string; spent_amount?: number }
    ) => {
        setIsSaving(true);
        setError(null);

        try {
            const updated = await updateBudget(id, payload);
            setBudgets((current) => current.map((item) => (item.id === id ? updated : item)));
            return updated;
        } catch (saveError) {
            console.error(saveError);
            setError('Butce guncellenemedi.');
            throw saveError;
        } finally {
            setIsSaving(false);
        }
    };

    const removeBudget = async (id: string) => {
        setIsSaving(true);
        setError(null);

        try {
            await deleteBudget(id);
            setBudgets((current) => current.filter((item) => item.id !== id));
        } catch (deleteError) {
            console.error(deleteError);
            setError('Butce silinemedi.');
            throw deleteError;
        } finally {
            setIsSaving(false);
        }
    };

    return {
        budgets,
        isLoading,
        isSaving,
        error,
        loadBudgets,
        addBudget,
        editBudget,
        removeBudget,
    };
}
