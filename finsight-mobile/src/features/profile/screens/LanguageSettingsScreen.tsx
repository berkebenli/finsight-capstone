import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    AppLanguage,
    getLanguagePreference,
    setLanguagePreference,
} from '@/src/features/profile/preferences';

const LANGUAGE_OPTIONS: { value: AppLanguage; label: string; description: string }[] = [
    {
        value: 'tr',
        label: 'Turkce',
        description: 'Arayuz metinleri icin varsayilan tercih.',
    },
    {
        value: 'en',
        label: 'English',
        description: 'Rapor ve demo gostermeleri icin kullanisli alternatif.',
    },
];

export function LanguageSettingsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>('tr');

    useEffect(() => {
        let isMounted = true;

        const loadPreference = async () => {
            const value = await getLanguagePreference();
            if (isMounted) {
                setSelectedLanguage(value);
            }
        };

        loadPreference();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSelect = async (value: AppLanguage) => {
        setSelectedLanguage(value);
        await setLanguagePreference(value);
    };

    return (
        <ThemedView style={styles.screen}>
            <Stack.Screen options={{ title: 'Dil' }} />

            <ScrollView contentContainerStyle={styles.content}>
                <ThemedView style={[styles.card, { backgroundColor: colors.card }]}>
                    <ThemedText type="subtitle">Dil Tercihi</ThemedText>
                    <ThemedText type="muted">
                        Bu tercih cihazda saklanir. Uygulamadaki metinler ileride coklu dil destegi genislediginde bu secime gore uyarlanacaktir.
                    </ThemedText>

                    <View style={styles.optionList}>
                        {LANGUAGE_OPTIONS.map((option) => {
                            const isActive = option.value === selectedLanguage;
                            return (
                                <Pressable
                                    key={option.value}
                                    onPress={() => handleSelect(option.value)}
                                    style={[
                                        styles.optionRow,
                                        {
                                            borderColor: isActive ? colors.primary : colors.border,
                                            backgroundColor: colors.background,
                                        },
                                    ]}
                                >
                                    <View style={styles.optionText}>
                                        <ThemedText type="defaultSemiBold">{option.label}</ThemedText>
                                        <ThemedText type="muted">{option.description}</ThemedText>
                                    </View>

                                    <Ionicons
                                        name={isActive ? 'radio-button-on' : 'radio-button-off'}
                                        size={22}
                                        color={isActive ? colors.primary : colors.text}
                                    />
                                </Pressable>
                            );
                        })}
                    </View>
                </ThemedView>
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
    },
    card: {
        borderRadius: 20,
        padding: 18,
        gap: 16,
    },
    optionList: {
        gap: 12,
    },
    optionRow: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    optionText: {
        flex: 1,
        gap: 4,
    },
});
