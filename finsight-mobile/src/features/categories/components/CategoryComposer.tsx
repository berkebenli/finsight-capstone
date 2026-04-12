import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
    draftName: string;
    isSaving: boolean;
    isEditing: boolean;
    onChangeDraftName: (value: string) => void;
    onCancel: () => void;
    onSubmit: () => void;
};

export function CategoryComposer({
    draftName,
    isSaving,
    isEditing,
    onChangeDraftName,
    onCancel,
    onSubmit,
}: Props) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    return (
        <View
            style={[
                styles.composerCard,
                { borderColor: colors.border, backgroundColor: colors.card },
            ]}
        >
            <ThemedText type="defaultSemiBold">
                {isEditing ? 'Kategoriyi Duzenle' : 'Yeni Kategori'}
            </ThemedText>

            <TextInput
                value={draftName}
                onChangeText={onChangeDraftName}
                placeholder="Orn: Gida & Market"
                placeholderTextColor="#94A3B8"
                style={[styles.input, { borderColor: colors.border, color: colors.text }]}
            />

            <View style={styles.actions}>
                <Pressable onPress={onCancel} style={[styles.secondaryButton, { borderColor: colors.border }]}>
                    <ThemedText type="defaultSemiBold">Vazgec</ThemedText>
                </Pressable>

                <Pressable
                    onPress={onSubmit}
                    disabled={!draftName.trim() || isSaving}
                    style={[
                        styles.primaryButton,
                        { backgroundColor: colors.primary },
                        (!draftName.trim() || isSaving) && styles.disabledButton,
                    ]}
                >
                    <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
                        {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
                    </ThemedText>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    composerCard: {
        borderRadius: 20,
        borderWidth: 1,
        padding: 16,
        gap: 12,
        marginBottom: 16,
    },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 10,
    },
    secondaryButton: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
    },
    primaryButton: {
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    primaryButtonText: {
        color: '#FFFFFF',
    },
    disabledButton: {
        opacity: 0.5,
    },
});
