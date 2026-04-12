import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { useMemo, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCategories } from '@/src/features/categories/hooks';

type Props = {
    onSubmit: (data: {
        title: string;
        amount: string;
        type: 'income' | 'expense';
        description?: string;
        categoryId?: string;
    }) => void;
};

export function TransactionForm({ onSubmit }: Props) {
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
    const { categories, isLoading } = useCategories();

    const canSubmit = useMemo(() => title.trim().length > 0 && Number(amount.replace(',', '.')) > 0, [
        title,
        amount,
    ]);

    return (
        <ThemedView style={styles.card}>
            <ThemedText type="subtitle">Islem Bilgisi</ThemedText>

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
                <ThemedText>Baslik</ThemedText>
                <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Orn: Market" />
            </View>

            <View style={styles.field}>
                <ThemedText>Tutar</ThemedText>
                <TextInput
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                    style={styles.input}
                    placeholder="Orn: 250"
                />
            </View>

            <View style={styles.field}>
                <ThemedText>Kategori</ThemedText>
                {isLoading ? (
                    <ThemedText type="muted">Kategoriler yukleniyor...</ThemedText>
                ) : categories.length === 0 ? (
                    <ThemedText type="muted">Henuz kategori yok. Profil > Kategorilerim'den ekleyebilirsin.</ThemedText>
                ) : (
                    <View style={styles.categoryList}>
                        {categories.map((category) => (
                            <Pressable
                                key={category.id}
                                onPress={() => setCategoryId((current) => current === category.id ? undefined : category.id)}
                                style={[styles.categoryChip, categoryId === category.id && styles.categoryChipActive]}
                            >
                                <ThemedText type="defaultSemiBold">{category.name}</ThemedText>
                            </Pressable>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.field}>
                <ThemedText>Aciklama</ThemedText>
                <TextInput
                    value={description}
                    onChangeText={setDescription}
                    style={[styles.input, styles.textArea]}
                    placeholder="Orn: Mutfak alisverisi yapildi"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                />
            </View>

            <ThemedText
                type="defaultSemiBold"
                onPress={() => {
                    if (!canSubmit) return;
                    onSubmit({
                        title: title.trim(),
                        amount,
                        type,
                        description: description.trim() || undefined,
                        categoryId,
                    });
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
    textArea: {
        minHeight: 96,
    },
    categoryList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryChip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 8,
        opacity: 0.75,
    },
    categoryChipActive: {
        opacity: 1,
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
