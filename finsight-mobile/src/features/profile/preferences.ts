import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const STORAGE_KEYS = {
    notificationsEnabled: 'profile.notifications.enabled',
    language: 'profile.language',
} as const;

export type AppLanguage = 'tr' | 'en';

async function getItem(key: string) {
    if (Platform.OS === 'web') {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem(key);
    }

    return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string) {
    if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, value);
        }
        return;
    }

    await SecureStore.setItemAsync(key, value);
}

export async function getNotificationsPreference() {
    const storedValue = await getItem(STORAGE_KEYS.notificationsEnabled);
    return storedValue === null ? true : storedValue === 'true';
}

export async function setNotificationsPreference(value: boolean) {
    await setItem(STORAGE_KEYS.notificationsEnabled, String(value));
}

export async function getLanguagePreference(): Promise<AppLanguage> {
    const storedValue = await getItem(STORAGE_KEYS.language);
    return storedValue === 'en' ? 'en' : 'tr';
}

export async function setLanguagePreference(value: AppLanguage) {
    await setItem(STORAGE_KEYS.language, value);
}
