import { Text, StyleSheet, TextProps } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme/colors';
import { Typography } from '@/constants/theme';

type TextType =
  | 'title'
  | 'subtitle'
  | 'default'
  | 'defaultSemiBold'
  | 'muted';

interface ThemedTextProps extends TextProps {
  type?: TextType;
}

export function ThemedText({
  style,
  type = 'default',
  ...props
}: ThemedTextProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  return (
    <Text
      {...props}
      style={[
        styles[type as TextType], // 🔥 kritik fix
        { color: colors.text },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.xl,
    lineHeight: Typography.lineHeight.xl,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.size.lg,
    lineHeight: Typography.lineHeight.lg,
  },
  default: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.md,
    lineHeight: Typography.lineHeight.md,
  },
  defaultSemiBold: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.size.md,
    lineHeight: Typography.lineHeight.md,
  },
  muted: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.sm,
    opacity: 0.7,
  },
});
