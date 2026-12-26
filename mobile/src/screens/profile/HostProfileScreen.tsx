import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { api } from '../../services/api';
import { HostProfile, Listing, ReviewItem } from '../../types/models';
import { Colors, Radii, Shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'HostProfile'>;

export function HostProfileScreen({ navigation, route }: Props) {
  const [host, setHost] = useState<HostProfile | null>(null);
  const [hostReviews, setHostReviews] = useState<ReviewItem[]>([]);
  const [hostListings, setHostListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getHostProfile(route.params.hostId)
      .then((res) => {
        if (!active) return;
        setHost(res.host);
        setHostListings(res.listings ?? []);
        setHostReviews(res.reviews ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [route.params.hostId]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.ink} />
        </Pressable>
      </View>

      {loading || !host ? (
        <View style={styles.centerState}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.brand} />
          ) : (
            <Text style={{ color: Colors.muted }}>Host profile unavailable.</Text>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.profileCard, Shadows.card]}>
            <View style={styles.leftCol}>
              <View style={styles.avatarWrap}>
                <Image source={{ uri: host.avatar }} style={styles.avatar} />
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.hostName}>{host.name}</Text>
              {host.isSuperhost ? (
                <View style={styles.superRow}>
                  <Ionicons name="ribbon-outline" size={14} color={Colors.ink} />
                  <Text style={styles.superText}>Superhost</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.rightCol}>
              <View style={styles.statBlock}>
                <Text style={styles.statVal}>{host.reviewCount}</Text>
                <Text style={styles.statLabel}>Reviews</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBlock}>
                <Text style={styles.statVal}>{host.rating.toFixed(1).replace('.', ',')} ★</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBlock}>
                <Text style={styles.statVal}>{host.yearsHosting}</Text>
                <Text style={styles.statLabel}>Years hosting</Text>
              </View>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="globe-outline" size={22} color={Colors.ink} />
            <Text style={styles.infoText}>Lives in {host.livesIn}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Stays hosted by {host.name}</Text>
          {hostListings.length ? hostListings.map((stay) => (
            <Pressable key={stay.id} onPress={() => navigation.navigate('ListingDetail', { listingId: stay.id })} style={styles.infoRow}>
              {stay.images[0] ? <Image source={{ uri: stay.images[0] }} style={styles.stayThumb} /> : null}
              <View style={{ flex: 1 }}>
                <Text style={styles.reviewerName}>{stay.title}</Text>
                <Text style={styles.reviewerDate}>{stay.location}</Text>
              </View>
            </Pressable>
          )) : <Text style={{ color: Colors.muted }}>No live stays yet.</Text>}
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>{host.name}&apos;s reviews</Text>
          {hostReviews.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
              {hostReviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <Text style={styles.reviewQuote} numberOfLines={5}>
                    &ldquo;{rev.comment}&rdquo;
                  </Text>
                  <View style={styles.reviewerRow}>
                    <Image source={{ uri: rev.reviewerAvatar }} style={styles.reviewerAvatar} />
                    <View>
                      <Text style={styles.reviewerName}>{rev.reviewerName}</Text>
                      <Text style={styles.reviewerDate}>{rev.dateLabel}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ color: Colors.muted, fontSize: 14 }}>No reviews yet.</Text>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>{host.name}&apos;s confirmed information</Text>
          <View style={styles.confirmedList}>
            {host.confirmedInfo.map((info) => (
              <View key={info} style={styles.confirmedRow}>
                <Ionicons name="checkmark" size={20} color={Colors.ink} />
                <Text style={styles.confirmedText}>{info}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  stayThumb: { width: 64, height: 52, borderRadius: 8 },
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 40 },
  profileCard: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: Radii.sheet,
    padding: 22,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderLight,
    marginBottom: 24,
  },
  leftCol: { flex: 1.3, alignItems: 'center', justifyContent: 'center' },
  avatarWrap: { position: 'relative' },
  avatar: { width: 92, height: 92, borderRadius: 46 },
  verifiedBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.brandDeep,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  hostName: { fontSize: 22, fontWeight: '700', color: Colors.ink, marginTop: 12 },
  superRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  superText: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  rightCol: { flex: 1, justifyContent: 'center', paddingLeft: 18 },
  statBlock: { paddingVertical: 8 },
  statVal: { fontSize: 20, fontWeight: '700', color: Colors.ink },
  statLabel: { fontSize: 11, color: Colors.muted, fontWeight: '500' },
  statDivider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  infoText: { fontSize: 15, color: Colors.ink },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginVertical: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.ink, marginBottom: 14 },
  carousel: { gap: 12 },
  reviewCard: {
    width: 268,
    minHeight: 170,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.card,
    padding: 16,
    justifyContent: 'space-between',
  },
  reviewQuote: { fontSize: 14, lineHeight: 20, color: Colors.ink },
  reviewerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  reviewerAvatar: { width: 38, height: 38, borderRadius: 19 },
  reviewerName: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  reviewerDate: { fontSize: 12, color: Colors.muted },
  confirmedList: { gap: 12 },
  confirmedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  confirmedText: { fontSize: 15, color: Colors.ink },
});
