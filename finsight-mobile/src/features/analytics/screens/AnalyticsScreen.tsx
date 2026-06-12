import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCategories } from '@/src/features/categories/hooks';
import { useTransactionsStore } from '@/src/features/transactions/store';
import { Transaction } from '@/src/features/transactions/types';

type PeriodFilter = 'month' | 'quarter' | 'lifetime';

const PERIOD_OPTIONS: { key: PeriodFilter; label: string }[] = [
    { key: 'month', label: 'Son 1 ay' },
    { key: 'quarter', label: 'Son 3 ay' },
    { key: 'lifetime', label: 'Tümü' },
];

const NATURE_LABELS = {
    essential: 'İhtiyaç',
    impulsive: 'Dürtüsel',
    goal_oriented: 'Hedef odaklı',
    unknown: 'Belirsiz',
} as const;

export function AnalyticsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { transactions, isLoading, fetch } = useTransactionsStore();
    const { categories } = useCategories();
    const [period, setPeriod] = useState<PeriodFilter>('month');

    useEffect(() => {
        void fetch();
    }, [fetch]);

    const expenses = useMemo(
        () => filterByPeriod(transactions, period).filter((item) => item.type === 'expense'),
        [period, transactions]
    );
    const previousExpenses = useMemo(
        () => filterPreviousPeriod(transactions, period).filter((item) => item.type === 'expense'),
        [period, transactions]
    );

    const analytics = useMemo(() => {
        const totalExpense = sumAmounts(expenses);
        const analyzed = expenses.filter((item) => item.sentimentScore !== undefined);
        const averageSentiment = analyzed.length
            ? analyzed.reduce((sum, item) => sum + (item.sentimentScore ?? 0), 0) / analyzed.length
            : null;
        const impulsive = expenses.filter((item) => item.spendingNature === 'impulsive');
        const essential = expenses.filter((item) => item.spendingNature === 'essential');
        const lowMood = expenses.filter(
            (item) => item.sentimentScore !== undefined && item.sentimentScore < 0.4
        );

        const categoryTotals = new Map<string, number>();
        expenses.forEach((item) => {
            const name =
                categories.find((category) => category.id === item.categoryId)?.name ?? 'Kategorisiz';
            categoryTotals.set(name, (categoryTotals.get(name) ?? 0) + item.amount);
        });

        const topCategories = Array.from(categoryTotals.entries())
            .map(([name, amount]) => ({ name, amount }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 4);

        return {
            totalExpense,
            averageSentiment,
            analyzedCount: analyzed.length,
            impulsiveAmount: sumAmounts(impulsive),
            impulsiveCount: impulsive.length,
            essentialAmount: sumAmounts(essential),
            lowMoodAmount: sumAmounts(lowMood),
            lowMoodCount: lowMood.length,
            topCategories,
        };
    }, [categories, expenses]);

    const previousAnalytics = useMemo(() => {
        const impulsive = previousExpenses.filter((item) => item.spendingNature === 'impulsive');
        return {
            totalExpense: sumAmounts(previousExpenses),
            impulsiveAmount: sumAmounts(impulsive),
        };
    }, [previousExpenses]);

    const monthlyTrend = useMemo(() => buildMonthlyTrend(transactions), [transactions]);
    const moodSpending = useMemo(() => buildMoodSpending(expenses), [expenses]);
    const impulsiveRate = analytics.totalExpense
        ? analytics.impulsiveAmount / analytics.totalExpense
        : 0;
    const essentialRate = analytics.totalExpense
        ? analytics.essentialAmount / analytics.totalExpense
        : 0;
    const expenseChange = calculateChange(
        analytics.totalExpense,
        previousAnalytics.totalExpense,
        period
    );
    const impulsiveChange = calculateChange(
        analytics.impulsiveAmount,
        previousAnalytics.impulsiveAmount,
        period
    );
    const possibleSaving = analytics.impulsiveAmount * 0.2;
    const maxTrendAmount = Math.max(...monthlyTrend.map((item) => item.amount), 1);
    const summary = buildPeriodSummary({
        expenseChange,
        impulsiveRate,
        averageSentiment: analytics.averageSentiment,
    });

    return (
        <ThemedView style={styles.screen}>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.heading}>
                    <View style={styles.headingText}>
                        <ThemedText type="title">Harcama Analizi</ThemedText>
                        <ThemedText type="muted">
                            Harcama davranışını ve duygusal eğilimlerini keşfet.
                        </ThemedText>
                    </View>
                    <Ionicons name="sparkles-outline" size={28} color={colors.primary} />
                </View>

                <View style={styles.periodRow}>
                    {PERIOD_OPTIONS.map((option) => {
                        const isSelected = option.key === period;
                        return (
                            <Pressable
                                key={option.key}
                                onPress={() => setPeriod(option.key)}
                                style={[
                                    styles.periodChip,
                                    {
                                        borderColor: isSelected ? colors.primary : colors.border,
                                        backgroundColor: isSelected ? `${colors.primary}18` : colors.card,
                                    },
                                ]}
                            >
                                <ThemedText
                                    type="defaultSemiBold"
                                    style={{ color: isSelected ? colors.primary : colors.text }}
                                >
                                    {option.label}
                                </ThemedText>
                            </Pressable>
                        );
                    })}
                </View>

                {isLoading && transactions.length === 0 ? (
                    <ThemedText>Analiz hazırlanıyor...</ThemedText>
                ) : expenses.length === 0 ? (
                    <ThemedView style={[styles.emptyCard, { backgroundColor: colors.card }]}>
                        <Ionicons name="bar-chart-outline" size={32} color={colors.primary} />
                        <ThemedText type="subtitle">Henüz analiz edilecek gider yok</ThemedText>
                        <ThemedText type="muted">
                            İşlem ekledikçe duygu ve harcama davranışı analizleri burada görünecek.
                        </ThemedText>
                    </ThemedView>
                ) : (
                    <>
                        <ThemedView
                            style={[
                                styles.heroCard,
                                {
                                    backgroundColor: `${summary.color(colors)}18`,
                                    borderColor: `${summary.color(colors)}55`,
                                },
                            ]}
                        >
                            <View style={styles.heroIcon}>
                                <Ionicons
                                    name={summary.icon}
                                    size={28}
                                    color={summary.color(colors)}
                                />
                            </View>
                            <View style={styles.heroText}>
                                <ThemedText type="subtitle">{summary.title}</ThemedText>
                                <ThemedText>{summary.description}</ThemedText>
                            </View>
                        </ThemedView>

                        <View style={styles.summaryGrid}>
                            <MetricCard
                                label="Toplam gider"
                                value={formatCurrency(analytics.totalExpense)}
                                icon="wallet-outline"
                                color={colors.danger}
                                comparison={formatComparison(expenseChange)}
                            />
                            <MetricCard
                                label="Ortalama duygu"
                                value={
                                    analytics.averageSentiment === null
                                        ? 'Veri yok'
                                        : `%${Math.round(analytics.averageSentiment * 100)}`
                                }
                                icon="happy-outline"
                                color={sentimentColor(analytics.averageSentiment, colors)}
                            />
                            <MetricCard
                                label="Dürtüsel harcama"
                                value={formatCurrency(analytics.impulsiveAmount)}
                                icon="flash-outline"
                                color={colors.accent}
                                comparison={formatComparison(impulsiveChange)}
                            />
                            <MetricCard
                                label="Düşük ruh halinde"
                                value={formatCurrency(analytics.lowMoodAmount)}
                                icon="rainy-outline"
                                color={colors.primary}
                            />
                        </View>

                        <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                            <View style={styles.sectionHeader}>
                                <View>
                                    <ThemedText type="subtitle">6 aylık harcama trendi</ThemedText>
                                    <ThemedText type="muted">Aylık toplam gider değişimi</ThemedText>
                                </View>
                                <Ionicons name="trending-up-outline" size={22} color={colors.primary} />
                            </View>
                            <View style={styles.trendChart}>
                                {monthlyTrend.map((item) => {
                                    const height = Math.max((item.amount / maxTrendAmount) * 120, 4);
                                    return (
                                        <View key={item.key} style={styles.trendColumn}>
                                            <ThemedText type="muted">{compactCurrency(item.amount)}</ThemedText>
                                            <View style={[styles.trendTrack, { backgroundColor: colors.border }]}>
                                                <View
                                                    style={[
                                                        styles.trendBar,
                                                        {
                                                            height,
                                                            backgroundColor: colors.primary,
                                                        },
                                                    ]}
                                                />
                                            </View>
                                            <ThemedText type="muted">{item.label}</ThemedText>
                                        </View>
                                    );
                                })}
                            </View>
                        </ThemedView>

                        <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                            <ThemedText type="subtitle">Harcama niteliği</ThemedText>
                            <NatureBar
                                label={NATURE_LABELS.impulsive}
                                amount={analytics.impulsiveAmount}
                                rate={impulsiveRate}
                                color={colors.accent}
                            />
                            <NatureBar
                                label={NATURE_LABELS.essential}
                                amount={analytics.essentialAmount}
                                rate={essentialRate}
                                color={colors.success}
                            />
                        </ThemedView>

                        <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                            <View style={styles.sectionHeader}>
                                <View>
                                    <ThemedText type="subtitle">Duygu ve harcama ilişkisi</ThemedText>
                                    <ThemedText type="muted">Ruh haline göre ortalama işlem tutarı</ThemedText>
                                </View>
                                <Ionicons name="heart-outline" size={22} color={colors.accent} />
                            </View>
                            {moodSpending.map((item) => (
                                <View key={item.label} style={styles.moodRow}>
                                    <View style={[styles.moodIcon, { backgroundColor: `${item.color(colors)}18` }]}>
                                        <Ionicons name={item.icon} size={20} color={item.color(colors)} />
                                    </View>
                                    <View style={styles.moodText}>
                                        <ThemedText type="defaultSemiBold">{item.label}</ThemedText>
                                        <ThemedText type="muted">{item.count} işlem</ThemedText>
                                    </View>
                                    <ThemedText type="defaultSemiBold" style={{ color: item.color(colors) }}>
                                        {formatCurrency(item.average)}
                                    </ThemedText>
                                </View>
                            ))}
                        </ThemedView>

                        <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                            <ThemedText type="subtitle">En çok harcanan kategoriler</ThemedText>
                            {analytics.topCategories.map((category) => (
                                <NatureBar
                                    key={category.name}
                                    label={category.name}
                                    amount={category.amount}
                                    rate={
                                        analytics.totalExpense
                                            ? category.amount / analytics.totalExpense
                                            : 0
                                    }
                                    color={colors.primary}
                                />
                            ))}
                        </ThemedView>

                        <ThemedView style={[styles.insightCard, { backgroundColor: `${colors.primary}12` }]}>
                            <View style={styles.insightTitle}>
                                <Ionicons name="bulb-outline" size={22} color={colors.primary} />
                                <ThemedText type="subtitle">Kısa içgörü</ThemedText>
                            </View>
                            <ThemedText>
                                {buildInsight({
                                    impulsiveRate,
                                    impulsiveCount: analytics.impulsiveCount,
                                    lowMoodCount: analytics.lowMoodCount,
                                    topCategory: analytics.topCategories[0]?.name,
                                    analyzedCount: analytics.analyzedCount,
                                })}
                            </ThemedText>
                        </ThemedView>

                        <ThemedView
                            style={[
                                styles.savingCard,
                                {
                                    backgroundColor: `${colors.success}14`,
                                    borderColor: `${colors.success}55`,
                                },
                            ]}
                        >
                            <View style={styles.savingHeader}>
                                <View style={[styles.savingIcon, { backgroundColor: `${colors.success}20` }]}>
                                    <Ionicons name="leaf-outline" size={24} color={colors.success} />
                                </View>
                                <View style={styles.savingTitle}>
                                    <ThemedText type="subtitle">Tasarruf fırsatı</ThemedText>
                                    <ThemedText type="muted">Küçük bir hedef, ölçülebilir sonuç</ThemedText>
                                </View>
                            </View>
                            <ThemedText>
                                Dürtüsel harcamalarını %20 azaltırsan bu dönemde yaklaşık{' '}
                                <ThemedText type="defaultSemiBold" style={{ color: colors.success }}>
                                    {formatCurrency(possibleSaving)}
                                </ThemedText>{' '}
                                biriktirebilirsin.
                            </ThemedText>
                            <View style={[styles.savingProgress, { backgroundColor: colors.border }]}>
                                <View
                                    style={[
                                        styles.savingProgressFill,
                                        { backgroundColor: colors.success, width: '20%' },
                                    ]}
                                />
                            </View>
                        </ThemedView>
                    </>
                )}
            </ScrollView>
        </ThemedView>
    );
}

