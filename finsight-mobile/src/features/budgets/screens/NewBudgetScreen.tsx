import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCategories } from '@/src/features/categories/hooks';
import { BudgetComposer } from '../components/BudgetComposer';
import { useBudgets } from '../hooks';

type BudgetPeriod = 'monthly' | 'yearly';

export function NewBudgetScreen() {
    const router = useRouter();
    const { categories } = useCategories();
    const { addBudget, isSaving } = useBudgets();
    const [draftLimit, setDraftLimit] = useState('');
    const [draftPeriod, setDraftPeriod] = useState<BudgetPeriod>('monthly');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);

    const handleSubmit = async () => {
        const parsedLimit = Number(draftLimit.replace(',', '.'));
        if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) return;

        try {
            await addBudget({
                category_id: selectedCategoryId ?? null,
                limit_amount: parsedLimit,
                period: draftPeriod,
            });
            router.back();
        } catch {
            // Hook error state handles it.
        }
    };

    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">Yeni Butce</ThemedText>

            <BudgetComposer
                categories={categories}
                draftLimit={draftLimit}
                draftPeriod={draftPeriod}
                selectedCategoryId={selectedCategoryId}
                isEditing={false}
                isSaving={isSaving}
                onChangeLimit={setDraftLimit}
                onChangePeriod={setDraftPeriod}
                onSelectCategory={setSelectedCategoryId}
                onCancel={() => router.back()}
                onSubmit={handleSubmit}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 12,
    },
});
