import { useState } from 'react';
import { StyleSheet, TextInput, Alert, View, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { api } from '@/constants/api';

export default function SignInScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [form, setForm] = useState({
        email: '',
        password: '',
    });

    const handleLogin = async () => {
        setErrorMsg('');
        if (!form.email || !form.password) {
            setErrorMsg('Lütfen tüm alanları doldurun.');
            return;
        }

        try {
            setLoading(true);
            console.log('Giriş isteği gönderiliyor...', form.email);

            // --- DEĞİŞEN KISIM BURASI ---
            // Eskiden: api.post kullanıyorduk (Hata veriyordu)
            // Şimdi: api.login kullanıyoruz (Form data gönderiyor)
            const response = await api.login(form.email, form.password);
            // ---------------------------

            console.log('Login success:', response);

            Alert.alert('Giriş Başarılı! 🔓', `Hoş geldin!`, [
                { text: 'Süper', onPress: () => router.replace('/') } // router.back yerine replace daha iyi olabilir
            ]);
            // İleride token'ı buraya kaydedeceğiz

        } catch (error: any) {
            console.error('Login Error:', error);
            setErrorMsg('Giriş başarısız. E-posta veya şifre hatalı.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{ title: 'Giriş Yap', headerBackTitle: 'Geri' }} />

            <ThemedText type="title" style={styles.header}>Tekrar Hoşgeldin 👋</ThemedText>
            <ThemedText style={styles.subHeader}>Hemen kaldığın yerden devam et.</ThemedText>

            <View style={styles.form}>
                {errorMsg ? (
                    <ThemedText style={{ color: 'red', textAlign: 'center', marginBottom: 10 }}>{errorMsg}</ThemedText>
                ) : null}

                <View style={styles.inputGroup}>
                    <ThemedText type="defaultSemiBold">E-posta</ThemedText>
                    <TextInput
                        style={styles.input}
                        placeholder="ornek@email.com"
                        placeholderTextColor="#666"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={form.email}
                        onChangeText={(t) => setForm({ ...form, email: t })}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <ThemedText type="defaultSemiBold">Şifre</ThemedText>
                    <TextInput
                        style={styles.input}
                        placeholder="******"
                        placeholderTextColor="#666"
                        secureTextEntry
                        value={form.password}
                        onChangeText={(t) => setForm({ ...form, password: t })}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    <ThemedText style={styles.buttonText}>
                        {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                    </ThemedText>
                </TouchableOpacity>
            </View>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
    },
    header: {
        marginBottom: 8,
        textAlign: 'center',
    },
    subHeader: {
        marginBottom: 30,
        textAlign: 'center',
        opacity: 0.7,
    },
    form: {
        gap: 20,
    },
    inputGroup: {
        gap: 8,
    },
    input: {
        backgroundColor: '#1a1a1a',
        color: '#fff',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
        fontSize: 16,
    },
    button: {
        backgroundColor: '#32d74b', // Login için Yeşil tonu kullanalım
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
