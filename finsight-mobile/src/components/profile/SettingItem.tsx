import React from 'react';
import { StyleSheet, TouchableOpacity, View, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface SettingItemProps {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    value?: string;
    isDestructive?: boolean;
    onPress?: () => void;
    showArrow?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
}

export function SettingItem({
    icon,
    title,
    value,
    isDestructive,
    onPress,
    showArrow = true,
    switchValue,
    onSwitchChange,
}: SettingItemProps) {
    const isSwitch = onSwitchChange !== undefined;

    const content = (
        <View style={styles.content}>
            <View style={[styles.iconContainer, isDestructive && styles.destructiveIcon]}>
                <Ionicons
                    name={icon}
                    size={20}
                    color={isDestructive ? '#FF3B30' : '#8E8E93'}
                />
            </View>

            <ThemedText style={[styles.title, isDestructive && styles.destructiveText]}>
                {title}
            </ThemedText>

            <View style={styles.rightContent}>
                {value && (
                    <ThemedText style={styles.value}>
                        {value}
                    </ThemedText>
                )}

                {isSwitch ? (
                    <Switch
                        value={switchValue}
                        onValueChange={onSwitchChange}
                    />
                ) : (
                    showArrow && (
                        <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                    )
                )}
            </View>
        </View>
    );

    if (isSwitch) {
        return (
            <ThemedView style={styles.container}>
                {content}
            </ThemedView>
        );
    }

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
            <ThemedView style={styles.container}>
                {content}
            </ThemedView>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: 'rgba(150, 150, 150, 0.1)',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(150, 150, 150, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    destructiveIcon: {
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
    },
    title: {
        flex: 1,
        fontSize: 16,
    },
    destructiveText: {
        color: '#FF3B30',
    },
    rightContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    value: {
        fontSize: 16,
        opacity: 0.6,
    },
});
