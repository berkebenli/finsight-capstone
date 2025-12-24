import { StyleSheet, View, Button as RNButton, Alert, Text } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link } from 'expo-router';
import { api } from '@/constants/api';
import { useState } from 'react';
import { Button } from '@/src/shared/ui/Button';

export default function DashboardScreen() {
  const [serverStatus, setServerStatus] = useState<string>('Kontrol Edilmedi');

  const checkConnection = async () => {
    try {
      setServerStatus('Bağlanıyor...');
      const data = await api.get('/'); // Backende istek at
      console.log('Server response:', data);
      setServerStatus(`Bağlı: ${data.message}`);
    } catch (error) {
      console.error(error);
      setServerStatus('Bağlantı Hatası! Backend çalışıyor mu?');
      Alert.alert("Hata", "Backend'e ulaşılamadı. 10.0.2.2 (Emulator) veya Local IP ayarlarını kontrol et.");
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Finsight</ThemedText>
      <ThemedText style={styles.subtitle}>
        Finansal Özgürlük Yolculuğu 🚀
      </ThemedText>

      {/* --- SERVER TEST PANELİ --- */}
      <View style={{ backgroundColor: '#222', padding: 10, borderRadius: 8, marginBottom: 10 }}>
        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>Server Durumu:</ThemedText>
        <ThemedText style={{ color: serverStatus.includes('Hata') ? 'red' : 'lightgreen' }}>
          {serverStatus}
        </ThemedText>
        <RNButton title="Bağlantıyı Test Et" onPress={checkConnection} />

        <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: '#444', paddingTop: 10, gap: 10 }}>
          <Link href="/sign-up" asChild>
            <RNButton title="Kayıt Ol Sayfasına Git (Test)" color="#0a84ff" />
          </Link>
          <Link href="/sign-in" asChild>
            <RNButton title="Giriş Yap Sayfasına Git (Test)" color="#32d74b" />
          </Link>
        </View>
      </View>
      {/* --------------------------- */}

      <View style={styles.grid}>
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
