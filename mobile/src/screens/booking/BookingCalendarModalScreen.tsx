import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { DateRangePicker } from '../../components/DateRangePicker';
import { addDays, nightsBetween, rangeLabel } from '../../utils/tripDates';
import { useApp } from '../../context/AppContext';
import { Colors, Radii } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingCalendarModal'>;

export function BookingCalendarModalScreen({ navigation, route }: Props) {
  const { listings, filters, setFilters, formatPrice } = useApp();
  const listing = listings.find((l) => l.id === route.params.listingId) ?? listings[0];
  const [start, setStart] = useState(filters.checkInDate);
  const [end, setEnd] = useState(filters.checkOutDate);
  const checkout = end || addDays(start, 1);
  const nights = nightsBetween(start, checkout);
  const total = listing ? listing.pricePerNight * nights + listing.cleaningFee + listing.serviceFee : 0;
  const handleSave = () => {
    setFilters({ checkInDate: start, checkOutDate: checkout, nights,
      checkInDay: Number(start.slice(-2)), checkOutDay: Number(checkout.slice(-2)),
      dateLabel: rangeLabel(start, checkout) });
    navigation.goBack();
  };
  if (!listing) return <SafeAreaView style={styles.safe}><Text>Stay unavailable</Text></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.ink} />
        </Pressable>
        <Pressable
          onPress={() => {
            const tomorrow = addDays(new Date().toISOString().slice(0, 10), 1);
            setStart(tomorrow); setEnd(addDays(tomorrow, 5));
          }}
        >
          <Text style={styles.clearLink}>Reset dates</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.nightsTitle}>{nights} nights</Text>
        <Text style={styles.dateSubtitle}>
          {rangeLabel(start, checkout)}
        </Text>

        <View style={{ marginTop: 24 }}>
          <DateRangePicker start={start} end={end} onChange={(a, b) => { setStart(a); setEnd(b); }} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerPrice}>{formatPrice(total, listing.country)}</Text>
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
