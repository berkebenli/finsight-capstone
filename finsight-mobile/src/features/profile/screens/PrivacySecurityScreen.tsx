import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';

const PRIVACY_ITEMS = [
    {
        icon: 'shield-checkmark-outline' as const,
        title: 'Guvenli kimlik dogrulama',
        description: 'Oturum yonetimi Supabase Auth ile saglanir ve kullanici kimligi token tabanli olarak korunur.',
    },
    {
        icon: 'lock-closed-outline' as const,
        title: 'Veri erisimi sinirlandirma',
        description: 'Kullaniciya ait kayitlar Row Level Security politikalarina uygun sekilde ayrilir.',
    },
    {
        icon: 'phone-portrait-outline' as const,
        title: 'Yerel oturum saklama',
        description: 'Mobilde guvenli saklama, webde tarayici depolamasi kullanilarak aktif oturum korunur.',
    },
];

export function PrivacySecurityScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    return (
        <ThemedView style={styles.screen}>
            <Stack.Screen options={{ title: 'Gizlilik ve Guvenlik' }} />

            <ScrollView contentContainerStyle={styles.content}>
                <ThemedView style={[styles.heroCard, { backgroundColor: colors.card }]}>
                    <ThemedText type="subtitle">Verilerin nasil korunuyor?</ThemedText>
                    <ThemedText type="muted">
                        Finsight, finansal verilerin yalnizca ilgili kullanici tarafindan gorulebilmesini hedefleyen bir mimari ile tasarlandi. Bu ekran mevcut guvenlik yaklasimini ozetler.
                    </ThemedText>
                </ThemedView>

                <View style={styles.list}>
                    {PRIVACY_ITEMS.map((item) => (
                        <ThemedView
                            key={item.title}
                            style={[styles.infoCard, { backgroundColor: colors.card }]}
                        >
                            <View style={[styles.iconWrap, { backgroundColor: colors.background }]}>
                                <Ionicons name={item.icon} size={22} color={colors.primary} />
                            </View>
                            <View style={styles.textWrap}>
                                <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                                <ThemedText type="muted">{item.description}</ThemedText>
                            </View>
                        </ThemedView>
                    ))}
                </View>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    content: {
        padding: 20,
        gap: 16,
    },
    heroCard: {
        borderRadius: 20,
        padding: 18,
        gap: 10,
    },
    list: {
        gap: 12,
    },
    infoCard: {
        borderRadius: 18,
        padding: 16,
        flexDirection: 'row',
        gap: 14,
    },
    iconWrap: {
        width: 42,
        height: 42,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textWrap: {
        flex: 1,
        gap: 4,
    },
});