function MetricCard({
    label,
    value,
    icon,
    color,
    comparison,
}: {
    label: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    comparison?: string;
}) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    return (
        <ThemedView style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <Ionicons name={icon} size={22} color={color} />
            <ThemedText type="muted">{label}</ThemedText>
            <ThemedText type="subtitle" style={{ color }}>{value}</ThemedText>
            {comparison ? <ThemedText type="muted">{comparison}</ThemedText> : null}
        </ThemedView>
    );
}

function NatureBar({
    label,
    amount,
    rate,
    color,
}: {
    label: string;
    amount: number;
    rate: number;
    color: string;
}) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const percentage = Math.round(rate * 100);

    return (
        <View style={styles.barBlock}>
            <View style={styles.barHeader}>
                <ThemedText type="defaultSemiBold">{label}</ThemedText>
                <ThemedText type="muted">{formatCurrency(amount)} · %{percentage}</ThemedText>
            </View>
            <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                <View
                    style={[
                        styles.barFill,
                        {
                            backgroundColor: color,
                            width: `${Math.max(percentage, percentage > 0 ? 4 : 0)}%`,
                        },
                    ]}
                />
            </View>
        </View>
    );
}

function filterByPeriod(transactions: Transaction[], period: PeriodFilter) {
    if (period === 'lifetime') return transactions;

    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - (period === 'month' ? 1 : 3));

    return transactions.filter((item) => new Date(item.date) >= cutoff);
}

