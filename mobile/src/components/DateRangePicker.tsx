import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../theme/tokens';
import { addDays, isoDay } from '../utils/tripDates';

export function DateRangePicker({ start, end, onChange }: {
  start: string; end: string; onChange: (start: string, end: string) => void;
}) {
  const [month, setMonth] = useState(start.slice(0, 7) + '-01');
  const date = new Date(month + 'T00:00:00Z');
  const year = date.getUTCFullYear(), m = date.getUTCMonth();
  const offset = (date.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const today = isoDay(new Date());
  const move = (delta: number) => setMonth(isoDay(new Date(Date.UTC(year, m + delta, 1))));
  const pick = (day: string) => {
    if (start && !end && day > start) onChange(start, day);
    else onChange(day, '');
  };
  return <View>
    <View style={styles.header}>
      <Pressable onPress={() => move(-1)} hitSlop={10} disabled={month <= today.slice(0, 7) + '-01'}><Text style={styles.arrow}>‹</Text></Pressable>
      <Text style={styles.title}>{date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</Text>
      <Pressable onPress={() => move(1)} hitSlop={10}><Text style={styles.arrow}>›</Text></Pressable>
    </View>
    <View style={styles.grid}>
      {['M','T','W','T','F','S','S'].map((d, i) => <Text key={i} style={styles.weekday}>{d}</Text>)}
      {Array.from({ length: offset }, (_, i) => <View key={'blank'+i} style={styles.cell} />)}
      {Array.from({ length }, (_, i) => {
        const day = addDays(month, i), disabled = day < today, selected = day === start || day === end;
        return <Pressable key={day} disabled={disabled} onPress={() => pick(day)} style={styles.cell}>
          <View style={[styles.circle, selected && styles.selected]}>
            <Text style={{ color: disabled ? Colors.disabled : selected ? '#fff' : Colors.ink }}>{i + 1}</Text>
          </View>
        </Pressable>;
      })}
    </View>
    <Text style={styles.hint}>{start && !end ? 'Select checkout' : 'Select check-in to start a new range'}</Text>
  </View>;
}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  title: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  arrow: { fontSize: 28, color: Colors.ink, paddingHorizontal: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.28%', textAlign: 'center', color: Colors.muted, paddingVertical: 6 },
  cell: { width: '14.28%', height: 43, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: Colors.ink },
  hint: { color: Colors.muted, marginTop: 8, fontSize: 12 },
});
