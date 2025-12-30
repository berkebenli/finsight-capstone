import { useState } from 'react';
import { StyleSheet, TextInput, Alert, View, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuthStore } from '@/src/features/auth/store';
import { AuthTabSelector } from '@/src/components/auth/AuthTabSelector';

export default function AuthScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [signinForm, setSigninForm] = useState({ email: '', password: '' });
    const [signupForm, setSignupForm] = useState({ full_name: '', email: '', password: '' });

    const handleLogin = async () => {
        setErrorMsg('');
        if (!signinForm.email || !signinForm.password) {
            setErrorMsg('Lütfen tüm alanları doldurun.');
            return;
        }

        try {
            setLoading(true);
            await useAuthStore.getState().signInWithEmail(signinForm.email, signinForm.password);

            // Redirect is handled by global listener in app/_layout.tsx
            // But we can show a success toast or vibration here if desired
        } catch (error: any) {
            console.error('Login Error:', error);
            setErrorMsg('Giriş başarısız. E-posta veya şifre hatalı.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        setErrorMsg('');
        if (!signupForm.full_name || !signupForm.email || !signupForm.password) {
            setErrorMsg('Lütfen tüm alanları doldurun.');
            return;
        }

        try {
            setLoading(true);
            await useAuthStore.getState().signUpWithEmail(signupForm.email, signupForm.password, signupForm.full_name);
            Alert.alert('Başarılı! 🎉', 'Hesabınız oluşturuldu. Lütfen giriş yapın.', [
                { text: 'Tamam', onPress: () => setActiveTab('signin') }
            ]);
        } catch (error: any) {
            console.error('Register Error:', error);
            setErrorMsg(error.message || 'Kayıt başarısız oldu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>

                    <View style={styles.headerContainer}>
                        {/* Logo or App Name could go here */}
                        <View style={styles.logoPlaceholder}>
                            <ThemedText style={styles.logoText}>F</ThemedText>
                        </View>
                        <ThemedText type="title" style={styles.header}>
                            {activeTab === 'signin' ? 'Tekrar Hoşgeldin' : 'Aramıza Katıl'}
                        </ThemedText>
                        <ThemedText style={styles.subHeader}>
                            {activeTab === 'signin'
                                ? 'Hemen kaldığın yerden devam et.'
                                : 'Finansal özgürlüğün burada başlıyor.'}
                        </ThemedText>
                    </View>

                    <AuthTabSelector activeTab={activeTab} onTabChange={setActiveTab} />

                    <View style={styles.form}>
                        {errorMsg ? (
                            <ThemedText style={styles.errorText}>{errorMsg}</ThemedText>
                        ) : null}

                        {activeTab === 'signup' && (
                            <View style={styles.inputGroup}>
                                <ThemedText type="defaultSemiBold">Ad Soyad</ThemedText>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Örn: Adın Soyadın"
                                    placeholderTextColor="#666"
                                    value={signupForm.full_name}
                                    onChangeText={(t) => setSignupForm({ ...signupForm, full_name: t })}
                                />
                            </View>
                        )}

                        <View style={styles.inputGroup}>
                            <ThemedText type="defaultSemiBold">E-posta</ThemedText>
                            <TextInput
                                style={styles.input}
                                placeholder="ornek@email.com"
                                placeholderTextColor="#666"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={activeTab === 'signin' ? signinForm.email : signupForm.email}
                                onChangeText={(t) =>
                                    activeTab === 'signin'
                                        ? setSigninForm({ ...signinForm, email: t })
                                        : setSignupForm({ ...signupForm, email: t })
                                }
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <ThemedText type="defaultSemiBold">Şifre</ThemedText>
                            <TextInput
                                style={styles.input}
                                placeholder="******"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={activeTab === 'signin' ? signinForm.password : signupForm.password}
                                onChangeText={(t) =>
                                    activeTab === 'signin'
                                        ? setSigninForm({ ...signinForm, password: t })
                                        : setSignupForm({ ...signupForm, password: t })
                                }
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={activeTab === 'signin' ? handleLogin : handleRegister}
                            disabled={loading}
                        >
                            <ThemedText style={styles.buttonText}>
                                {loading
                                    ? 'İşlem yapılıyor...'
                                    : (activeTab === 'signin' ? 'Giriş Yap' : 'Kayıt Ol')}
                            </ThemedText>
                        </TouchableOpacity>
                    </View>

                    {/* Footer / Toggle Helper */}
                    <View style={styles.footer}>
                        <ThemedText style={styles.footerText}>
                            {activeTab === 'signin' ? "Hesabın yok mu?" : "Zaten hesabın var mı?"}
                        </ThemedText>
                        <TouchableOpacity onPress={() => setActiveTab(activeTab === 'signin' ? 'signup' : 'signin')}>
                            <ThemedText type="defaultSemiBold" style={styles.linkText}>
                                {activeTab === 'signin' ? "Hemen Kayıt Ol" : "Giriş Yap"}
                            </ThemedText>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
        paddingTop: 60,
        justifyContent: 'center',
        flexGrow: 1,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoPlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 16,
        backgroundColor: '#32d74b',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    logoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    header: {
        marginBottom: 8,
        textAlign: 'center',
        fontSize: 28,
    },
    subHeader: {
        textAlign: 'center',
        opacity: 0.6,
        fontSize: 16,
    },
    form: {
        gap: 20,
    },
    inputGroup: {
        gap: 8,
    },
    input: {
        backgroundColor: 'rgba(150, 150, 150, 0.1)',
        color: '#fff',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.2)',
        fontSize: 16,
    },
    button: {
        backgroundColor: '#32d74b',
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
    errorText: {
        color: '#ff4444',
        textAlign: 'center',
        marginBottom: 10,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginTop: 40,
    },
    footerText: {
        opacity: 0.6,
    },
    linkText: {
        color: '#32d74b',
    },
});