function filterPreviousPeriod(transactions: Transaction[], period: PeriodFilter) {
    if (period === 'lifetime') return [];

    const months = period === 'month' ? 1 : 3;
    const end = new Date();
    end.setMonth(end.getMonth() - months);
    const start = new Date(end);
    start.setMonth(start.getMonth() - months);

    return transactions.filter((item) => {
        const date = new Date(item.date);
        return date >= start && date < end;
    });
}

function sumAmounts(transactions: Transaction[]) {
    return transactions.reduce((sum, item) => sum + item.amount, 0);
}

function calculateChange(current: number, previous: number, period: PeriodFilter) {
    if (period === 'lifetime' || previous <= 0) return null;
    return ((current - previous) / previous) * 100;
}

function formatComparison(change: number | null) {
    if (change === null) return undefined;
    if (Math.abs(change) < 1) return 'Önceki dönemle aynı';
    return `Önceki döneme göre %${Math.abs(Math.round(change))} ${change > 0 ? 'arttı' : 'azaldı'}`;
}

function buildMonthlyTrend(transactions: Transaction[]) {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
        const year = date.getFullYear();
        const month = date.getMonth();
        const amount = transactions
            .filter((item) => {
                const itemDate = new Date(item.date);
                return (
                    item.type === 'expense' &&
                    itemDate.getFullYear() === year &&
                    itemDate.getMonth() === month
                );
            })
            .reduce((sum, item) => sum + item.amount, 0);

        return {
            key: `${year}-${month}`,
            label: new Intl.DateTimeFormat('tr-TR', { month: 'short' }).format(date),
            amount,
        };
    });
}

