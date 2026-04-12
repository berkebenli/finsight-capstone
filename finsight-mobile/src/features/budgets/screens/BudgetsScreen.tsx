import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCategories } from '@/src/features/categories/hooks';
import { useBudgets } from '../hooks';

export function BudgetsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { budgets, isLoading, error } = useBudgets();
    const { categories } = useCategories();

    const totalLimit = budgets.reduce((sum, item) => sum + item.limit_amount, 0);
    const totalSpent = budgets.reduce((sum, item) => sum + item.spent_amount, 0);

    return (
        <ThemedView style={styles.container}>
            <View style={styles.header}>
                <ThemedText type="title">Butceler</ThemedText>
                <ThemedText type="muted">Kategori bazli butce limitlerini burada gorebilirsin.</ThemedText>
            </View>

            <View style={styles.summaryRow}>
                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="defaultSemiBold">Toplam Limit</ThemedText>
                    <ThemedText style={styles.summaryAmount}>{formatCurrency(totalLimit)}</ThemedText>
                </ThemedView>

                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="defaultSemiBold">Toplam Harcama</ThemedText>
                    <ThemedText style={[styles.summaryAmount, { color: colors.danger }]}>{formatCurrency(totalSpent)}</ThemedText>
                </ThemedView>
            </View>

            {error ? <ThemedText style={{ color: colors.danger }}>{error}</ThemedText> : null}

            {isLoading ? (
                <View style={styles.centeredState}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={budgets}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }] }>
                            <ThemedText type="defaultSemiBold">Henuz butce yok.</ThemedText>
                            <ThemedText type="muted">Butce kayitlari burada listelenecek.</ThemedText>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const categoryName =
                            categories.find((category) => category.id === item.category_id)?.name || 'Kategorisiz';
                        const progress = item.limit_amount > 0 ? Math.min(item.spent_amount / item.limit_amount, 1) : 0;
                        const remaining = Math.max(item.limit_amount - item.spent_amount, 0);
                        const overBudget = item.spent_amount > item.limit_amount;

                        return (
                            <ThemedView style={[styles.card, { backgroundColor: colors.card }] }>
                                <View style={styles.cardHeader}>
                                    <View style={styles.cardHeaderText}>
                                        <ThemedText type="defaultSemiBold">{categoryName}</ThemedText>
                                        <ThemedText type="muted">{item.period}</ThemedText>
                                    </View>
                                    <ThemedText style={{ color: overBudget ? colors.danger : colors.success }}>
                                        {overBudget ? 'Limit Asildi' : 'Kontrol Altinda'}
                                    </ThemedText>
                                </View>

                                <View style={styles.amountRow}>
                                    <ThemedText type="muted">Harcanan</ThemedText>
                                    <ThemedText type="defaultSemiBold">{formatCurrency(item.spent_amount)}</ThemedText>
                                </View>
                                <View style={styles.amountRow}>
                                    <ThemedText type="muted">Limit</ThemedText>
                                    <ThemedText type="defaultSemiBold">{formatCurrency(item.limit_amount)}</ThemedText>
                                </View>
                                <View style={styles.amountRow}>
                                    <ThemedText type="muted">Kalan</ThemedText>
                                    <ThemedText type="defaultSemiBold">{formatCurrency(remaining)}</ThemedText>
                                </View>

                                <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                                    <View
                                        style={[
                                            styles.progressFill,
                                            {
                                                width: `${progress * 100}%`,
                                                backgroundColor: overBudget ? colors.danger : colors.primary,
                                            },
                                        ]}
                                    />
                                </View>
                            </ThemedView>
                        );
                    }}
                />
            )}
        </ThemedView>
    );
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        maximumFractionDigits: 0,
    }).format(value);
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 14,
    },
    header: {
        gap: 4,
    },
    summaryRow: {
        flexDirection: 'row',
        gap: 12,
    },
    summaryCard: {
        flex: 1,
        padding: 16,
        borderRadius: 18,
        gap: 6,
    },
    summaryAmount: {
        fontSize: 22,
        fontWeight: '700',
    },
    centeredState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        gap: 12,
        paddingBottom: 24,
    },
    emptyCard: {
        borderRadius: 18,
        borderWidth: 1,
        borderStyle: 'dashed',
        padding: 18,
        gap: 6,
    },
    card: {
        borderRadius: 20,
        padding: 16,
        gap: 12,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
    },
    cardHeaderText: {
        gap: 4,
    },
    amountRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    progressTrack: {
        height: 10,
        borderRadius: 999,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 999,
    },
});
