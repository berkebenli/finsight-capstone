import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface ProfileSectionProps {
    title?: string;
    children: React.ReactNode;
}

export function ProfileSection({ title, children }: ProfileSectionProps) {
    return (
        <View style={styles.container}>
            {title && (
                <ThemedText type="defaultSemiBold" style={styles.title}>
                    {title}
                </ThemedText>
            )}
            <ThemedView style={styles.card}>
                {children}
            </ThemedView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    title: {
        marginBottom: 8,
        paddingHorizontal: 4,
        fontSize: 14,
        textTransform: 'uppercase',
        opacity: 0.7,
    },
    card: {
        borderRadius: 16,
        overflow: 'hidden',
        padding: 4,
    },
});
