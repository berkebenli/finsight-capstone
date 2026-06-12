import { Alert, Platform, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TransactionForm } from '../components/TransactionForm';
import { useTransactionsStore } from '../store';

export function EditTransactionScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const params = useLocalSearchParams<{ id: string }>();
    const transactionId = Array.isArray(params.id) ? params.id[0] : params.id;
    const { transactions, update, remove } = useTransactionsStore();
    const [error, setError] = useState<string | null>(null);

    const transaction = transactions.find((item) => item.id === transactionId);

    const handleDelete = async () => {
        if (!transaction) return;

        const confirmDelete = async () => {
            await remove(transaction.id);
            router.replace('/(tabs)/transactions');
        };

        if (Platform.OS === 'web') {
            const confirmed = window.confirm('Bu islemi silmek istedigine emin misin?');
            if (!confirmed) return;
            await confirmDelete();
            return;
        }

        Alert.alert('Islemi Sil', 'Bu islemi silmek istedigine emin misin?', [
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

    if (!transaction) {
        return (
            <ThemedView style={styles.container}>
                <ThemedText type="title">Islem bulunamadi</ThemedText>
                <ThemedText type="muted">
                    Duzenlemek istedigin islemi goremedik. Islemler listesine donup tekrar deneyebilirsin.
                </ThemedText>
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.screen}>
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <ThemedText type="title">Islemi Duzenle</ThemedText>

                <TransactionForm
                initialValues={{
                    title: transaction.title,
                    amount: String(transaction.amount),
                    type: transaction.type,
                    description: transaction.description,
                    categoryId: transaction.categoryId,
                    moodTagId: transaction.moodTagId,
                }}
                submitLabel="Degisiklikleri Kaydet"
                onSubmit={async ({ title, amount, type, description, categoryId, moodTagId }) => {
                    const parsed = Number(amount.replace(',', '.'));
                    if (!Number.isFinite(parsed) || parsed <= 0) return;

                    setError(null);

                    try {
                        await update(transaction.id, {
                            title,
                            amount: parsed,
                            type,
                            date: transaction.date,
                            description,
                            categoryId,
                            moodTagId,
                        });
                        router.back();
                    } catch {
                        setError('Islem guncellenemedi. Lutfen tekrar deneyin.');
                    }
                }}
                />

                {error ? <ThemedText style={{ color: colors.danger }}>{error}</ThemedText> : null}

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
                        Islemi Sil
                    </ThemedText>
                </Pressable>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    container: { padding: 16, gap: 12, paddingBottom: 32 },
    deleteButton: {
        marginTop: 8,
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
