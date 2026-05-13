import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MoodTagComposer } from '../components/MoodTagComposer';
import { MoodTagListItem } from '../components/MoodTagListItem';
import { useMoodTags } from '../hooks';
import { MoodTag } from '../types';

const DEFAULT_COLOR = '#FFD700';

export function MoodTagsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { moodTags, isLoading, isSaving, error, addMoodTag, editMoodTag, removeMoodTag } = useMoodTags();

    const [draftName, setDraftName] = useState('');
    const [draftEmoji, setDraftEmoji] = useState('');
    const [draftColorCode, setDraftColorCode] = useState(DEFAULT_COLOR);
    const [editingMoodTagId, setEditingMoodTagId] = useState<string | null>(null);
    const [isComposerOpen, setIsComposerOpen] = useState(false);

    const startCreate = () => {
        setEditingMoodTagId(null);
        setDraftName('');
        setDraftEmoji('');
        setDraftColorCode(DEFAULT_COLOR);
        setIsComposerOpen(true);
    };

    const startEdit = (moodTag: MoodTag) => {
        setEditingMoodTagId(moodTag.id);
        setDraftName(moodTag.name);
        setDraftEmoji(moodTag.emoji ?? '');
        setDraftColorCode(moodTag.color_code ?? DEFAULT_COLOR);
        setIsComposerOpen(true);
    };

    const resetComposer = () => {
        setEditingMoodTagId(null);
        setDraftName('');
        setDraftEmoji('');
        setDraftColorCode(DEFAULT_COLOR);
        setIsComposerOpen(false);
    };

    const handleSubmit = async () => {
        const trimmedName = draftName.trim();
        if (!trimmedName) return;

        const payload = {
            name: trimmedName,
            emoji: draftEmoji.trim(),
            colorCode: normalizeColorCode(draftColorCode),
        };

        try {
            if (editingMoodTagId) {
                await editMoodTag(editingMoodTagId, payload);
            } else {
                await addMoodTag(payload);
            }
            resetComposer();
        } catch {
            // Error state is handled inside the hook.
        }
    };

    const handleDelete = async (moodTag: MoodTag) => {
        const deleteTag = async () => {
            await removeMoodTag(moodTag.id);
            if (editingMoodTagId === moodTag.id) {
                resetComposer();
            }
        };

        if (Platform.OS === 'web') {
            const confirmed = window.confirm(`${moodTag.name} etiketini silmek istedigine emin misin?`);
            if (!confirmed) return;
            await deleteTag();
            return;
        }

        Alert.alert('Etiketi Sil', `${moodTag.name} etiketini silmek istedigine emin misin?`, [
            { text: 'Iptal', style: 'cancel' },
            {
                text: 'Sil',
                style: 'destructive',
                onPress: () => {
                    void deleteTag();
                },
            },
        ]);
    };

    return (
        <ThemedView style={styles.screen}>
            <Stack.Screen options={{ title: 'Ruh Hali Etiketlerim' }} />

            <View style={styles.header}>
                <View style={styles.headerText}>
                    <ThemedText type="title">Ruh Hali Etiketlerim</ThemedText>
                    <ThemedText type="muted">
                        Harcamalarina duygu etiketi eklemek icin kendi etiketlerini yonet.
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
                <MoodTagComposer
                    draftName={draftName}
                    draftEmoji={draftEmoji}
                    draftColorCode={draftColorCode}
                    isSaving={isSaving}
                    isEditing={Boolean(editingMoodTagId)}
                    onChangeDraftName={setDraftName}
                    onChangeDraftEmoji={setDraftEmoji}
                    onChangeDraftColorCode={setDraftColorCode}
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
                    data={moodTags}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View
                            style={[
                                styles.emptyCard,
                                { borderColor: colors.border, backgroundColor: colors.card },
                            ]}
                        >
                            <ThemedText type="defaultSemiBold">Henuz ruh hali etiketi yok.</ThemedText>
                            <ThemedText type="muted">
                                Ilk etiketini eklemek icin sag ustteki + butonunu kullan.
                            </ThemedText>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <MoodTagListItem moodTag={item} onEdit={startEdit} onDelete={handleDelete} />
                    )}
                />
            )}
        </ThemedView>
    );
}

function normalizeColorCode(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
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
