import { Platform, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme/colors';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type ChartSlice = {
    label: string;
    value: number;
    color: string;
};

type Props = {
    data: ChartSlice[];
    total: number;
};

export function ExpensePieChart({ data, total }: Props) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    if (!data.length || total <= 0) {
        return (
            <View style={[styles.emptyChart, { borderColor: colors.border, backgroundColor: colors.card }] }>
                <ThemedText type="defaultSemiBold">Veri yok</ThemedText>
                <ThemedText type="muted">Bu secimde harcama bulunmuyor.</ThemedText>
            </View>
        );
    }

    const conicGradient = buildConicGradient(data, total);

    return (
        <View style={styles.wrapper}>
            {Platform.OS === 'web' ? (
                <View style={[styles.chartOuter, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={[styles.webChart, { backgroundImage: conicGradient }]} />
                    <View style={[styles.chartInner, { backgroundColor: colors.background, borderColor: colors.border }]}>
                        <ThemedText type="defaultSemiBold">Toplam</ThemedText>
                        <ThemedText type="subtitle">{formatCurrency(total)}</ThemedText>
                    </View>
                </View>
            ) : (
                <View style={[styles.nativeFallback, { borderColor: colors.border, backgroundColor: colors.card }]}>
                    <ThemedText type="defaultSemiBold">Toplam Gider</ThemedText>
                    <ThemedText type="subtitle">{formatCurrency(total)}</ThemedText>
                </View>
            )}
        </View>
    );
}

function buildConicGradient(data: ChartSlice[], total: number) {
    let current = 0;
    const slices = data.map((item) => {
        const start = current;
        const percentage = (item.value / total) * 100;
        current += percentage;
        return `${item.color} ${start}% ${current}%`;
    });

    return `conic-gradient(${slices.join(', ')})`;
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        maximumFractionDigits: 0,
    }).format(value);
}

const styles = StyleSheet.create({
    wrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    chartOuter: {
        width: 220,
        height: 220,
        borderRadius: 999,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    webChart: {
        width: 220,
        height: 220,
        borderRadius: 999,
    },
    chartInner: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 999,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    nativeFallback: {
        width: 220,
        height: 220,
        borderRadius: 999,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    emptyChart: {
        width: 220,
        height: 220,
        borderRadius: 24,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
});
