import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotifications } from '../hooks';

export function NotificationsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { notifications, isLoading, error } = useNotifications();

    return (
        <ThemedView style={styles.container}>
            <View style={styles.header}>
                <ThemedText type="title">Bildirimler</ThemedText>
                <ThemedText type="muted">Sana ozel guncellemeler burada listelenir.</ThemedText>
            </View>

            {error ? <ThemedText style={{ color: colors.danger }}>{error}</ThemedText> : null}

            {isLoading ? (
                <View style={styles.centeredState}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
                            <ThemedText type="defaultSemiBold">Henuz bildirim yok.</ThemedText>
                            <ThemedText type="muted">Yeni bildirimler burada gorunecek.</ThemedText>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <View
                            style={[
                                styles.card,
                                { borderColor: colors.border, backgroundColor: colors.card },
                                !item.is_read && styles.unreadCard,
                            ]}
                        >
                            <View style={styles.titleRow}>
                                <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                                {!item.is_read ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
                            </View>
                            <ThemedText>{item.message}</ThemedText>
                            <ThemedText type="muted">{new Date(item.created_at).toLocaleString('tr-TR')}</ThemedText>
                        </View>
                    )}
                />
            )}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    header: {
        gap: 4,
        marginBottom: 16,
    },
    centeredState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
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
    card: {
        borderWidth: 1,
        borderRadius: 18,
        padding: 16,
        gap: 8,
    },
    unreadCard: {
        borderWidth: 2,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 999,
    },
});
