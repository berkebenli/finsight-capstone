import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { useMemo, useState } from 'react';
import { Href, useRouter } from 'expo-router';

import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCategories } from '@/src/features/categories/hooks';

type Props = {
    initialValues?: {
        title: string;
        amount: string;
        type: 'income' | 'expense';
        description?: string;
        categoryId?: string;
    };
    submitLabel?: string;
    onSubmit: (data: {
        title: string;
        amount: string;
        type: 'income' | 'expense';
        description?: string;
        categoryId?: string;
    }) => void;
}

export function TransactionForm({ initialValues, submitLabel = 'Kaydet', onSubmit }: Props) {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const [title, setTitle] = useState(initialValues?.title ?? '');
    const [amount, setAmount] = useState(initialValues?.amount ?? '');
    const [description, setDescription] = useState(initialValues?.description ?? '');
    const [type, setType] = useState<'income' | 'expense'>(initialValues?.type ?? 'expense');
    const [categoryId, setCategoryId] = useState<string | undefined>(initialValues?.categoryId ?? undefined);
    const { categories, isLoading } = useCategories();

    const canSubmit = useMemo(() => title.trim().length > 0 && Number(amount.replace(',', '.')) > 0, [
        title,
        amount,
    ]);

    return (
        <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
            <ThemedText type="subtitle">Islem Bilgisi</ThemedText>

            <View style={styles.toggleRow}>
                <Pressable
                    onPress={() => setType('expense')}
                    style={[
                        styles.pill,
                        {
                            borderColor: type === 'expense' ? colors.danger : `${colors.danger}55`,
                            backgroundColor: type === 'expense' ? `${colors.danger}20` : `${colors.danger}12`,
                        },
                    ]}
                >
                    <ThemedText
                        type="defaultSemiBold"
                        style={{ color: type === 'expense' ? colors.danger : colors.text }}
                    >
                        Gider
                    </ThemedText>
                </Pressable>

                <Pressable
                    onPress={() => setType('income')}
                    style={[
                        styles.pill,
                        {
                            borderColor: type === 'income' ? colors.success : `${colors.success}55`,
                            backgroundColor: type === 'income' ? `${colors.success}20` : `${colors.success}12`,
                        },
                    ]}
                >
                    <ThemedText
                        type="defaultSemiBold"
                        style={{ color: type === 'income' ? colors.success : colors.text }}
                    >
                        Gelir
                    </ThemedText>
                </Pressable>
            </View>

            <View style={styles.field}>
                <ThemedText>Baslik</ThemedText>
                <TextInput
                    value={title}
                    onChangeText={setTitle}
                    style={[
                        styles.input,
                        {
                            borderColor: colors.border,
                            color: colors.text,
                            backgroundColor: colors.background,
                        },
                    ]}
                    placeholder="Orn: Market"
                    placeholderTextColor={colorScheme === 'dark' ? '#94A3B8' : '#64748B'}
                />
            </View>

            <View style={styles.field}>
                <ThemedText>Tutar</ThemedText>
                <TextInput
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                    style={[
                        styles.input,
                        {
                            borderColor: colors.border,
                            color: colors.text,
                            backgroundColor: colors.background,
                        },
                    ]}
                    placeholder="Orn: 250"
                    placeholderTextColor={colorScheme === 'dark' ? '#94A3B8' : '#64748B'}
                />
            </View>

            <View style={styles.field}>
                <View style={styles.fieldHeader}>
                    <ThemedText>Kategori</ThemedText>
                    <Pressable onPress={() => router.push('/categories' as Href)}>
                        <ThemedText
                            type="defaultSemiBold"
                            style={[styles.manageCategoriesLink, { color: colors.primary }]}
                        >
                            Kategorilerime Git
                        </ThemedText>
                    </Pressable>
                </View>
                {isLoading ? (
                    <ThemedText type="muted">Kategoriler yukleniyor...</ThemedText>
                ) : categories.length === 0 ? (
                    <ThemedText type="muted">
                        Henuz kategori yok. Profil icindeki Kategorilerim ekranindan ekleyebilirsin.
                    </ThemedText>
                ) : (
                    <View style={styles.categoryList}>
                        {categories.map((category) => (
                            <Pressable
                                key={category.id}
                                onPress={() => setCategoryId((current) => current === category.id ? undefined : category.id)}
                                style={[
                                    styles.categoryChip,
                                    {
                                        borderColor: categoryId === category.id ? colors.primary : colors.border,
                                        backgroundColor:
                                            categoryId === category.id ? `${colors.primary}18` : colors.background,
                                    },
                                ]}
                            >
                                <ThemedText
                                    type="defaultSemiBold"
                                    style={{ color: categoryId === category.id ? colors.primary : colors.text }}
                                >
                                    {category.name}
                                </ThemedText>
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
                    style={[
                        styles.input,
                        styles.textArea,
                        {
                            borderColor: colors.border,
                            color: colors.text,
                            backgroundColor: colors.background,
                        },
                    ]}
                    placeholder="Orn: Mutfak alisverisi yapildi"
                    placeholderTextColor={colorScheme === 'dark' ? '#94A3B8' : '#64748B'}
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
                style={[
                    styles.submit,
                    {
                        borderColor: colors.primary,
                        backgroundColor: colors.primary,
                        color: '#FFFFFF',
                    },
                    !canSubmit && styles.submitDisabled,
                ]}
            >
                {submitLabel}
            </ThemedText>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    card: { padding: 16, borderRadius: 22, gap: 14 },

    toggleRow: { flexDirection: 'row', gap: 10 },
    pill: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
    },

    field: { gap: 6 },
    fieldHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    manageCategoriesLink: {},
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    textArea: {
        minHeight: 104,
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
    },

    submit: {
        marginTop: 10,
        paddingVertical: 14,
        textAlign: 'center',
        borderRadius: 14,
        borderWidth: 1,
    },
    submitDisabled: { opacity: 0.5 },
});
