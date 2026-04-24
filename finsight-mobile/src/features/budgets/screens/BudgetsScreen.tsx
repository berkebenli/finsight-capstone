import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useCallback, useEffect, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCategories } from '@/src/features/categories/hooks';
import { useTransactionsStore } from '@/src/features/transactions/store';
import { useBudgets } from '../hooks';
import { Budget } from '../types';

export function BudgetsScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { budgets, isLoading, error, loadBudgets } = useBudgets();
    const { categories } = useCategories();
    const { transactions, fetch: fetchTransactions } = useTransactionsStore();

    useEffect(() => {
        if (transactions.length === 0) {
            fetchTransactions();
        }
    }, [fetchTransactions, transactions.length]);

    useFocusEffect(
        useCallback(() => {
            loadBudgets();
        }, [loadBudgets])
    );

    const enrichedBudgets = useMemo(() => {
        return budgets.map((budget) => {
            const spentAmount = calculateSpentAmount({
                budget,
                transactions,
            });

            return {
                ...budget,
                liveSpentAmount: spentAmount,
            };
        });
    }, [budgets, transactions]);

    const totalLimit = enrichedBudgets.reduce((sum, item) => sum + item.limit_amount, 0);
    const totalSpent = enrichedBudgets.reduce((sum, item) => sum + item.liveSpentAmount, 0);
    const overBudgetCount = enrichedBudgets.filter((item) => item.liveSpentAmount > item.limit_amount).length;

    return (
        <ThemedView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <ThemedText type="title">Butceler</ThemedText>
                    <ThemedText type="muted">Kategori bazli butce limitlerini burada gorebilirsin.</ThemedText>
                </View>
                <Pressable
                    onPress={() => router.push('/budgets/new' as Href)}
                    style={[styles.addButton, { backgroundColor: colors.primary }]}
                >
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                </Pressable>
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

                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="defaultSemiBold">Riskte</ThemedText>
                    <ThemedText style={[styles.summaryAmount, { color: overBudgetCount > 0 ? colors.danger : colors.success }]}>
                        {overBudgetCount}
                    </ThemedText>
                </ThemedView>
            </View>

            {error ? <ThemedText style={{ color: colors.danger }}>{error}</ThemedText> : null}

            {isLoading ? (
                <View style={styles.centeredState}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={enrichedBudgets}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }] }>
                            <ThemedText type="defaultSemiBold">Henuz butce yok.</ThemedText>
                            <ThemedText type="muted">Sag ustteki + butonuyla ilk butceni olusturabilirsin.</ThemedText>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const categoryName =
                            categories.find((category) => category.id === item.category_id)?.name || 'Kategorisiz';
                        const progress = item.limit_amount > 0 ? Math.min(item.liveSpentAmount / item.limit_amount, 1) : 0;
                        const remaining = Math.max(item.limit_amount - item.liveSpentAmount, 0);
                        const overBudget = item.liveSpentAmount > item.limit_amount;

                        return (
                            <Pressable
                                onPress={() => router.push(`/budgets/${item.id}` as Href)}
                                style={[styles.card, { backgroundColor: colors.card }]}
                            >
                                <View style={styles.cardHeader}>
                                    <View style={styles.cardHeaderText}>
                                        <ThemedText type="defaultSemiBold">{categoryName}</ThemedText>
                                        <ThemedText type="muted">{formatPeriod(item.period)}</ThemedText>
                                    </View>
                                    <View style={styles.cardActions}>
                                        <ThemedText style={{ color: overBudget ? colors.danger : colors.success }}>
                                            {overBudget ? 'Limit Asildi' : 'Kontrol Altinda'}
                                        </ThemedText>
                                        <Ionicons name="chevron-forward" size={18} color={colors.text} />
                                    </View>
                                </View>

                                <View style={styles.amountRow}>
                                    <ThemedText type="muted">Harcanan</ThemedText>
                                    <ThemedText type="defaultSemiBold">{formatCurrency(item.liveSpentAmount)}</ThemedText>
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
                            </Pressable>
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

function formatPeriod(period: string) {
    return period === 'yearly' ? 'Yillik Butce' : 'Aylik Butce';
}

function calculateSpentAmount({
    budget,
    transactions,
}: {
    budget: Budget;
    transactions: { type: 'income' | 'expense'; amount: number; date: string; categoryId?: string }[];
}) {
    const now = new Date();

    return transactions
        .filter((transaction) => transaction.type === 'expense')
        .filter((transaction) => {
            if (budget.category_id && transaction.categoryId !== budget.category_id) {
                return false;
            }

            const txDate = new Date(transaction.date);
            if (Number.isNaN(txDate.getTime())) return false;

            if (budget.period === 'yearly') {
                return txDate.getFullYear() === now.getFullYear();
            }

            return (
                txDate.getFullYear() === now.getFullYear() &&
                txDate.getMonth() === now.getMonth()
            );
        })
        .reduce((sum, transaction) => sum + transaction.amount, 0);
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 14,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
    },
    headerText: {
        flex: 1,
        gap: 4,
    },
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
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
    cardActions: {
        alignItems: 'flex-end',
        gap: 8,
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