function buildMoodSpending(expenses: Transaction[]) {
    const groups = [
        {
            label: 'Pozitif ruh hali',
            icon: 'sunny-outline' as const,
            matches: (item: Transaction) =>
                item.sentimentScore !== undefined && item.sentimentScore > 0.6,
            color: (colors: typeof Colors.light | typeof Colors.dark) => colors.success,
        },
        {
            label: 'Nötr ruh hali',
            icon: 'remove-circle-outline' as const,
            matches: (item: Transaction) =>
                item.sentimentScore !== undefined &&
                item.sentimentScore >= 0.4 &&
                item.sentimentScore <= 0.6,
            color: (colors: typeof Colors.light | typeof Colors.dark) => colors.primary,
        },
        {
            label: 'Düşük ruh hali',
            icon: 'rainy-outline' as const,
            matches: (item: Transaction) =>
                item.sentimentScore !== undefined && item.sentimentScore < 0.4,
            color: (colors: typeof Colors.light | typeof Colors.dark) => colors.danger,
        },
    ];

    return groups.map((group) => {
        const items = expenses.filter(group.matches);
        return {
            ...group,
            count: items.length,
            average: items.length ? sumAmounts(items) / items.length : 0,
        };
    });
}

function buildPeriodSummary({
    expenseChange,
    impulsiveRate,
    averageSentiment,
}: {
    expenseChange: number | null;
    impulsiveRate: number;
    averageSentiment: number | null;
}) {
    if (impulsiveRate >= 0.4) {
        return {
            title: 'Dürtüsel harcamalar dikkat çekiyor',
            description: `Giderlerinin %${Math.round(impulsiveRate * 100)} kadarı dürtüsel sınıfında. Bu alan tasarruf için en güçlü fırsatın olabilir.`,
            icon: 'flash-outline' as const,
            color: (colors: typeof Colors.light | typeof Colors.dark) => colors.accent,
        };
    }
    if (expenseChange !== null && expenseChange > 10) {
        return {
            title: 'Harcamaların önceki döneme göre yükseldi',
            description: `Toplam giderin %${Math.round(expenseChange)} arttı. Kategori dağılımını inceleyerek artışın kaynağını görebilirsin.`,
            icon: 'trending-up-outline' as const,
            color: (colors: typeof Colors.light | typeof Colors.dark) => colors.danger,
        };
    }
    if (averageSentiment !== null && averageSentiment < 0.4) {
        return {
            title: 'Duygusal harcama sinyali var',
            description: 'Bu dönemde harcamalarındaki ortalama duygu skoru düşük. Tetikleyici durumları fark etmek bütçe kontrolünü kolaylaştırabilir.',
            icon: 'heart-dislike-outline' as const,
            color: (colors: typeof Colors.light | typeof Colors.dark) => colors.danger,
        };
    }
    return {
        title: 'Harcama görünümün dengeli',
        description: 'Bu dönemde belirgin bir risk sinyali görünmüyor. Trendleri izlemeye devam ederek dengenin korunduğunu görebilirsin.',
        icon: 'checkmark-circle-outline' as const,
        color: (colors: typeof Colors.light | typeof Colors.dark) => colors.success,
    };
}

