import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/tokens';

interface Props {
  value: boolean;
  onValueChange: (next: boolean) => void;
  showCheck?: boolean;
}

export function ToggleSwitch({ value, onValueChange, showCheck = true }: Props) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={[styles.track, value ? styles.trackActive : styles.trackInactive]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
    >
      <View style={[styles.thumb, value ? styles.thumbRight : styles.thumbLeft]}>
        {value && showCheck ? (
          <Ionicons name="checkmark" size={14} color={Colors.ink} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 50,
    height: 30,
    borderRadius: 15,
    padding: 2,
    justifyContent: 'center',
  },
  trackActive: {
    backgroundColor: Colors.ink,
  },
  trackInactive: {
    backgroundColor: '#B0B0B0',
  },
  thumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbLeft: {
    alignSelf: 'flex-start',
  },
  thumbRight: {
    alignSelf: 'flex-end',
  },
});
