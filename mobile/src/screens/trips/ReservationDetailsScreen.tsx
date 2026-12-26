import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii, Shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ReservationDetails'>;

export function ReservationDetailsScreen({ navigation, route }: Props) {
  const { bookings, listings, formatPrice } = useApp();
  const booking = bookings.find((b) => b.id === route.params.bookingId) ?? bookings[0];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 42 }}>
        {/* Header Close Button */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={[styles.closeBtn, Shadows.pill]}
          >
            <Ionicons name="close" size={20} color={Colors.ink} />
          </Pressable>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>
              {booking.status === 'confirmed' ? 'Confirmed' : 'Pending approval'}
            </Text>
          </View>
        </View>

        {/* Screen 26: Reservation Overview */}
        <View style={styles.section}>
          <Text style={styles.title}>{booking.listingSubtitle}</Text>
          <Image source={{ uri: booking.listingImage }} style={styles.heroImage} />

          <View style={styles.checkGrid}>
            <View style={styles.checkCol}>
              <Text style={styles.checkLabel}>Check-in</Text>
              <Text style={styles.checkDate}>{booking.checkInLabel}</Text>
              <Text style={styles.checkTime}>{booking.checkInTime}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={[styles.checkCol, { paddingLeft: 18 }]}>
              <Text style={styles.checkLabel}>Checkout</Text>
              <Text style={styles.checkDate}>{booking.checkOutLabel}</Text>
              <Text style={styles.checkTime}>{booking.checkOutTime}</Text>
            </View>
          </View>

          <View style={styles.hairline} />

          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={styles.actionRow}
          >
            <Ionicons name="chatbubble-outline" size={22} color={Colors.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Message your Host</Text>
              <Text style={styles.actionSub}>{booking.hostName}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>

          <View style={styles.hairline} />

          <Pressable
            onPress={() => navigation.navigate('HouseRulesModal', { bookingId: booking.id })}
            style={styles.actionRow}
          >
            <Ionicons name="home-outline" size={22} color={Colors.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Your place</Text>
              <Text style={styles.actionSub}>{booking.listingTitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>
        </View>

        <View style={styles.sectionBand} />

        {/* Screen 27: Reservation Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reservation details</Text>

          <View style={styles.detailRow}>
            <View>
              <Text style={styles.actionTitle}>Who&apos;s coming</Text>
              <Text style={styles.actionSub}>{booking.guests} guests</Text>
            </View>
            <View style={styles.avatarsRow}>
              <Image
                source={{ uri: booking.guestAvatars[0] ?? booking.hostAvatar }}
                style={styles.smallAvatar}
              />
              <View style={[styles.smallAvatar, styles.placeholderAvatar]} />
              <View style={[styles.smallAvatar, styles.placeholderAvatar]} />
            </View>
          </View>

          <View style={styles.hairline} />

          <View style={styles.detailBlock}>
            <Text style={styles.actionTitle}>Confirmation code</Text>
            <Text style={styles.codeText}>{booking.confirmationCode}</Text>
          </View>

          <View style={styles.hairline} />

          <View style={styles.detailBlock}>
            <Text style={styles.actionTitle}>Cancellation policy</Text>
            <Text style={styles.bodyText}>{booking.cancellationPolicy}</Text>
            <Text style={styles.underlineLink}>Read more</Text>
          </View>

          <View style={styles.hairline} />

          <Pressable
            onPress={() => navigation.navigate('HouseRulesModal', { bookingId: booking.id })}
            style={styles.navRow}
          >
            <Ionicons name="document-text-outline" size={22} color={Colors.ink} />
            <Text style={styles.navRowText}>House rules</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.ink} />
          </Pressable>

          <View style={styles.hairline} />

          <Pressable style={styles.navRow}>
            <Ionicons name="globe-outline" size={22} color={Colors.ink} />
            <Text style={styles.navRowText}>Get a PDF for visa purposes</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.ink} />
          </Pressable>
        </View>

        <View style={styles.sectionBand} />

        {/* Screen 28: Host Bio, Payment Info & Support */}
        <View style={styles.section}>
          <Text style={styles.bodyText}>{booking.hostBio}</Text>
          <Pressable onPress={() => navigation.navigate('HostProfile', { hostId: booking.hostId })}>
            <Text style={styles.underlineLink}>Show more</Text>
          </Pressable>
        </View>

        <View style={styles.sectionBand} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment info</Text>
          <View style={styles.detailBlock}>
            <Text style={styles.actionTitle}>Total cost</Text>
            <Text style={styles.actionSub}>
              {formatPrice(booking.totalUsd, listings.find(l => l.id === booking.listingId)?.country ?? 'United States', true)}
            </Text>
          </View>
          <View style={styles.hairline} />
          <Pressable style={styles.navRow}>
            <Ionicons name="briefcase-outline" size={22} color={Colors.ink} />
            <Text style={styles.navRowText}>Add details for expensing your trip</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.ink} />
          </Pressable>
          <View style={styles.hairline} />
          <Pressable style={styles.navRow}>
            <Ionicons name="receipt-outline" size={22} color={Colors.ink} />
            <Text style={styles.navRowText}>Get receipt</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.ink} />
          </Pressable>
        </View>

        <View style={styles.sectionBand} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get support anytime</Text>
          <Text style={[styles.bodyText, { marginBottom: 10 }]}>
            If you need help, we&apos;re available 24/7 from anywhere in the world.
          </Text>
          <Pressable style={styles.navRow}>
            <Ionicons name="headset-outline" size={22} color={Colors.ink} />
            <Text style={styles.navRowText}>Contact Airbnb Support</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.ink} />
          </Pressable>
          <View style={styles.hairline} />
          <Pressable style={styles.navRow}>
            <Ionicons name="help-circle-outline" size={22} color={Colors.ink} />
            <Text style={styles.navRowText}>Visit the Help Centre</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.ink} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusText: { fontSize: 12, fontWeight: '600', color: Colors.ink },
  section: { paddingHorizontal: 20, paddingVertical: 18 },
  sectionBand: { height: 8, backgroundColor: Colors.surface },
  hairline: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border },
  title: { fontSize: 26, fontWeight: '700', color: Colors.ink, marginBottom: 16, letterSpacing: -0.3 },
  heroImage: { width: '100%', height: 220, borderRadius: Radii.card, backgroundColor: Colors.surface },
  checkGrid: { flexDirection: 'row', paddingVertical: 20 },
  checkCol: { flex: 1 },
  verticalDivider: { width: StyleSheet.hairlineWidth, backgroundColor: Colors.border },
  checkLabel: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  checkDate: { fontSize: 16, fontWeight: '700', color: Colors.ink, marginTop: 4 },
  checkTime: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  actionTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  actionSub: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.ink, marginBottom: 12 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  avatarsRow: { flexDirection: 'row' },
  smallAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginLeft: -10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  placeholderAvatar: { backgroundColor: '#D8D8D8' },
  detailBlock: { paddingVertical: 14 },
  codeText: { fontSize: 15, fontWeight: '500', color: Colors.ink, letterSpacing: 0.8, marginTop: 3 },
  bodyText: { fontSize: 14, lineHeight: 20, color: Colors.ink, marginTop: 4 },
  underlineLink: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.ink,
    textDecorationLine: 'underline',
    marginTop: 8,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  navRowText: { flex: 1, fontSize: 15, color: Colors.ink, fontWeight: '500' },
});
