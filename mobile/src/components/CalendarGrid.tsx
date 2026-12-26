import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/tokens';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const APRIL_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);
const MAY_PREVIEW = Array.from({ length: 14 }, (_, i) => i + 1);

interface Props {
  startDay: number;
  endDay: number;
  onSelectDay: (day: number) => void;
  unavailableDays?: number[];
}

export function CalendarGrid({
  startDay,
  endDay,
  onSelectDay,
  unavailableDays = [1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
}: Props) {
  const renderDay = (day: number, mutedMonth = false) => {
    const isUnavailable = mutedMonth || unavailableDays.includes(day);
    const isStart = !mutedMonth && day === startDay;
    const isEnd = !mutedMonth && day === endDay;
    const inRange = !mutedMonth && day > startDay && day < endDay;

    return (
      <Pressable
        key={`${mutedMonth ? 'm' : 'a'}-${day}`}
        onPress={isUnavailable ? undefined : () => onSelectDay(day)}
        style={[styles.cell, inRange && styles.inRangeCell]}
      >
        <View style={[styles.circle, (isStart || isEnd) && styles.selectedCircle]}>
          <Text
            style={[
              styles.dayText,
              isUnavailable && styles.unavailableText,
              (isStart || isEnd) && styles.selectedText,
            ]}
          >
            {day}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View>
      <View style={styles.weekRow}>
        {WEEKDAYS.map((wd, idx) => (
          <Text key={idx} style={styles.weekday}>
            {wd}
          </Text>
        ))}
      </View>

      <Text style={styles.monthTitle}>April 2024</Text>
      <View style={styles.grid}>{APRIL_DAYS.map((d) => renderDay(d, false))}</View>

      <Text style={[styles.monthTitle, { marginTop: 20 }]}>May 2024</Text>
      <View style={styles.grid}>{MAY_PREVIEW.map((d) => renderDay(d, true))}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  weekRow: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    paddingBottom: 8,
    marginBottom: 14,
  },
  weekday: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.ink,
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  inRangeCell: {
    backgroundColor: Colors.surface,
  },
  circle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircle: {
    backgroundColor: Colors.ink,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.ink,
  },
  unavailableText: {
    color: Colors.disabled,
    textDecorationLine: 'line-through',
    fontWeight: '400',
  },
  selectedText: {
    color: Colors.background,
  },
});
