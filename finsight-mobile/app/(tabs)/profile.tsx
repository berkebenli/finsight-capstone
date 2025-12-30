import React, { useState } from 'react';
import { StyleSheet, ScrollView, Image, View, Alert, useColorScheme, Switch, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { ProfileSection } from '@/src/components/profile/ProfileSection';
import { SettingItem } from '@/src/components/profile/SettingItem';
import { useAuthStore } from '@/src/features/auth/store';

export default function ProfileScreen() {
    const { session, signOut } = useAuthStore();
    const router = useRouter();
    const colorScheme = useColorScheme();

    // State for toggles (mocking functionality for now)
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [biometricEnabled, setBiometricEnabled] = useState(false);

    const userEmail = session?.user?.email;
    const userName = session?.user?.user_metadata?.full_name || 'Kullanıcı';
    // const avatarUrl = session?.user?.user_metadata?.avatar_url; // If available later

    const handleSignOut = async () => {
        if (Platform.OS === 'web') {
            const confirm = window.confirm('Çıkış yapmak istediğinizden emin misiniz?');
            if (confirm) {
                try {
                    await signOut();
                    router.replace('/login');
                } catch (error) {
                    alert('Çıkış yapılırken bir sorun oluştu.');
                }
            }
        } else {
            Alert.alert(
                'Çıkış Yap',
                'Oturumunuzu kapatmak istediğinizden emin misiniz?',
                [
                    { text: 'İptal', style: 'cancel' },
                    {
                        text: 'Çıkış Yap',
                        style: 'destructive',
                        onPress: async () => {
                            try {
                                await signOut();
                                router.replace('/login');
                            } catch (error) {
                                Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
                            }
                        }
                    }
                ]
            );
        }
    };

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* User Info Header */}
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

                {/* Account Settings */}
                <ProfileSection title="Hesap Ayarları">
                    <SettingItem
                        icon="person-outline"
                        title="Profil Düzenle"
                        onPress={() => Alert.alert('Yakında', 'Profil düzenleme özelliği yakında gelecek.')}
                    />
                    <SettingItem
                        icon="notifications-outline"
                        title="Bildirimler"
                        switchValue={notificationsEnabled}
                        onSwitchChange={setNotificationsEnabled}
                    />
                    <SettingItem
                        icon="lock-closed-outline"
                        title="Gizlilik ve Güvenlik"
                        onPress={() => { }}
                    />
                </ProfileSection>

                {/* App Settings */}
                <ProfileSection title="Uygulama">
                    <SettingItem
                        icon={colorScheme === 'dark' ? 'moon-outline' : 'sunny-outline'}
                        title="Görünüm"
                        value={colorScheme === 'dark' ? 'Koyu Mod' : 'Açık Mod'}
                        onPress={() => Alert.alert('Bilgi', 'TEMA ayarı sistem ayarlarınızı takip eder.')}
                    />
                    <SettingItem
                        icon="language-outline"
                        title="Dil"
                        value="Türkçe"
                        onPress={() => { }}
                    />
                    <SettingItem
                        icon="help-circle-outline"
                        title="Yardım ve Destek"
                        onPress={() => { }}
                    />
                </ProfileSection>

                {/* Danger Zone */}
                <ProfileSection>
                    <SettingItem
                        icon="log-out-outline"
                        title="Çıkış Yap"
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
