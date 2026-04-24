import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Category } from '@/src/features/categories/types';

type BudgetPeriod = 'monthly' | 'yearly';

type Props = {
    categories: Category[];
    draftLimit: string;
    draftPeriod: BudgetPeriod;
    selectedCategoryId?: string;
    isEditing: boolean;
    isSaving: boolean;
    onChangeLimit: (value: string) => void;
    onChangePeriod: (value: BudgetPeriod) => void;
    onSelectCategory: (value?: string) => void;
    onCancel: () => void;
    onSubmit: () => void;
};

const PERIOD_OPTIONS: { value: BudgetPeriod; label: string }[] = [
    { value: 'monthly', label: 'Aylik' },
    { value: 'yearly', label: 'Yillik' },
];

export function BudgetComposer({
    categories,
    draftLimit,
    draftPeriod,
    selectedCategoryId,
    isEditing,
    isSaving,
    onChangeLimit,
    onChangePeriod,
    onSelectCategory,
    onCancel,
    onSubmit,
}: Props) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    return (
        <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={styles.header}>
                <ThemedText type="subtitle">
                    {isEditing ? 'Butceyi Duzenle' : 'Yeni Butce Olustur'}
                </ThemedText>
                <Pressable onPress={onCancel}>
                    <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>
                        Vazgec
                    </ThemedText>
                </Pressable>
            </View>

            <View style={styles.field}>
                <ThemedText type="defaultSemiBold">Kategori</ThemedText>
                <View style={styles.chips}>
                    {categories.map((category) => {
                        const isActive = selectedCategoryId === category.id;
                        return (
                            <Pressable
                                key={category.id}
                                onPress={() => onSelectCategory(isActive ? undefined : category.id)}
                                style={[
                                    styles.chip,
                                    {
                                        borderColor: isActive ? colors.primary : colors.border,
                                        backgroundColor: isActive ? `${colors.primary}18` : colors.background,
                                    },
                                ]}
                            >
                                <ThemedText
                                    type="defaultSemiBold"
                                    style={{ color: isActive ? colors.primary : colors.text }}
                                >
                                    {category.name}
                                </ThemedText>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={styles.field}>
                <ThemedText type="defaultSemiBold">Limit</ThemedText>
                <TextInput
                    value={draftLimit}
                    onChangeText={onChangeLimit}
                    keyboardType="numeric"
                    placeholder="Orn: 2500"
                    placeholderTextColor={colorScheme === 'dark' ? '#94A3B8' : '#64748B'}
                    style={[
                        styles.input,
                        {
                            borderColor: colors.border,
                            color: colors.text,
                            backgroundColor: colors.background,
                        },
                    ]}
                />
            </View>

            <View style={styles.field}>
                <ThemedText type="defaultSemiBold">Donem</ThemedText>
                <View style={styles.periodRow}>
                    {PERIOD_OPTIONS.map((option) => {
                        const isActive = draftPeriod === option.value;
                        return (
                            <Pressable
                                key={option.value}
                                onPress={() => onChangePeriod(option.value)}
                                style={[
                                    styles.periodPill,
                                    {
                                        borderColor: isActive ? colors.primary : colors.border,
                                        backgroundColor: isActive ? `${colors.primary}18` : colors.background,
                                    },
                                ]}
                            >
                                <ThemedText
                                    type="defaultSemiBold"
                                    style={{ color: isActive ? colors.primary : colors.text }}
                                >
                                    {option.label}
                                </ThemedText>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <Pressable
                onPress={onSubmit}
                disabled={isSaving}
                style={[
                    styles.submitButton,
                    { backgroundColor: colors.primary, opacity: isSaving ? 0.65 : 1 },
                ]}
            >
                <ThemedText style={styles.submitText}>
                    {isSaving ? 'Kaydediliyor...' : isEditing ? 'Butceyi Guncelle' : 'Butceyi Kaydet'}
                </ThemedText>
            </Pressable>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 22,
        padding: 16,
        gap: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    field: {
        gap: 8,
    },
    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    periodRow: {
        flexDirection: 'row',
        gap: 10,
    },
    periodPill: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
    },
    submitButton: {
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
    },
    submitText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});
