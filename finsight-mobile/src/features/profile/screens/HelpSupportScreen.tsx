import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';

const SUPPORT_EMAIL = 'support@finsight.app';

export function HelpSupportScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    const handleMail = async () => {
        const url = `mailto:${SUPPORT_EMAIL}?subject=Finsight%20Destek`;
        const canOpen = await Linking.canOpenURL(url);

        if (canOpen) {
            await Linking.openURL(url);
            return;
        }

        if (Platform.OS === 'web') {
            window.alert(`Destek icin ${SUPPORT_EMAIL} adresine yazabilirsin.`);
        }
    };

    return (
        <ThemedView style={styles.screen}>
            <Stack.Screen options={{ title: 'Yardim ve Destek' }} />

            <ScrollView contentContainerStyle={styles.content}>
                <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                    <ThemedText type="subtitle">Sik yardim konulari</ThemedText>

                    <View style={styles.itemList}>
                        <View style={styles.infoRow}>
                            <Ionicons name="person-circle-outline" size={20} color={colors.primary} />
                            <ThemedText style={styles.infoText}>
                                Profil bilgilerini guncellemek icin Profil Duzenle ekranini kullanabilirsin.
                            </ThemedText>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="grid-outline" size={20} color={colors.primary} />
                            <ThemedText style={styles.infoText}>
                                Kategori ekleme ve duzenleme islemleri Kategorilerim ekranindan yapilir.
                            </ThemedText>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
                            <ThemedText style={styles.infoText}>
                                Yeni sistem mesajlari ve hatirlatmalar Bildirimler sayfasinda listelenir.
                            </ThemedText>
                        </View>
                    </View>
                </ThemedView>

                <Pressable
                    onPress={handleMail}
                    style={[styles.contactButton, { backgroundColor: colors.primary }]}
                >
                    <ThemedText style={styles.contactButtonText}>Destek E-postasi Ac</ThemedText>
                </Pressable>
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
        gap: 18,
    },
    card: {
        borderRadius: 20,
        padding: 18,
        gap: 16,
    },
    itemList: {
        gap: 14,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
    },
    infoText: {
        flex: 1,
    },
    contactButton: {
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
    },
    contactButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});