function buildInsight({
    impulsiveRate,
    impulsiveCount,
    lowMoodCount,
    topCategory,
    analyzedCount,
}: {
    impulsiveRate: number;
    impulsiveCount: number;
    lowMoodCount: number;
    topCategory?: string;
    analyzedCount: number;
}) {
    if (analyzedCount === 0) {
        return 'Duygusal içgörü için yeni işlemlerini açıklama yazarak kaydet.';
    }
    if (impulsiveRate >= 0.4) {
        return `Giderlerinin %${Math.round(impulsiveRate * 100)} kadarı dürtüsel görünüyor. Özellikle alışverişten önce kısa bir bekleme süresi bütçeni koruyabilir.`;
    }
    if (lowMoodCount > 0) {
        return `${lowMoodCount} harcama düşük ruh haliyle ilişkili görünüyor. Bu işlemleri birlikte incelemek tekrar eden tetikleyicileri fark etmene yardımcı olabilir.`;
    }
    if (topCategory) {
        return `Bu dönemde en yüksek gider kategorin ${topCategory}. ${impulsiveCount === 0 ? 'Dürtüsel harcama görünmüyor.' : `Toplam ${impulsiveCount} dürtüsel işlem tespit edildi.`}`;
    }
    return 'Harcama dağılımın dengeli görünüyor. Daha güçlü içgörüler için işlem açıklamalarını ayrıntılı yazabilirsin.';
}

function sentimentColor(
    score: number | null,
    colors: typeof Colors.light | typeof Colors.dark
) {
    if (score === null) return colors.text;
    if (score < 0.4) return colors.danger;
    if (score > 0.6) return colors.success;
    return colors.primary;
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        maximumFractionDigits: 0,
    }).format(value);
}

function compactCurrency(value: number) {
    if (value >= 1000) {
        return `₺${(value / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}B`;
    }
    return `₺${Math.round(value)}`;
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    container: { padding: 16, paddingBottom: 32, gap: 16 },
    heading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    headingText: { flex: 1, gap: 4 },
    periodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    periodChip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 9,
    },
    heroCard: {
        borderWidth: 1,
        borderRadius: 22,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    heroIcon: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroText: { flex: 1, gap: 5 },
    summaryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    metricCard: {
        flexBasis: '47%',
        flexGrow: 1,
        minWidth: 150,
        borderRadius: 18,
        padding: 14,
        gap: 5,
    },
    card: {
        borderRadius: 20,
        padding: 16,
        gap: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    trendChart: {
        height: 170,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 8,
    },
    trendColumn: {
        flex: 1,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 5,
    },
    trendTrack: {
        height: 120,
        width: '72%',
        maxWidth: 42,
        borderRadius: 10,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    trendBar: {
        width: '100%',
        borderRadius: 10,
    },
    barBlock: { gap: 7 },
    barHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    barTrack: {
        height: 9,
        borderRadius: 999,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 999,
    },
    insightCard: {
        borderRadius: 20,
        padding: 16,
        gap: 10,
    },
    insightTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    moodRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    moodIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    moodText: { flex: 1, gap: 2 },
    savingCard: {
        borderWidth: 1,
        borderRadius: 22,
        padding: 16,
        gap: 14,
    },
    savingHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    savingIcon: {
        width: 44,
        height: 44,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    savingTitle: { flex: 1, gap: 3 },
    savingProgress: {
        height: 9,
        borderRadius: 999,
        overflow: 'hidden',
    },
    savingProgressFill: {
        height: '100%',
        borderRadius: 999,
    },
    emptyCard: {
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        gap: 8,
    },
});
