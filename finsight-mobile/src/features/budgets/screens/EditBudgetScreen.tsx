import { Alert, Platform, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCategories } from '@/src/features/categories/hooks';
import { BudgetComposer } from '../components/BudgetComposer';
import { useBudgets } from '../hooks';

type BudgetPeriod = 'monthly' | 'yearly';

export function EditBudgetScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const params = useLocalSearchParams<{ id: string }>();
    const budgetId = Array.isArray(params.id) ? params.id[0] : params.id;
    const { categories } = useCategories();
    const { budgets, editBudget, removeBudget, isSaving, loadBudgets, isLoading } = useBudgets();
    const [draftLimit, setDraftLimit] = useState('');
    const [draftPeriod, setDraftPeriod] = useState<BudgetPeriod>('monthly');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);

    const budget = budgets.find((item) => item.id === budgetId);

    useEffect(() => {
        if (!budget && !isLoading) {
            loadBudgets();
        }
    }, [budget, isLoading, loadBudgets]);

    useEffect(() => {
        if (!budget) return;

        setDraftLimit(String(budget.limit_amount));
        setDraftPeriod(budget.period === 'yearly' ? 'yearly' : 'monthly');
        setSelectedCategoryId(budget.category_id ?? undefined);
    }, [budget]);

    const handleSubmit = async () => {
        if (!budget) return;

        const parsedLimit = Number(draftLimit.replace(',', '.'));
        if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) return;

        try {
            await editBudget(budget.id, {
                category_id: selectedCategoryId ?? null,
                limit_amount: parsedLimit,
                period: draftPeriod,
                spent_amount: budget.spent_amount,
            });
            router.back();
        } catch {
            // Hook error state handles it.
        }
    };

    const handleDelete = async () => {
        if (!budget) return;

        const confirmDelete = async () => {
            await removeBudget(budget.id);
            router.replace('/(tabs)/budgets');
        };

        if (Platform.OS === 'web') {
            const confirmed = window.confirm('Bu butceyi silmek istedigine emin misin?');
            if (!confirmed) return;
            await confirmDelete();
            return;
        }

        Alert.alert('Butceyi Sil', 'Bu butceyi silmek istedigine emin misin?', [
            { text: 'Iptal', style: 'cancel' },
            {
                text: 'Sil',
                style: 'destructive',
                onPress: () => {
                    void confirmDelete();
                },
            },
        ]);
    };

    if (!budget && isLoading) {
        return (
            <ThemedView style={styles.container}>
                <ThemedText type="title">Butce yukleniyor</ThemedText>
                <ThemedText type="muted">Duzenleme ekrani hazirlaniyor.</ThemedText>
            </ThemedView>
        );
    }

    if (!budget) {
        return (
            <ThemedView style={styles.container}>
                <ThemedText type="title">Butce bulunamadi</ThemedText>
                <ThemedText type="muted">
                    Duzenlemek istedigin butceye su an ulasamadik. Listeye donup tekrar deneyebilirsin.
                </ThemedText>
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">Butceyi Duzenle</ThemedText>

            <BudgetComposer
                categories={categories}
                draftLimit={draftLimit}
                draftPeriod={draftPeriod}
                selectedCategoryId={selectedCategoryId}
                isEditing
                isSaving={isSaving}
                onChangeLimit={setDraftLimit}
                onChangePeriod={setDraftPeriod}
                onSelectCategory={setSelectedCategoryId}
                onCancel={() => router.back()}
                onSubmit={handleSubmit}
            />

            <Pressable
                onPress={() => {
                    void handleDelete();
                }}
                style={[
                    styles.deleteButton,
                    {
                        borderColor: colors.danger,
                        backgroundColor: `${colors.danger}12`,
                    },
                ]}
            >
                <ThemedText type="defaultSemiBold" style={{ color: colors.danger }}>
                    Butceyi Sil
                </ThemedText>
            </Pressable>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 12,
    },
    deleteButton: {
        marginTop: 8,
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
