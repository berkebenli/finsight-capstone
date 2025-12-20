import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useMemo, useState } from 'react';

type Props = {
    onSubmit: (data: { title: string; amount: string; type: 'income' | 'expense' }) => void;
};

export function TransactionForm({ onSubmit }: Props) {
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');

    const canSubmit = useMemo(() => title.trim().length > 0 && Number(amount.replace(',', '.')) > 0, [
        title,
        amount,
    ]);

    return (
        <ThemedView style={styles.card}>
            <ThemedText type="subtitle">İşlem Bilgisi</ThemedText>

            <View style={styles.toggleRow}>
                <Pressable
                    onPress={() => setType('expense')}
                    style={[styles.pill, type === 'expense' && styles.pillActive]}
                >
                    <ThemedText type="defaultSemiBold">Gider</ThemedText>
                </Pressable>

                <Pressable
                    onPress={() => setType('income')}
                    style={[styles.pill, type === 'income' && styles.pillActive]}
                >
                    <ThemedText type="defaultSemiBold">Gelir</ThemedText>
                </Pressable>
            </View>

            <View style={styles.field}>
                <ThemedText>Başlık</ThemedText>
                <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Örn: Market" />
            </View>

            <View style={styles.field}>
                <ThemedText>Tutar</ThemedText>
                <TextInput
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                    style={styles.input}
                    placeholder="Örn: 250"
                />
            </View>

            <ThemedText
                type="defaultSemiBold"
                onPress={() => {
                    if (!canSubmit) return;
                    onSubmit({ title: title.trim(), amount, type });
                }}
                style={[styles.submit, !canSubmit && styles.submitDisabled]}
            >
                Kaydet
            </ThemedText>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    card: { padding: 14, borderRadius: 16, gap: 12 },

    toggleRow: { flexDirection: 'row', gap: 10 },
    pill: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 999,
        alignItems: 'center',
        borderWidth: 1,
        opacity: 0.6,
    },
    pillActive: { opacity: 1 },

    field: { gap: 6 },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },

    submit: {
        marginTop: 6,
        paddingVertical: 12,
        textAlign: 'center',
        borderRadius: 12,
        borderWidth: 1,
    },
    submitDisabled: { opacity: 0.5 },
});
