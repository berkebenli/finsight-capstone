import { useState } from 'react';
import { StyleSheet, TextInput, Alert, View, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { api } from '@/constants/api';

export default function SignUpScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [form, setForm] = useState({
        full_name: '',
        email: '',
        password: '',
    });

    const handleRegister = async () => {
        setErrorMsg('');
        if (!form.full_name || !form.email || !form.password) {
            setErrorMsg('Lütfen tüm alanları doldurun.');
            return;
        }

        try {
            setLoading(true);
            console.log('Sending register request...', form);
            const response = await api.post('/users/', form);
            console.log('Register success:', response);
            Alert.alert('Başarılı! 🎉', 'Hesabınız oluşturuldu. Lütfen giriş yapın.', [
                { text: 'Tamam', onPress: () => router.back() }
            ]);
        } catch (error: any) {
            console.error('Register Error:', error);
            setErrorMsg(error.message || 'Kayıt başarısız oldu.');
            Alert.alert('Hata', error.message || 'Kayıt başarısız.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{ title: 'Hesap Oluştur', headerBackTitle: 'Geri' }} />

            <ThemedText type="title" style={styles.header}>FinsightA Katıl 🚀</ThemedText>
            <ThemedText style={styles.subHeader}>Finansal özgürlüğün burada başlıyor.</ThemedText>

            <View style={styles.form}>
                {errorMsg ? (
                    <ThemedText style={{ color: 'red', textAlign: 'center', marginBottom: 10 }}>{errorMsg}</ThemedText>
                ) : null}
                <View style={styles.inputGroup}>
                    <ThemedText type="defaultSemiBold">Ad Soyad</ThemedText>
                    <TextInput
                        style={styles.input}
                        placeholder="Örn: Tuğba Cebeci"
                        placeholderTextColor="#666"
                        value={form.full_name}
                        onChangeText={(t) => setForm({ ...form, full_name: t })}
                    />
                </View>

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
                    onPress={handleRegister}
                    disabled={loading}
                >
                    <ThemedText style={styles.buttonText}>
                        {loading ? 'Kaydediliyor...' : 'Kayıt Ol'}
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
        backgroundColor: '#0a84ff',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
