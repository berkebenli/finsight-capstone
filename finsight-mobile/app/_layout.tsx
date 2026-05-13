import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { useAuthStore } from '@/src/features/auth/store';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme/colors';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { session, loading, initialize } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    OpenSans: require('../assets/fonts/OpenSans-Regular.ttf'),
    OpenSansMedium: require('../assets/fonts/OpenSans-Medium.ttf'),
    OpenSansSemiBold: require('../assets/fonts/OpenSans-SemiBold.ttf'),
  });

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (loading || !fontsLoaded) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      // Redirect to the auth entry page (index).
      router.replace('/login');
    } else if (session && inAuthGroup) {
      // Redirect away from the sign-in page.
      router.replace('/(tabs)');
    }
  }, [session, segments, loading, fontsLoaded, router]);

  console.log('Fonts loaded:', fontsLoaded);

  if (!fontsLoaded || loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/(tabs)');
  };

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen
          name="categories/index"
          options={{
            title: 'Kategorilerim',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="notifications/index"
          options={{
            title: 'Bildirimler',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="mood-tags/index"
          options={{
            title: 'Ruh Hali Etiketlerim',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="transactions/new"
          options={{
            title: 'Yeni Islem',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="transactions/[id]"
          options={{
            title: 'Islemi Duzenle',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="budgets/new"
          options={{
            title: 'Yeni Butce',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="budgets/[id]"
          options={{
            title: 'Butceyi Duzenle',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="profile/edit"
          options={{
            title: 'Profil Duzenle',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="settings/privacy"
          options={{
            title: 'Gizlilik ve Guvenlik',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="settings/language"
          options={{
            title: 'Dil',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="settings/help"
          options={{
            title: 'Yardim ve Destek',
            headerTitleAlign: 'center',
            headerLeft: () => (
              <Pressable onPress={handleGoBack} style={{ paddingHorizontal: 8 }}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </Pressable>
            ),
          }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
