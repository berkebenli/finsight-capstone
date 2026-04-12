import { Pressable, StyleSheet, View } from 'react-native';
import { Href, Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme/colors';
import { useNotifications } from '@/src/features/notifications/hooks';


export default function TabsLayout() {
  const router = useRouter();
  const { unreadCount } = useNotifications();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: Colors.light.primary },
        headerTitleStyle: { color: '#fff', fontSize: 20, fontFamily: 'OpenSansSemiBold' },
        headerTitleAlign: 'center',

        tabBarActiveTintColor: Colors.light.primary,
        tabBarInactiveTintColor: '#9CA3AF',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Finsight',
          headerRight: () => (
            <Pressable onPress={() => router.push('/notifications' as Href)} style={styles.bellButton}>
              <Ionicons name="notifications-outline" color="#fff" size={22} />
              {unreadCount > 0 ? <View style={styles.badge} /> : null}
            </Pressable>
          ),
          tabBarLabel: 'Ana',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Finsight',
          tabBarLabel: 'Bütçe',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Finsight',
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Finsight',
          tabBarLabel: 'Analiz',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart-outline" color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Finsight',
          tabBarLabel: 'İşlemler',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="swap-horizontal-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bellButton: {
    marginRight: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#ff6b6b',
  },
});
