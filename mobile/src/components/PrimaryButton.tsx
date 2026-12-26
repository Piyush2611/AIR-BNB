import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { Colors, Radii } from '../theme/tokens';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'brand' | 'dark' | 'outline' | 'disabled';
  compact?: boolean;
  style?: ViewStyle;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'brand',
  compact = false,
  style,
}: Props) {
  const isDisabled = variant === 'disabled';
  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.full,
        variant === 'brand' && styles.brand,
        variant === 'dark' && styles.dark,
        variant === 'outline' && styles.outline,
        variant === 'disabled' && styles.disabled,
        pressed && !isDisabled && { opacity: 0.9 },
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          variant === 'outline' ? styles.outlineLabel : styles.lightLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  full: {
    height: 48,
    width: '100%',
  },
  compact: {
    height: 44,
    alignSelf: 'flex-start',
  },
  brand: {
    backgroundColor: Colors.brand,
  },
  dark: {
    backgroundColor: Colors.ink,
  },
  outline: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.ink,
  },
  disabled: {
    backgroundColor: Colors.disabledButton,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  lightLabel: {
    color: Colors.background,
  },
  outlineLabel: {
    color: Colors.ink,
  },
});
