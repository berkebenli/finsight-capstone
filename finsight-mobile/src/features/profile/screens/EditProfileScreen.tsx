import { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authApi } from '@/src/features/auth/api';
import { useAuthStore } from '@/src/features/auth/store';
import { supabase } from '@/src/services/supabase';

export function EditProfileScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const session = useAuthStore((state) => state.session);

    const userId = session?.user?.id;
    const email = session?.user?.email ?? '';
    const [fullName, setFullName] = useState(session?.user?.user_metadata?.full_name ?? '');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadProfile = async () => {
            if (!userId) return;

            const profile = await authApi.getUserProfile(userId);
            if (!isMounted || !profile?.full_name) return;

            setFullName(profile.full_name);
        };

        loadProfile();

        return () => {
            isMounted = false;
        };
    }, [userId]);

    const canSave = useMemo(() => fullName.trim().length >= 2, [fullName]);

    const showMessage = (title: string, message: string) => {
        if (Platform.OS === 'web') {
            window.alert(message);
            return;
        }

        Alert.alert(title, message);
    };

    const handleSave = async () => {
        if (!userId || !canSave) return;

        setIsSaving(true);

        try {
            await authApi.updateProfile(userId, {
                full_name: fullName.trim(),
                email,
                updated_at: new Date().toISOString(),
            });

            await supabase.auth.updateUser({
                data: {
                    full_name: fullName.trim(),
                },
            });

            showMessage('Profil guncellendi', 'Profil bilgilerin basariyla kaydedildi.');
            router.back();
        } catch (error) {
            console.error(error);
            showMessage('Hata', 'Profil bilgileri kaydedilirken bir sorun olustu.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <ThemedView style={styles.screen}>
            <Stack.Screen options={{ title: 'Profil Duzenle' }} />

            <ScrollView contentContainerStyle={styles.content}>
                <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                    <View style={styles.field}>
                        <ThemedText type="defaultSemiBold">Ad Soyad</ThemedText>
                        <TextInput
                            value={fullName}
                            onChangeText={setFullName}
                            placeholder="Ad Soyad"
                            placeholderTextColor={colorScheme === 'dark' ? '#94A3B8' : '#64748B'}
                            style={[
                                styles.input,
                                {
                                    color: colors.text,
                                    borderColor: colors.border,
                                    backgroundColor: colors.background,
                                },
                            ]}
                        />
                    </View>

                    <View style={styles.field}>
                        <ThemedText type="defaultSemiBold">E-posta</ThemedText>
                        <TextInput
                            value={email}
                            editable={false}
                            style={[
                                styles.input,
                                styles.readOnlyInput,
                                {
                                    color: colors.text,
                                    borderColor: colors.border,
                                    backgroundColor: colors.background,
                                },
                            ]}
                        />
                        <ThemedText type="muted">
                            E-posta adresi kimlik dogrulama icin kullanildigindan bu ekrandan degistirilmiyor.
                        </ThemedText>
                    </View>
                </ThemedView>

                <Pressable
                    onPress={handleSave}
                    disabled={!canSave || isSaving}
                    style={[
                        styles.saveButton,
                        {
                            backgroundColor: colors.primary,
                            opacity: !canSave || isSaving ? 0.6 : 1,
                        },
                    ]}
                >
                    <ThemedText style={styles.saveButtonText}>
                        {isSaving ? 'Kaydediliyor...' : 'Degisiklikleri Kaydet'}
                    </ThemedText>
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
        gap: 18,
    },
    field: {
        gap: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
    },
    readOnlyInput: {
        opacity: 0.75,
    },
    saveButton: {
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});
