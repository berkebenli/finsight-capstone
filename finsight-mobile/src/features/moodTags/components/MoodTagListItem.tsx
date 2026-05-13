import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MoodTag } from '../types';

type Props = {
    moodTag: MoodTag;
    onEdit: (moodTag: MoodTag) => void;
    onDelete: (moodTag: MoodTag) => void;
};

export function MoodTagListItem({ moodTag, onEdit, onDelete }: Props) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const accentColor = moodTag.color_code || colors.primary;

    return (
        <View
            style={[
                styles.card,
                { borderColor: colors.border, backgroundColor: colors.card },
            ]}
        >
            <View style={styles.textBlock}>
                <View style={styles.titleRow}>
                    <View style={[styles.swatch, { backgroundColor: accentColor }]}>
                        <ThemedText>{moodTag.emoji || '•'}</ThemedText>
                    </View>
                    <ThemedText type="defaultSemiBold">{moodTag.name}</ThemedText>
                </View>
                <ThemedText type="muted">
                    {new Date(moodTag.created_at).toLocaleDateString('tr-TR')}
                </ThemedText>
            </View>

            <View style={styles.actions}>
                <Pressable onPress={() => onEdit(moodTag)} style={[styles.iconButton, { borderColor: colors.border }]}>
                    <Ionicons name="create-outline" size={18} color={colors.primary} />
                </Pressable>

                <Pressable onPress={() => onDelete(moodTag)} style={[styles.iconButton, { borderColor: colors.border }]}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 18,
        borderWidth: 1,
        padding: 16,
        gap: 12,
    },
    textBlock: {
        flex: 1,
        gap: 6,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    swatch: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
