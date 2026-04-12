import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Category } from '../types';

type Props = {
    category: Category;
    onEdit: (category: Category) => void;
};

export function CategoryListItem({ category, onEdit }: Props) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    return (
        <View
            style={[
                styles.card,
                { borderColor: colors.border, backgroundColor: colors.card },
            ]}
        >
            <View style={styles.textBlock}>
                <ThemedText type="defaultSemiBold">{category.name}</ThemedText>
                <ThemedText type="muted">
                    {new Date(category.created_at).toLocaleDateString('tr-TR')}
                </ThemedText>
            </View>

            <Pressable onPress={() => onEdit(category)} style={[styles.editButton, { borderColor: colors.border }]}>
                <Ionicons name="create-outline" size={18} color={colors.primary} />
                <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>
                    Duzenle
                </ThemedText>
            </Pressable>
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
        gap: 4,
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
    },
});
