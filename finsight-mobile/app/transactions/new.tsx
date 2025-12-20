import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TransactionForm } from '@/src/features/transactions/components/TransactionForm';
import { useTransactionsStore } from '@/src/features/transactions/store';

export default function NewTransactionScreen() {
    const router = useRouter();
    const add = useTransactionsStore((s) => s.add);

    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">Yeni İşlem</ThemedText>

            <TransactionForm
                onSubmit={({ title, amount, type }) => {
                    const parsed = Number(amount.replace(',', '.'));
                    if (!Number.isFinite(parsed) || parsed <= 0) return;

                    add({ title, amount: parsed, type });
                    router.back();
                }}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, gap: 12 },
});
