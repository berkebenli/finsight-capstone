import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { useMemo, useState } from 'react';
import { Href, useRouter } from 'expo-router';

import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCategories } from '@/src/features/categories/hooks';
import { useMoodTags } from '@/src/features/moodTags/hooks';
import { analyzeTransaction } from '../api';
import { TransactionAnalysis } from '../types';

type Props = {
    initialValues?: {
        title: string;
        amount: string;
        type: 'income' | 'expense';
        description?: string;
        categoryId?: string;
        moodTagId?: string;
    };
    submitLabel?: string;
    onSubmit: (data: {
        title: string;
        amount: string;
        type: 'income' | 'expense';
        description?: string;
        categoryId?: string;
        moodTagId?: string;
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
    const [moodTagId, setMoodTagId] = useState<string | undefined>(initialValues?.moodTagId ?? undefined);
    const [analysis, setAnalysis] = useState<TransactionAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const { categories, isLoading } = useCategories();
    const { moodTags, isLoading: areMoodTagsLoading } = useMoodTags();

    const canSubmit = useMemo(() => title.trim().length > 0 && Number(amount.replace(',', '.')) > 0, [
        title,
        amount,
    ]);

    const handleAnalyze = async () => {
        const text = description.trim() || title.trim();
        if (!text || isAnalyzing) return;

        setIsAnalyzing(true);
        setAnalysisError(null);

        try {
            const result = await analyzeTransaction(text);
            setAnalysis(result);

            if (!title.trim() && result.suggestedTitle) {
                setTitle(result.suggestedTitle);
            }
            if (!amount.trim() && result.suggestedAmount) {
                setAmount(String(result.suggestedAmount));
            }

            const suggestedCategory = categories.find(
                (category) => category.name === result.suggestedCategory
            );
            if (suggestedCategory) {
                setCategoryId(suggestedCategory.id);
            }

            const suggestedMoodTag = moodTags.find(
                (moodTag) => moodTag.name === result.suggestedMoodTag
            );
            if (suggestedMoodTag) {
                setMoodTagId(suggestedMoodTag.id);
            }
        } catch {
            setAnalysis(null);
            setAnalysisError('Analiz yapılamadı. Backend bağlantısını kontrol edip tekrar dene.');
        } finally {
            setIsAnalyzing(false);
        }
    };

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
                <View style={styles.fieldHeader}>
                    <ThemedText>Ruh Hali</ThemedText>
                    <Pressable onPress={() => router.push('/mood-tags' as Href)}>
                        <ThemedText
                            type="defaultSemiBold"
                            style={[styles.manageCategoriesLink, { color: colors.primary }]}
                        >
                            Etiketlerime Git
                        </ThemedText>
                    </Pressable>
                </View>
                {areMoodTagsLoading ? (
                    <ThemedText type="muted">Ruh hali etiketleri yukleniyor...</ThemedText>
                ) : moodTags.length === 0 ? (
                    <ThemedText type="muted">
                        Istersen profil icindeki Ruh Hali Etiketlerim ekranindan ekleyebilirsin.
                    </ThemedText>
                ) : (
                    <View style={styles.categoryList}>
                        {moodTags.map((moodTag) => {
                            const isSelected = moodTagId === moodTag.id;
                            const accentColor = moodTag.color_code || colors.primary;

                            return (
                                <Pressable
                                    key={moodTag.id}
                                    onPress={() => setMoodTagId((current) => current === moodTag.id ? undefined : moodTag.id)}
                                    style={[
                                        styles.categoryChip,
                                        {
                                            borderColor: isSelected ? accentColor : colors.border,
                                            backgroundColor: isSelected ? `${accentColor}18` : colors.background,
                                        },
                                    ]}
                                >
                                    <ThemedText
                                        type="defaultSemiBold"
                                        style={{ color: isSelected ? accentColor : colors.text }}
                                    >
                                        {moodTag.emoji ? `${moodTag.emoji} ` : ''}{moodTag.name}
                                    </ThemedText>
                                </Pressable>
                            );
                        })}
                    </View>
                )}
            </View>

            <View style={styles.field}>
                <ThemedText>Aciklama</ThemedText>
                <TextInput
                    value={description}
                    onChangeText={(value) => {
                        setDescription(value);
                        setAnalysis(null);
                        setAnalysisError(null);
                    }}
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

                <Pressable
                    disabled={isAnalyzing || (!description.trim() && !title.trim())}
                    onPress={() => {
                        void handleAnalyze();
                    }}
                    style={[
                        styles.analyzeButton,
                        {
                            borderColor: colors.primary,
                            backgroundColor: `${colors.primary}12`,
                        },
                        (isAnalyzing || (!description.trim() && !title.trim())) && styles.submitDisabled,
                    ]}
                >
                    <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>
                        {isAnalyzing ? 'Yapay zekâ analiz ediyor...' : 'Yapay zekâ ile analiz et'}
                    </ThemedText>
                </Pressable>

                {analysis ? (
                    <View style={[styles.analysisCard, { borderColor: colors.success }]}>
                        <ThemedText type="muted">
                            Form alanları {analysis.analysisSource === 'gemini' ? 'Gemini' : 'yerel model'} önerileriyle dolduruldu. Kontrol edip kaydedebilirsin.
                        </ThemedText>
                    </View>
                ) : null}

                {analysisError ? (
                    <ThemedText style={{ color: colors.danger }}>{analysisError}</ThemedText>
                ) : null}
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
                        moodTagId,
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
    analyzeButton: {
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
    },
    analysisCard: {
        borderWidth: 1,
        borderRadius: 14,
        padding: 12,
        gap: 4,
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
