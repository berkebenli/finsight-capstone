import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';

const EMOJI_OPTIONS = ['😊', '😐', '😟', '🎉', '😰', '😍', '😤', '🤔', '😴', '💪', '🙏', '✨'];
const COLOR_OPTIONS = [
    '#FFD700',
    '#808080',
    '#1E90FF',
    '#DA70D6',
    '#FF4500',
    '#22C55E',
    '#F59E0B',
    '#EF4444',
    '#8B5CF6',
    '#14B8A6',
];

type Props = {
    draftName: string;
    draftEmoji: string;
    draftColorCode: string;
    isSaving: boolean;
    isEditing: boolean;
    onChangeDraftName: (value: string) => void;
    onChangeDraftEmoji: (value: string) => void;
    onChangeDraftColorCode: (value: string) => void;
    onCancel: () => void;
    onSubmit: () => void;
};

export function MoodTagComposer({
    draftName,
    draftEmoji,
    draftColorCode,
    isSaving,
    isEditing,
    onChangeDraftName,
    onChangeDraftEmoji,
    onChangeDraftColorCode,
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
                {isEditing ? 'Etiketi Duzenle' : 'Yeni Ruh Hali Etiketi'}
            </ThemedText>

            <TextInput
                value={draftName}
                onChangeText={onChangeDraftName}
                placeholder="Orn: Mutlu"
                placeholderTextColor="#94A3B8"
                style={[styles.input, { borderColor: colors.border, color: colors.text }]}
            />

            <View style={styles.pickerBlock}>
                <ThemedText type="muted">Emoji</ThemedText>
                <View style={styles.emojiGrid}>
                    {EMOJI_OPTIONS.map((emoji) => {
                        const isSelected = draftEmoji === emoji;

                        return (
                            <Pressable
                                key={emoji}
                                onPress={() => onChangeDraftEmoji(isSelected ? '' : emoji)}
                                style={[
                                    styles.emojiOption,
                                    {
                                        borderColor: isSelected ? colors.primary : colors.border,
                                        backgroundColor: isSelected ? `${colors.primary}18` : '#FFFFFF',
                                    },
                                ]}
                            >
                                <ThemedText style={styles.emojiText}>{emoji}</ThemedText>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={styles.pickerBlock}>
                <ThemedText type="muted">Renk</ThemedText>
                <View style={styles.colorGrid}>
                    {COLOR_OPTIONS.map((colorOption) => {
                        const isSelected = draftColorCode.toUpperCase() === colorOption.toUpperCase();

                        return (
                            <Pressable
                                key={colorOption}
                                onPress={() => onChangeDraftColorCode(colorOption)}
                                style={[
                                    styles.colorOption,
                                    {
                                        borderColor: isSelected ? colors.text : colors.border,
                                        backgroundColor: colorOption,
                                    },
                                ]}
                            >
                                {isSelected ? <ThemedText style={styles.colorCheck}>✓</ThemedText> : null}
                            </Pressable>
                        );
                    })}
                </View>
            </View>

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
    pickerBlock: {
        gap: 8,
    },
    emojiGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    emojiOption: {
        width: 42,
        height: 42,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emojiText: {
        fontSize: 22,
        lineHeight: 28,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    colorOption: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    colorCheck: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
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
