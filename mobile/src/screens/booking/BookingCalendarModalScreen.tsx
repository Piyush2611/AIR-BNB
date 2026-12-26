import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { CalendarGrid } from '../../components/CalendarGrid';
import { useApp } from '../../context/AppContext';
import { Colors, Radii } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingCalendarModal'>;

export function BookingCalendarModalScreen({ navigation, route }: Props) {
  const { listings, filters, setFilters } = useApp();
  const listing = listings.find((l) => l.id === route.params.listingId) ?? listings[0];
  const [startDay, setStartDay] = useState(filters.checkInDay);
  const [endDay, setEndDay] = useState(filters.checkOutDay);

  const nights = Math.max(1, endDay - startDay);
  const total = Math.round(listing.pricePerNight * nights);

  const handleSelectDay = (day: number) => {
    if (startDay !== endDay) {
      setStartDay(day);
      setEndDay(day);
    } else if (day < startDay) {
      setStartDay(day);
    } else {
      setEndDay(day);
    }
  };

  const handleSave = () => {
    const finalEnd = endDay > startDay ? endDay : startDay + 1;
    setFilters({
      checkInDay: startDay,
      checkOutDay: finalEnd,
      nights: finalEnd - startDay,
      dateLabel: `${startDay}–${finalEnd} Apr`,
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.ink} />
        </Pressable>
        <Pressable
          onPress={() => {
            setStartDay(6);
            setEndDay(11);
          }}
        >
          <Text style={styles.clearLink}>Clear dates</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.nightsTitle}>{nights} nights</Text>
        <Text style={styles.dateSubtitle}>
          Sat, {startDay} Apr - Thu, {endDay > startDay ? endDay : startDay + 1} Apr
        </Text>

        <View style={{ marginTop: 24 }}>
          <CalendarGrid startDay={startDay} endDay={endDay} onSelectDay={handleSelectDay} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerPrice}>${total.toLocaleString('en-US')}</Text>
          <Text style={styles.footerRating}>★ {listing.rating.toFixed(1)}</Text>
          <Text style={styles.footerSub}>Total before taxes</Text>
        </View>
        <Pressable onPress={handleSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Save</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  clearLink: { fontSize: 15, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  nightsTitle: { fontSize: 24, fontWeight: '700', color: Colors.ink },
  dateSubtitle: { fontSize: 14, color: Colors.muted, marginTop: 4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  footerPrice: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  footerRating: { fontSize: 12, fontWeight: '600', color: Colors.ink, marginTop: 2 },
  footerSub: { fontSize: 12, color: Colors.muted },
  saveBtn: {
    backgroundColor: Colors.ink,
    borderRadius: Radii.button,
    paddingHorizontal: 28,
    paddingVertical: 13,
  },
  saveBtnText: { fontSize: 15, fontWeight: '600', color: Colors.background },
});
