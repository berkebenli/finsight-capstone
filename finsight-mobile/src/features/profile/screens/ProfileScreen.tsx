import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View, useColorScheme } from 'react-native';
import { Href, useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { ProfileSection } from '@/src/components/profile/ProfileSection';
import { SettingItem } from '@/src/components/profile/SettingItem';
import { useAuthStore } from '@/src/features/auth/store';

export function ProfileScreen() {
    const { session, signOut } = useAuthStore();
    const router = useRouter();
    const colorScheme = useColorScheme();

    const [notificationsEnabled, setNotificationsEnabled] = useState(true);

    const userEmail = session?.user?.email;
    const userName = session?.user?.user_metadata?.full_name || 'Kullanici';

    const handleSignOut = async () => {
        if (Platform.OS === 'web') {
            const confirm = window.confirm('Cikis yapmak istediginizden emin misiniz?');
            if (!confirm) return;

            try {
                await signOut();
                router.replace('/login');
            } catch {
                alert('Cikis yapilirken bir sorun olustu.');
            }
            return;
        }

        Alert.alert(
            'Cikis Yap',
            'Oturumunuzu kapatmak istediginizden emin misiniz?',
            [
                { text: 'Iptal', style: 'cancel' },
                {
                    text: 'Cikis Yap',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                            router.replace('/login');
                        } catch {
                            Alert.alert('Hata', 'Cikis yapilirken bir sorun olustu.');
                        }
                    },
                },
            ]
        );
    };

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatarPlaceholder}>
                            <ThemedText style={styles.avatarText}>
                                {userName.charAt(0).toUpperCase()}
                            </ThemedText>
                        </View>
                    </View>
                    <ThemedText type="title" style={styles.nameText}>{userName}</ThemedText>
                    <ThemedText style={styles.emailText}>{userEmail}</ThemedText>
                </View>

                <ProfileSection title="Hesap Ayarlari">
                    <SettingItem
                        icon="person-outline"
                        title="Profil Duzenle"
                        onPress={() => Alert.alert('Yakinda', 'Profil duzenleme ozelligi yakinda gelecek.')}
                    />
                    <SettingItem
                        icon="notifications-outline"
                        title="Bildirimler"
                        switchValue={notificationsEnabled}
                        onSwitchChange={setNotificationsEnabled}
                    />
                    <SettingItem
                        icon="lock-closed-outline"
                        title="Gizlilik ve Guvenlik"
                        onPress={() => {}}
                    />
                    <SettingItem
                        icon="grid-outline"
                        title="Kategorilerim"
                        onPress={() => router.push('/categories' as Href)}
                    />
                </ProfileSection>

                <ProfileSection title="Uygulama">
                    <SettingItem
                        icon={colorScheme === 'dark' ? 'moon-outline' : 'sunny-outline'}
                        title="Gorunum"
                        value={colorScheme === 'dark' ? 'Koyu Mod' : 'Acik Mod'}
                        onPress={() => Alert.alert('Bilgi', 'Tema ayari sistem ayarlarinizi takip eder.')}
                    />
                    <SettingItem
                        icon="language-outline"
                        title="Dil"
                        value="Turkce"
                        onPress={() => {}}
                    />
                    <SettingItem
                        icon="help-circle-outline"
                        title="Yardim ve Destek"
                        onPress={() => {}}
                    />
                </ProfileSection>

                <ProfileSection>
                    <SettingItem
                        icon="log-out-outline"
                        title="Cikis Yap"
                        isDestructive
                        showArrow={false}
                        onPress={handleSignOut}
                    />
                </ProfileSection>

                <ThemedText style={styles.versionText}>v1.0.0</ThemedText>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 20,
    },
    avatarContainer: {
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#0a7ea4',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 40,
        color: 'white',
        fontWeight: 'bold',
    },
    nameText: {
        marginBottom: 4,
    },
    emailText: {
        opacity: 0.6,
    },
    versionText: {
        textAlign: 'center',
        opacity: 0.3,
        fontSize: 12,
        marginTop: 20,
    },
});
