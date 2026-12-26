import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Share,
  Linking,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'RequestToBook'>;

export function RequestToBookScreen({ navigation, route }: Props) {
  const { listings, filters, getHostById, createBooking, setFilters, formatPrice } = useApp();
  const listing = listings.find((l) => l.id === route.params.listingId);
  const host = listing ? (listing.host ?? getHostById(listing.hostId)) : null;
  const [message, setMessage] = useState('');
  const [breakdown, setBreakdown] = useState(false);
  const [guestEditor, setGuestEditor] = useState(false);
  const [adults, setAdults] = useState(filters.adults);
  const [children, setChildren] = useState(filters.children);
  const [submitting, setSubmitting] = useState(false);

  if (!listing || !host) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ padding: 20, color: Colors.muted }}>Loading booking details…</Text>
      </SafeAreaView>
    );
  }

  const guests = Math.max(1, filters.adults + filters.children);
  const totalUsd = Number(
    (listing.pricePerNight * filters.nights + listing.cleaningFee + listing.serviceFee).toFixed(2),
  );

  const handleBook = async () => {
    setSubmitting(true);
    try {
      const booking = await createBooking({ listing, messageToHost: message });
      navigation.replace('ReservationDetails', { bookingId: booking.id });
    } catch {
      Alert.alert('Booking error', 'Could not submit your booking request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Request to book</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Listing Summary Card */}
          <View style={styles.listingRow}>
            <Image source={{ uri: listing.images[0] }} style={styles.thumb} />
            <View style={styles.listingMeta}>
              <Text style={styles.listingType}>
                {listing.placeType === 'room' ? 'Private room' : 'Entire cabin'}
              </Text>
              <Text style={styles.listingTitle} numberOfLines={2}>
                {listing.title}
              </Text>
              <Text style={styles.listingRating}>
                ★ {listing.rating.toFixed(2)} ({listing.reviewCount})
                {host.isSuperhost ? ' · Superhost' : ''}
              </Text>
            </View>
          </View>

          <View style={styles.sectionBand} />

          <Pressable style={{ paddingHorizontal: 20, paddingBottom: 12 }} onPress={() => {
            void Share.share({ message: listing.title + ' · ' + listing.location + '\n' + filters.dateLabel +
              ' · ' + guests + ' guests\nTotal: ' + formatPrice(totalUsd, listing.country, true) +
              '\nPer guest: ' + formatPrice(totalUsd / guests, listing.country, true) }).catch(() => {});
          }}><Text style={styles.editLink}>Share trip summary</Text></Pressable>
          {/* Your trip */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your trip</Text>
            <View style={styles.tripRow}>
              <View>
                <Text style={styles.rowHeading}>Dates</Text>
                <Text style={styles.rowSub}>{filters.dateLabel}</Text>
              </View>
              <Pressable hitSlop={12} onPress={() => navigation.navigate('BookingCalendarModal', { listingId: listing.id })}>
                <Text style={styles.editLink}>Edit</Text>
              </Pressable>
            </View>
            <View style={styles.tripRow}>
              <View>
                <Text style={styles.rowHeading}>Guests</Text>
                <Text style={styles.rowSub}>
                  {guests} guest{guests > 1 ? 's' : ''}
                </Text>
              </View>
              <Pressable hitSlop={12} onPress={() => { setAdults(filters.adults); setChildren(filters.children); setGuestEditor(true); }}>
                <Text style={styles.editLink}>Edit</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.sectionBand} />

          {/* Your total */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your total</Text>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>{filters.nights} nights</Text>
              <Text style={styles.priceVal}>{formatPrice(totalUsd, listing.country, true)}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.totalBold}>Total</Text>
              <Text style={styles.totalBold}>{formatPrice(totalUsd, listing.country, true)}</Text>
            </View>
            <Text style={styles.rowSub}>Approx. per guest · {formatPrice(totalUsd / guests, listing.country, true)}</Text>
            <Pressable hitSlop={8} onPress={() => setBreakdown(value => !value)}>
              <Text style={[styles.editLink, { marginTop: 10 }]}>{breakdown ? 'Hide price breakdown' : 'Price breakdown'}</Text>
            </Pressable>
            {breakdown && <View>
              <Text style={styles.rowSub}>Nightly rate × {filters.nights} · {formatPrice(listing.pricePerNight * filters.nights, listing.country, true)}</Text>
              <Text style={styles.rowSub}>Cleaning fee · {formatPrice(listing.cleaningFee, listing.country, true)}</Text>
              <Text style={styles.rowSub}>Service fee · {formatPrice(listing.serviceFee, listing.country, true)}</Text>
              <Pressable onPress={() => { void Linking.openURL('https://www.exchangerate-api.com').catch(() => {}); }}>
                <Text style={styles.rowSub}>Rates by ExchangeRate-API</Text>
              </Pressable>
            </View>}
          </View>

          <View style={styles.sectionBand} />

          {/* Pay with */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pay with</Text>
            <View style={styles.payRow}>
              <View style={styles.cardBadgeRow}>
                <View style={[styles.mcCircle, { backgroundColor: '#EB001B' }]} />
                <View style={[styles.mcCircle, { backgroundColor: '#F79E1B', marginLeft: -8 }]} />
                <Text style={styles.cardDigits}>•••• 8941</Text>
              </View>
              <Text style={styles.editLink}>Edit</Text>
            </View>
          </View>

          <View style={styles.sectionBand} />

          {/* Message the host (Screen 23) */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Message the host</Text>
            <Text style={styles.sectionCopy}>
              Share why you&apos;re travelling, who&apos;s coming with you and what you love about the space.
            </Text>

            <View style={styles.hostMiniRow}>
              <Image source={{ uri: host.avatar }} style={styles.hostAvatar} />
              <View>
                <Text style={styles.rowHeading}>{host.name}</Text>
                <Text style={styles.rowSub}>Joined in {host.joinedYear}</Text>
              </View>
            </View>

            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder={`Hi ${host.name}! I'll be visiting...`}
              placeholderTextColor={Colors.muted}
              multiline
              textAlignVertical="top"
              style={styles.messageBox}
            />
          </View>

          <View style={styles.sectionBand} />

          {/* Cancellation policy */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cancellation policy</Text>
            <Text style={styles.sectionCopy}>
              {listing.cancellationPolicy}{' '}
              <Text style={styles.underline}>Learn more</Text>
            </Text>
          </View>

          <View style={styles.hairline} />

          {/* Host approval notice */}
          <View style={styles.noticeRow}>
            <Ionicons name="calendar-outline" size={28} color={Colors.brandDeep} />
            <Text style={styles.noticeText}>
              <Text style={{ fontWeight: '600' }}>
                Your reservation won&apos;t be confirmed until the host accepts your request (within 24 hours).
              </Text>{' '}
              You won&apos;t be charged until then.
            </Text>
          </View>

          <View style={styles.hairline} />

          {/* Legal agreement + Confirmation CTA (Screen 24) */}
          <View style={styles.section}>
            <Text style={styles.legalText}>
              By selecting the button below, I agree to the{' '}
              <Text style={styles.underline}>Host&apos;s House Rules</Text>,{' '}
              <Text style={styles.underline}>Ground rules for guests</Text>,{' '}
              <Text style={styles.underline}>Airbnb&apos;s Rebooking and Refund Policy</Text> and that
              Airbnb can <Text style={styles.underline}>charge my payment method</Text> if I&apos;m
              responsible for damage. I agree to pay the total amount shown if the Host accepts my
              booking request.
            </Text>

            <Pressable onPress={handleBook} disabled={submitting} style={styles.ctaBtn}>
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.ctaText}>Request to book</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={guestEditor} transparent animationType="fade" onRequestClose={() => setGuestEditor(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.guestSheet}>
            <Text style={styles.sectionTitle}>Edit guests</Text>
            {([['Adults', adults, setAdults], ['Children', children, setChildren]] as const).map(([label, count, update]) => (
              <View key={label} style={styles.tripRow}>
                <Text style={styles.rowHeading}>{label}</Text>
                <View style={styles.guestControls}>
                  <Pressable style={styles.stepBtn} onPress={() => update(Math.max(label === 'Adults' ? 1 : 0, count - 1))}>
                    <Text style={styles.rowHeading}>−</Text>
                  </Pressable>
                  <Text>{count}</Text>
                  <Pressable style={styles.stepBtn} onPress={() => {
                    if (adults + children < listing.maxGuests) update(count + 1);
                  }}><Text style={styles.rowHeading}>+</Text></Pressable>
                </View>
              </View>
            ))}
            <Pressable style={[styles.ctaBtn, { marginTop: 20 }]} onPress={() => {
              setFilters({ adults, children }); setGuestEditor(false);
            }}><Text style={styles.ctaText}>Save guests</Text></Pressable>
            <Pressable onPress={() => setGuestEditor(false)} style={{ alignItems: 'center', padding: 12 }}>
              <Text style={styles.editLink}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' },
  guestSheet: { backgroundColor: Colors.background, padding: 24, paddingBottom: 32, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  guestControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.ink },
  scrollContent: { paddingBottom: 36 },
  listingRow: { flexDirection: 'row', gap: 14, padding: 20 },
  thumb: { width: 108, height: 86, borderRadius: Radii.input },
  listingMeta: { flex: 1, justifyContent: 'space-between' },
  listingType: { fontSize: 12, color: Colors.muted },
  listingTitle: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  listingRating: { fontSize: 12, color: Colors.ink },
  sectionBand: { height: 8, backgroundColor: Colors.surface },
  hairline: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginHorizontal: 20 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: Colors.ink, marginBottom: 12 },
  sectionCopy: { fontSize: 14, lineHeight: 20, color: Colors.ink },
  tripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  rowHeading: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  rowSub: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  editLink: { fontSize: 14, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  priceLabel: { fontSize: 15, color: Colors.ink },
  priceVal: { fontSize: 15, color: Colors.ink },
  totalBold: { fontSize: 15, fontWeight: '700', color: Colors.ink, marginTop: 4 },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardBadgeRow: { flexDirection: 'row', alignItems: 'center' },
  mcCircle: { width: 20, height: 20, borderRadius: 10 },
  cardDigits: { marginLeft: 10, fontSize: 15, color: Colors.ink, fontWeight: '500' },
  hostMiniRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, marginBottom: 14 },
  hostAvatar: { width: 42, height: 42, borderRadius: 21 },
  messageBox: {
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radii.input,
    minHeight: 112,
    padding: 14,
    fontSize: 15,
    color: Colors.ink,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 20,
  },
  noticeText: { flex: 1, fontSize: 14, lineHeight: 20, color: Colors.ink },
  legalText: { fontSize: 12, lineHeight: 18, color: Colors.ink, marginBottom: 20 },
  underline: { textDecorationLine: 'underline', fontWeight: '600' },
  ctaBtn: {
    backgroundColor: Colors.brandDeep,
    borderRadius: Radii.button,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
