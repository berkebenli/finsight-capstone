import React from 'react';
import { StyleSheet, View, TouchableOpacity, Animated } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface AuthTabSelectorProps {
    activeTab: 'signin' | 'signup';
    onTabChange: (tab: 'signin' | 'signup') => void;
}

export function AuthTabSelector({ activeTab, onTabChange }: AuthTabSelectorProps) {
    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'signin' && styles.activeTab]}
                onPress={() => onTabChange('signin')}
            >
                <ThemedText style={[styles.text, activeTab === 'signin' && styles.activeText]}>
                    Giriş Yap
                </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.tab, activeTab === 'signup' && styles.activeTab]}
                onPress={() => onTabChange('signup')}
            >
                <ThemedText style={[styles.text, activeTab === 'signup' && styles.activeText]}>
                    Kayıt Ol
                </ThemedText>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginBottom: 24,
        backgroundColor: 'rgba(150, 150, 150, 0.1)',
        borderRadius: 12,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: '#32d74b', // Using our green theme color
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
        opacity: 0.6,
    },
    activeText: {
        color: '#000',
        opacity: 1,
    },
});
