import { useEffect, useState } from 'react';

import { useAuthStore } from '@/src/features/auth/store';
import { createCategory, getCategories, updateCategory } from './api';
import { Category } from './types';

export function useCategories() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadCategories = async () => {
        if (!userId) {
            setError('Kullanici bilgisi bulunamadi.');
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await getCategories(userId);
            setCategories(data);
        } catch (fetchError) {
            console.error(fetchError);
            setError('Kategoriler yuklenemedi.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, [userId]);

    const addCategory = async (name: string) => {
        if (!userId) return;

        setIsSaving(true);
        setError(null);

        try {
            const created = await createCategory(userId, name);
            setCategories((current) => [...current, created]);
            return created;
        } catch (saveError) {
            console.error(saveError);
            setError('Kategori kaydedilemedi.');
            throw saveError;
        } finally {
            setIsSaving(false);
        }
    };

    const editCategory = async (categoryId: string, name: string) => {
        setIsSaving(true);
        setError(null);

        try {
            const updated = await updateCategory(categoryId, name);
            setCategories((current) =>
                current.map((item) => (item.id === updated.id ? updated : item))
            );
            return updated;
        } catch (saveError) {
            console.error(saveError);
            setError('Kategori kaydedilemedi.');
            throw saveError;
        } finally {
            setIsSaving(false);
        }
    };

    return {
        categories,
        isLoading,
        isSaving,
        error,
        addCategory,
        editCategory,
    };
}
