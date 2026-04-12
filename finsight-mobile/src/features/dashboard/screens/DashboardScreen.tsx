import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Href, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCategories } from '@/src/features/categories/hooks';
import { useTransactionsStore } from '@/src/features/transactions/store';
import { ExpensePieChart, type ChartSlice } from '../components/ExpensePieChart';

type PeriodFilter = 'lifetime' | 'month' | 'year';

const PERIOD_OPTIONS: { key: PeriodFilter; label: string }[] = [
    { key: 'lifetime', label: 'Omur boyu' },
    { key: 'month', label: 'Son 1 ay' },
    { key: 'year', label: 'Son 1 yil' },
];

const CHART_COLORS = ['#FF8A65', '#4DB6AC', '#9575CD', '#FDD835', '#64B5F6', '#F06292', '#81C784'];

export function DashboardScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { transactions, isLoading, fetch } = useTransactionsStore();
    const { categories } = useCategories();
    const [period, setPeriod] = useState<PeriodFilter>('month');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        fetch();
    }, [fetch]);

    const filteredTransactions = useMemo(() => {
        const now = new Date();
        return transactions.filter((transaction) => {
            const txDate = new Date(transaction.date);
            if (Number.isNaN(txDate.getTime())) return false;

            if (period === 'month') {
                const cutoff = new Date(now);
                cutoff.setMonth(cutoff.getMonth() - 1);
                return txDate >= cutoff;
            }

            if (period === 'year') {
                const cutoff = new Date(now);
                cutoff.setFullYear(cutoff.getFullYear() - 1);
                return txDate >= cutoff;
            }

            return true;
        });
    }, [period, transactions]);

    const expenses = filteredTransactions.filter((transaction) => transaction.type === 'expense');
    const incomes = filteredTransactions.filter((transaction) => transaction.type === 'income');

    const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
    const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);

    const chartData = useMemo<ChartSlice[]>(() => {
        const categoryMap = new Map<string, number>();

        expenses.forEach((transaction) => {
            const categoryName =
                categories.find((category) => category.id === transaction.categoryId)?.name || 'Kategorisiz';

            categoryMap.set(categoryName, (categoryMap.get(categoryName) ?? 0) + transaction.amount);
        });

        return Array.from(categoryMap.entries())
            .map(([label, value], index) => ({
                label,
                value,
                color: CHART_COLORS[index % CHART_COLORS.length],
            }))
            .sort((a, b) => b.value - a.value);
    }, [categories, expenses]);

    const latestTransactions = filteredTransactions.slice(0, 4);
    const activePeriodLabel = PERIOD_OPTIONS.find((item) => item.key === period)?.label ?? 'Son 1 ay';

    return (
        <ThemedView style={styles.container}>
            <View style={styles.heading}>
                <View style={styles.headingText}>
                    <ThemedText type="title">Dashboard</ThemedText>
                    <ThemedText type="muted">Harcamalarini kategori bazinda takip et.</ThemedText>
                </View>

                <View style={styles.dropdownWrap}>
                    <Pressable
                        onPress={() => setIsMenuOpen((current) => !current)}
                        style={[styles.dropdownTrigger, { borderColor: colors.border, backgroundColor: colors.card }]}
                    >
                        <ThemedText type="defaultSemiBold">{activePeriodLabel}</ThemedText>
                        <Ionicons name={isMenuOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.text} />
                    </Pressable>

                    {isMenuOpen ? (
                        <View style={[styles.dropdownMenu, { borderColor: colors.border, backgroundColor: colors.card }]}>
                            {PERIOD_OPTIONS.map((option) => (
                                <Pressable
                                    key={option.key}
                                    onPress={() => {
                                        setPeriod(option.key);
                                        setIsMenuOpen(false);
                                    }}
                                    style={styles.dropdownItem}
                                >
                                    <ThemedText type={option.key === period ? 'defaultSemiBold' : 'default'}>
                                        {option.label}
                                    </ThemedText>
                                </Pressable>
                            ))}
                        </View>
                    ) : null}
                </View>
            </View>

            <View style={styles.summaryGrid}>
                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="defaultSemiBold">Toplam Gider</ThemedText>
                    <ThemedText style={[styles.money, { color: colors.danger }]}>{formatCurrency(totalExpense)}</ThemedText>
                </ThemedView>

                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="defaultSemiBold">Toplam Gelir</ThemedText>
                    <ThemedText style={[styles.money, { color: colors.success }]}>{formatCurrency(totalIncome)}</ThemedText>
                </ThemedView>
            </View>

            <ThemedView style={[styles.chartCard, { backgroundColor: colors.card }]}>
                <View style={styles.chartHeader}>
                    <ThemedText type="subtitle">Kategori Bazli Harcama</ThemedText>
                    <ThemedText type="muted">{activePeriodLabel}</ThemedText>
                </View>

                <View style={styles.chartSection}>
                    <ExpensePieChart data={chartData} total={totalExpense} />

                    <View style={styles.legend}>
                        {chartData.length === 0 ? (
                            <ThemedText type="muted">Bu filtrede gider kaydi bulunmuyor.</ThemedText>
                        ) : (
                            chartData.map((item) => {
                                const percentage = totalExpense > 0 ? Math.round((item.value / totalExpense) * 100) : 0;
                                return (
                                    <View key={item.label} style={styles.legendItem}>
                                        <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                                        <View style={styles.legendTextBlock}>
                                            <ThemedText type="defaultSemiBold">{item.label}</ThemedText>
                                            <ThemedText type="muted">
                                                {formatCurrency(item.value)} · %{percentage}
                                            </ThemedText>
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </View>
                </View>
            </ThemedView>

            <ThemedView style={[styles.listCard, { backgroundColor: colors.card }]}>
                <View style={styles.listHeader}>
                    <ThemedText type="subtitle">Son Islemler</ThemedText>
                    <Link href={'/transactions/new' as Href}>
                        <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>+ Yeni</ThemedText>
                    </Link>
                </View>

                {isLoading ? (
                    <ThemedText type="muted">Islemler yukleniyor...</ThemedText>
                ) : latestTransactions.length === 0 ? (
                    <ThemedText type="muted">Henuz islem yok.</ThemedText>
                ) : (
                    latestTransactions.map((transaction) => (
                        <View key={transaction.id} style={[styles.transactionRow, { borderColor: colors.border }]}>
                            <View style={styles.transactionText}>
                                <ThemedText type="defaultSemiBold">{transaction.title}</ThemedText>
                                <ThemedText type="muted">{new Date(transaction.date).toLocaleDateString('tr-TR')}</ThemedText>
                            </View>
                            <ThemedText style={{ color: transaction.type === 'income' ? colors.success : colors.danger }}>
                                {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                            </ThemedText>
                        </View>
                    ))
                )}
            </ThemedView>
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
    heading: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
        zIndex: 50,
    },
    headingText: {
        flex: 1,
        gap: 4,
    },
    dropdownWrap: {
        position: 'relative',
        zIndex: 60,
        minWidth: 130,
    },
    dropdownTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    dropdownMenu: {
        position: 'absolute',
        top: 48,
        left: 0,
        right: 0,
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
        zIndex: 70,
        elevation: 8,
    },
    dropdownItem: {
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    summaryGrid: {
        flexDirection: 'row',
        gap: 12,
        zIndex: 1,
    },
    summaryCard: {
        flex: 1,
        padding: 16,
        borderRadius: 18,
        gap: 6,
    },
    money: {
        fontSize: 24,
        fontWeight: '700',
    },
    chartCard: {
        borderRadius: 22,
        padding: 16,
        gap: 16,
        zIndex: 1,
    },
    chartHeader: {
        gap: 4,
    },
    chartSection: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 20,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    legend: {
        flex: 1,
        minWidth: 220,
        gap: 10,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 999,
    },
    legendTextBlock: {
        flex: 1,
        gap: 2,
    },
    listCard: {
        borderRadius: 22,
        padding: 16,
        gap: 12,
        zIndex: 1,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    transactionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    transactionText: {
        gap: 4,
    },
});
