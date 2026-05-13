import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authApi } from '@/src/features/auth/api';
import { useAuthStore } from '@/src/features/auth/store';
import { supabase } from '@/src/services/supabase';

type AvatarOption = {
    name: string;
    url: string;
};

const DEFAULT_AVATAR_FILES = [
    'girl.png',
    'man (1).png',
    'man (2).png',
    'man (3).png',
    'man.png',
    'woman (1).png',
    'woman (2).png',
    'woman (3).png',
    'woman (4).png',
    'woman.png',
];

export function EditProfileScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const session = useAuthStore((state) => state.session);

    const userId = session?.user?.id;
    const email = session?.user?.email ?? '';
    const [fullName, setFullName] = useState(session?.user?.user_metadata?.full_name ?? '');
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [avatarOptions, setAvatarOptions] = useState<AvatarOption[]>([]);
    const [isLoadingAvatars, setIsLoadingAvatars] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadProfile = async () => {
            if (!userId) return;

            const profile = await authApi.getUserProfile(userId);
            if (!isMounted || !profile) return;

            if (profile.full_name) {
                setFullName(profile.full_name);
            }
            setAvatarUrl(profile.avatar_url ?? null);
        };

        loadProfile();

        return () => {
            isMounted = false;
        };
    }, [userId]);

    useEffect(() => {
        let isMounted = true;

        const loadAvatars = async () => {
            setIsLoadingAvatars(true);

            try {
                const { data, error } = await supabase.storage
                    .from('avatars')
                    .list('', {
                        limit: 100,
                        sortBy: { column: 'name', order: 'asc' },
                    });

                if (error) throw error;

                const listedFiles = (data ?? [])
                    .filter((item) => item.name.match(/\.(png|jpg|jpeg|webp)$/i))
                    .map((item) => item.name);
                const avatarFiles = listedFiles.length > 0 ? listedFiles : DEFAULT_AVATAR_FILES;
                const options = avatarFiles.map((fileName) => {
                    const { data: publicUrlData } = supabase.storage
                        .from('avatars')
                        .getPublicUrl(fileName);

                    return {
                        name: fileName,
                        url: publicUrlData.publicUrl,
                    };
                });

                if (isMounted) {
                    setAvatarOptions(options);
                }
            } catch (error) {
                console.error(error);
                if (isMounted) {
                    setAvatarOptions([]);
                }
            } finally {
                if (isMounted) {
                    setIsLoadingAvatars(false);
                }
            }
        };

        loadAvatars();

        return () => {
            isMounted = false;
        };
    }, []);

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
                avatar_url: avatarUrl,
                updated_at: new Date().toISOString(),
            });

            await supabase.auth.updateUser({
                data: {
                    full_name: fullName.trim(),
                    avatar_url: avatarUrl,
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
                    <View style={styles.avatarField}>
                        <ThemedText type="defaultSemiBold">Avatar Sec</ThemedText>

                        <View style={styles.currentAvatarWrap}>
                            {avatarUrl ? (
                                <Image source={{ uri: avatarUrl }} style={styles.currentAvatar} />
                            ) : (
                                <View style={[styles.currentAvatar, styles.avatarFallback, { backgroundColor: colors.primary }]}>
                                    <ThemedText style={styles.avatarFallbackText}>
                                        {fullName.trim().charAt(0).toUpperCase() || '?'}
                                    </ThemedText>
                                </View>
                            )}
                        </View>

                        {isLoadingAvatars ? (
                            <View style={styles.avatarLoading}>
                                <ActivityIndicator color={colors.primary} />
                                <ThemedText type="muted">Avatarlar yukleniyor...</ThemedText>
                            </View>
                        ) : avatarOptions.length === 0 ? (
                            <ThemedText type="muted">
                                avatars bucket icinde secilebilir avatar bulunamadi.
                            </ThemedText>
                        ) : (
                            <View style={styles.avatarGrid}>
                                {avatarOptions.map((avatar) => {
                                    const isSelected = avatarUrl === avatar.url;

                                    return (
                                        <Pressable
                                            key={avatar.name}
                                            onPress={() => setAvatarUrl(avatar.url)}
                                            style={[
                                                styles.avatarOption,
                                                {
                                                    borderColor: isSelected ? colors.primary : colors.border,
                                                    backgroundColor: colors.background,
                                                },
                                            ]}
                                        >
                                            <Image source={{ uri: avatar.url }} style={styles.avatarImage} />
                                            {isSelected ? (
                                                <View style={[styles.selectedBadge, { backgroundColor: colors.primary }]}>
                                                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                                                </View>
                                            ) : null}
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </View>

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
    avatarField: {
        gap: 12,
    },
    currentAvatarWrap: {
        alignItems: 'center',
    },
    currentAvatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
    },
    avatarFallback: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarFallbackText: {
        color: '#FFFFFF',
        fontSize: 36,
        fontWeight: '700',
    },
    avatarLoading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    avatarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    avatarOption: {
        width: 72,
        height: 72,
        borderRadius: 36,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    avatarImage: {
        width: 64,
        height: 64,
        borderRadius: 32,
    },
    selectedBadge: {
        position: 'absolute',
        right: -2,
        bottom: -2,
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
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
