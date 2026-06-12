import { ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TransactionForm } from '../components/TransactionForm';
import { useTransactionsStore } from '../store';

export function NewTransactionScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const add = useTransactionsStore((s) => s.add);
    const [error, setError] = useState<string | null>(null);

    return (
        <ThemedView style={styles.screen}>
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <ThemedText type="title">Yeni Islem</ThemedText>

                <TransactionForm
                    submitLabel="Islemi Kaydet"
                    onSubmit={async ({ title, amount, type, description, categoryId, moodTagId }) => {
                        const parsed = Number(amount.replace(',', '.'));
                        if (!Number.isFinite(parsed) || parsed <= 0) return;

                        setError(null);

                        try {
                            await add({
                                title,
                                amount: parsed,
                                type,
                                date: new Date().toISOString(),
                                description,
                                categoryId,
                                moodTagId,
                            });
                            router.back();
                        } catch {
                            setError('İşlem kaydedilemedi. Lütfen tekrar deneyin.');
                        }
                    }}
                />

                {error ? <ThemedText style={{ color: colors.danger }}>{error}</ThemedText> : null}
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    container: { padding: 16, gap: 12, paddingBottom: 32 },
});
