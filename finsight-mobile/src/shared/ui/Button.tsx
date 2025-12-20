import { Pressable, Text, StyleSheet } from 'react-native';

type Props = {
    title: string;
    onPress?: () => void;
};

export function Button({ title, onPress }: Props) {
    return (
        <Pressable onPress={onPress} style={styles.btn}>
            <Text style={styles.txt}>{title}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    btn: { padding: 12, borderRadius: 12, alignItems: 'center' },
    txt: { fontWeight: '600' },
});
