import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CategoryComposer } from '../components/CategoryComposer';
import { CategoryListItem } from '../components/CategoryListItem';
import { useCategories } from '../hooks';
import { Category } from '../types';

export function CategoriesScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { categories, isLoading, isSaving, error, addCategory, editCategory } = useCategories();

    const [draftName, setDraftName] = useState('');
    const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
    const [isComposerOpen, setIsComposerOpen] = useState(false);

    const startCreate = () => {
        setEditingCategoryId(null);
        setDraftName('');
        setIsComposerOpen(true);
    };

    const startEdit = (category: Category) => {
        setEditingCategoryId(category.id);
        setDraftName(category.name);
        setIsComposerOpen(true);
    };

    const resetComposer = () => {
        setEditingCategoryId(null);
        setDraftName('');
        setIsComposerOpen(false);
    };

    const handleSubmit = async () => {
        const trimmedName = draftName.trim();
        if (!trimmedName) return;

        try {
            if (editingCategoryId) {
                await editCategory(editingCategoryId, trimmedName);
            } else {
                await addCategory(trimmedName);
            }
            resetComposer();
        } catch {
            // Error state is handled inside the hook.
        }
    };

    return (
        <ThemedView style={styles.screen}>
            <Stack.Screen options={{ title: 'Kategorilerim' }} />

            <View style={styles.header}>
                <View style={styles.headerText}>
                    <ThemedText type="title">Kategorilerim</ThemedText>
                    <ThemedText type="muted">
                        Mevcut kategorilerini gor, duzenle ve yenilerini ekle.
                    </ThemedText>
                </View>

                <Pressable
                    onPress={startCreate}
                    style={[styles.addButton, { backgroundColor: colors.primary }]}
                >
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                </Pressable>
            </View>

            {isComposerOpen ? (
                <CategoryComposer
                    draftName={draftName}
                    isSaving={isSaving}
                    isEditing={Boolean(editingCategoryId)}
                    onChangeDraftName={setDraftName}
                    onCancel={resetComposer}
                    onSubmit={handleSubmit}
                />
            ) : null}

            {error ? <ThemedText style={[styles.errorText, { color: colors.danger }]}>{error}</ThemedText> : null}

            {isLoading ? (
                <View style={styles.centeredState}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={categories}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View
                            style={[
                                styles.emptyCard,
                                { borderColor: colors.border, backgroundColor: colors.card },
                            ]}
                        >
                            <ThemedText type="defaultSemiBold">Henuz kategori yok.</ThemedText>
                            <ThemedText type="muted">
                                Ilk kategorini eklemek icin sag ustteki + butonunu kullan.
                            </ThemedText>
                        </View>
                    }
                    renderItem={({ item }) => <CategoryListItem category={item} onEdit={startEdit} />}
                />
            )}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 20,
    },
    headerText: {
        flex: 1,
        gap: 4,
    },
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    errorText: {
        marginBottom: 12,
    },
    centeredState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    listContent: {
        gap: 12,
        paddingBottom: 24,
    },
    emptyCard: {
        borderRadius: 18,
        borderWidth: 1,
        borderStyle: 'dashed',
        padding: 18,
        gap: 6,
    },
});
