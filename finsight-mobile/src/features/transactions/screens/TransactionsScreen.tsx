import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCategories } from '@/src/features/categories/hooks';
import { useMoodTags } from '@/src/features/moodTags/hooks';
import { useTransactionsStore } from '../store';
import { SpendingNature, TransactionType } from '../types';

type TypeFilter = 'all' | TransactionType;

const FILTER_OPTIONS: { key: TypeFilter; label: string }[] = [
    { key: 'all', label: 'Tumu' },
    { key: 'expense', label: 'Gider' },
    { key: 'income', label: 'Gelir' },
];

const NATURE_LABELS: Record<SpendingNature, string> = {
    essential: 'İhtiyaç',
    impulsive: 'Dürtüsel',
    goal_oriented: 'Hedef odaklı',
    unknown: 'Belirsiz',
};

export function TransactionsScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { categories } = useCategories();
    const { moodTags } = useMoodTags();
    const { transactions, isLoading, error, fetch } = useTransactionsStore();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<TypeFilter>('all');

    useEffect(() => {
        fetch();
    }, [fetch]);

    const filteredTransactions = useMemo(() => {
        const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');

        return transactions.filter((item) => {
            const categoryName = categories.find((category) => category.id === item.categoryId)?.name ?? '';
            const moodTagName = moodTags.find((moodTag) => moodTag.id === item.moodTagId)?.name ?? '';
            const matchesType = filter === 'all' ? true : item.type === filter;
            const matchesQuery =
                normalizedQuery.length === 0 ||
                item.title.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
                (item.description ?? '').toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
                categoryName.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
                moodTagName.toLocaleLowerCase('tr-TR').includes(normalizedQuery);

            return matchesType && matchesQuery;
        });
    }, [categories, filter, moodTags, query, transactions]);

    const summary = useMemo(() => {
        const income = filteredTransactions
            .filter((item) => item.type === 'income')
            .reduce((sum, item) => sum + item.amount, 0);
        const expense = filteredTransactions
            .filter((item) => item.type === 'expense')
            .reduce((sum, item) => sum + item.amount, 0);

        return {
            income,
            expense,
            balance: income - expense,
        };
    }, [filteredTransactions]);

    return (
        <ThemedView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <ThemedText type="title">Islemler</ThemedText>
                    <ThemedText type="muted">Bu hesaba ait tum islemler burada listelenir.</ThemedText>
                </View>
                <Pressable
                    onPress={() => router.push('/transactions/new' as Href)}
                    style={[styles.addButton, { backgroundColor: colors.primary }]}
                >
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                </Pressable>
            </View>

            {error ? <ThemedText style={{ color: colors.danger }}>{error}</ThemedText> : null}
            {isLoading && transactions.length === 0 ? <ThemedText>Yukleniyor...</ThemedText> : null}

            <View style={styles.summaryRow}>
                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="muted">Toplam Gelir</ThemedText>
                    <ThemedText type="defaultSemiBold" style={{ color: colors.success }}>
                        {formatAmount(summary.income)}
                    </ThemedText>
                </ThemedView>
                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="muted">Toplam Gider</ThemedText>
                    <ThemedText type="defaultSemiBold" style={{ color: colors.danger }}>
                        {formatAmount(summary.expense)}
                    </ThemedText>
                </ThemedView>
                <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="muted">Net</ThemedText>
                    <ThemedText
                        type="defaultSemiBold"
                        style={{ color: summary.balance >= 0 ? colors.success : colors.danger }}
                    >
                        {summary.balance >= 0 ? '+' : '-'}{formatAmount(Math.abs(summary.balance))}
                    </ThemedText>
                </ThemedView>
            </View>

            <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Baslik, aciklama veya kategori ara"
                placeholderTextColor={colorScheme === 'dark' ? '#94A3B8' : '#64748B'}
                style={[
                    styles.searchInput,
                    {
                        borderColor: colors.border,
                        color: colors.text,
                        backgroundColor: colors.card,
                    },
                ]}
            />

            <View style={styles.filterRow}>
                {FILTER_OPTIONS.map((option) => {
                    const isActive = filter === option.key;
                    return (
                        <Pressable
                            key={option.key}
                            onPress={() => setFilter(option.key)}
                            style={[
                                styles.filterChip,
                                {
                                    borderColor: isActive ? colors.primary : colors.border,
                                    backgroundColor: isActive ? `${colors.primary}18` : colors.card,
                                },
                            ]}
                        >
                            <ThemedText
                                type="defaultSemiBold"
                                style={{ color: isActive ? colors.primary : colors.text }}
                            >
                                {option.label}
                            </ThemedText>
                        </Pressable>
                    );
                })}
            </View>

            <FlatList
                data={filteredTransactions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
                        <ThemedText type="defaultSemiBold">
                            {transactions.length === 0 ? 'Henuz islem yok.' : 'Bu filtrede sonuc bulunamadi.'}
                        </ThemedText>
                        <ThemedText type="muted">
                            {transactions.length === 0
                                ? 'Sag ustteki + butonu ile yeni islem ekleyebilirsin.'
                                : 'Arama veya filtreleri degistirerek tekrar deneyebilirsin.'}
                        </ThemedText>
                    </View>
                }
                renderItem={({ item }) => {
                    const categoryName =
                        categories.find((category) => category.id === item.categoryId)?.name ?? 'Kategorisiz';
                    const moodTag = moodTags.find((tag) => tag.id === item.moodTagId);

                    return (
                        <Pressable
                            onPress={() => router.push(`/transactions/${item.id}` as Href)}
                            style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}
                        >
                            <View style={styles.cardTopRow}>
                                <View style={styles.cardTitleBlock}>
                                    <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                                    <ThemedText type="muted">{formatDate(item.date)}</ThemedText>
                                </View>

                                <View style={styles.amountBlock}>
                                    <ThemedText
                                        type="defaultSemiBold"
                                        style={{ color: item.type === 'income' ? colors.success : colors.danger }}
                                    >
                                        {item.type === 'income' ? '+' : '-'}{formatAmount(item.amount)}
                                    </ThemedText>
                                    <Ionicons name="chevron-forward" size={18} color={colors.text} />
                                </View>
                            </View>

                            <View style={styles.metaRow}>
                                <View
                                    style={[
                                        styles.badge,
                                        {
                                            backgroundColor:
                                                item.type === 'income' ? `${colors.success}18` : `${colors.danger}18`,
                                        },
                                    ]}
                                >
                                    <ThemedText
                                        type="muted"
                                        style={{ color: item.type === 'income' ? colors.success : colors.danger }}
                                    >
                                        {item.type === 'income' ? 'Gelir' : 'Gider'}
                                    </ThemedText>
                                </View>

                                <View style={[styles.badge, { backgroundColor: `${colors.primary}14` }]}>
                                    <ThemedText type="muted" style={{ color: colors.primary }}>
                                        {categoryName}
                                    </ThemedText>
                                </View>

                                {moodTag ? (
                                    <View style={[styles.badge, { backgroundColor: `${moodTag.color_code || colors.accent}18` }]}>
                                        <ThemedText type="muted" style={{ color: moodTag.color_code || colors.accent }}>
                                            {moodTag.emoji ? `${moodTag.emoji} ` : ''}{moodTag.name}
                                        </ThemedText>
                                    </View>
                                ) : null}

                                {item.spendingNature ? (
                                    <View style={[styles.badge, { backgroundColor: `${colors.accent}18` }]}>
                                        <ThemedText type="muted" style={{ color: colors.accent }}>
                                            {NATURE_LABELS[item.spendingNature]}
                                        </ThemedText>
                                    </View>
                                ) : null}

                                {item.sentimentScore !== undefined ? (
                                    <View style={[styles.badge, { backgroundColor: `${colors.primary}12` }]}>
                                        <ThemedText type="muted" style={{ color: colors.primary }}>
                                            Duygu %{Math.round(item.sentimentScore * 100)}
                                        </ThemedText>
                                    </View>
                                ) : null}
                            </View>

                            {item.description ? (
                                <ThemedText numberOfLines={2} type="muted">
                                    {item.description}
                                </ThemedText>
                            ) : null}
                        </Pressable>
                    );
                }}
            />
        </ThemedView>
    );
}

function formatAmount(value: number) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        maximumFractionDigits: 0,
    }).format(value);
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date(value));
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 16,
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
        gap: 10,
        marginBottom: 14,
    },
    summaryCard: {
        flex: 1,
        borderRadius: 18,
        padding: 14,
        gap: 6,
    },
    searchInput: {
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 12,
    },
    filterRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 14,
    },
    filterChip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    list: { gap: 12, paddingBottom: 24 },
    card: {
        borderWidth: 1,
        borderRadius: 18,
        padding: 16,
        gap: 10,
    },
    emptyCard: {
        borderRadius: 18,
        borderWidth: 1,
        borderStyle: 'dashed',
        padding: 18,
        gap: 6,
    },
    cardTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardTitleBlock: {
        flex: 1,
        gap: 4,
        paddingRight: 10,
    },
    amountBlock: {
        alignItems: 'flex-end',
        gap: 6,
    },
    metaRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    badge: {
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
});
