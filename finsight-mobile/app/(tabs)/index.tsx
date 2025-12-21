import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/src/shared/ui/Button';
import { Link } from 'expo-router';


import { Text } from 'react-native';


export default function DashboardScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Finsight</ThemedText>
      <ThemedText style={styles.subtitle}>
        Bugün finansını yönetmeye hazır mısın? 🚀
      </ThemedText>

      <View style={styles.grid}>


        <Text style={{ fontFamily: 'OpenSansSemiBold' }}>Test Font</Text>
        <ThemedView style={styles.card}>
          <ThemedText type="defaultSemiBold">Bu Ay Gelir</ThemedText>
          <ThemedText style={styles.money}>₺ 0</ThemedText>
        </ThemedView>

        <ThemedView style={styles.card}>
          <ThemedText type="defaultSemiBold">Bu Ay Gider</ThemedText>
          <ThemedText style={styles.money}>₺ 0</ThemedText>
        </ThemedView>

        <ThemedView style={[styles.card, styles.cardWide]}>
          <ThemedText type="defaultSemiBold">Kalan Bütçe</ThemedText>
          <ThemedText style={styles.money}>₺ 0</ThemedText>
          <ThemedText style={styles.hint}>
            (Bütçe modülü gelince otomatik hesaplayacağız)
          </ThemedText>
        </ThemedView>
      </View>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Son İşlemler</ThemedText>

        <ThemedView style={styles.row}>
          <ThemedText>Henüz işlem yok</ThemedText>
          <Link href="/transactions/new">
            <ThemedText type="defaultSemiBold">+ Yeni işlem ekle</ThemedText>
          </Link>


        </ThemedView>

        <ThemedText style={styles.hint}>
          İlk MVP’de manuel işlem ekleme + listeleme yapacağız.
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  subtitle: {
    opacity: 0.8,
  },
  grid: {
    gap: 12,
    marginTop: 8,
  },
  card: {
    padding: 14,
    borderRadius: 16,
    gap: 6,
  },
  cardWide: {
    marginTop: 4,
  },
  money: {
    fontSize: 22,
    fontWeight: '700',
  },
  section: {
    marginTop: 10,
    padding: 14,
    borderRadius: 16,
    gap: 10,
  },
  row: {
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hint: {
    opacity: 0.7,
    fontSize: 12,
    marginTop: 4,
  },
  muted: {
    opacity: 0.6,
  },
});
