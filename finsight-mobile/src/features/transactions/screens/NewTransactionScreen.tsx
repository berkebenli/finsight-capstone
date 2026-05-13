import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TransactionForm } from '../components/TransactionForm';
import { useTransactionsStore } from '../store';

export function NewTransactionScreen() {
    const router = useRouter();
    const add = useTransactionsStore((s) => s.add);

    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">Yeni Islem</ThemedText>

            <TransactionForm
                submitLabel="Islemi Kaydet"
                onSubmit={({ title, amount, type, description, categoryId, moodTagId }) => {
                    const parsed = Number(amount.replace(',', '.'));
                    if (!Number.isFinite(parsed) || parsed <= 0) return;

                    add({
                        title,
                        amount: parsed,
                        type,
                        date: new Date().toISOString(),
                        description,
                        categoryId,
                        moodTagId,
                    });
                    router.back();
                }}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, gap: 12 },
});
