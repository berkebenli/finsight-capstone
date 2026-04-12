import { useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTransactionsStore } from '../store';

export function TransactionsScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { transactions, isLoading, error, fetch } = useTransactionsStore();

    useEffect(() => {
        fetch();
    }, [fetch]);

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

            <FlatList
                data={transactions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
                        <ThemedText type="defaultSemiBold">Henuz islem yok.</ThemedText>
                        <ThemedText type="muted">Sag ustteki + butonu ile yeni islem ekleyebilirsin.</ThemedText>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}>
                        <View style={styles.row}>
                            <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                            <ThemedText style={item.type === 'income' ? styles.income : styles.expense}>
                                {item.type === 'income' ? '+' : '-'}{item.amount}
                            </ThemedText>
                        </View>
                        <ThemedText>{new Date(item.date).toLocaleDateString('tr-TR')}</ThemedText>
                    </View>
                )}
            />
        </ThemedView>
    );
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
    list: { gap: 12, paddingBottom: 24 },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        gap: 6,
    },
    emptyCard: {
        borderRadius: 18,
        borderWidth: 1,
        borderStyle: 'dashed',
        padding: 18,
        gap: 6,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    income: { color: '#0f9d58' },
    expense: { color: '#d93025' },
});
