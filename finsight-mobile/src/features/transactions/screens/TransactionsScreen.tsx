import { useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Href, useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTransactionsStore } from '../store';

export function TransactionsScreen() {
    const router = useRouter();
    const { transactions, isLoading, error, fetch } = useTransactionsStore();

    useEffect(() => {
        fetch();
    }, [fetch]);

    return (
        <ThemedView style={styles.container}>
            <View style={styles.header}>
                <ThemedText type="title">Islemler</ThemedText>
                <Pressable onPress={() => router.push('/transactions/new' as Href)} style={styles.addButton}>
                    <ThemedText type="defaultSemiBold">Yeni</ThemedText>
                </Pressable>
            </View>

            {error ? <ThemedText>{error}</ThemedText> : null}
            {isLoading && transactions.length === 0 ? <ThemedText>Yukleniyor...</ThemedText> : null}

            <FlatList
                data={transactions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<ThemedText>Henuz islem yok.</ThemedText>}
                renderItem={({ item }) => (
                    <View style={styles.card}>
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
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    addButton: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    list: { gap: 12, paddingBottom: 24 },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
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
