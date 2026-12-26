import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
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
import { PrimaryButton } from '../../components/PrimaryButton';
import { Colors, Radii } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Reviews'>;
type SortOption = 'recent' | 'highest' | 'lowest';

const SORT_LABELS: Record<SortOption, string> = {
  recent: 'Most recent',
  highest: 'Highest rated',
  lowest: 'Lowest rated',
};

export function ReviewsScreen({ navigation, route }: Props) {
  const { listings, reviews, loadListingReviews } = useApp();
  const listing = listings.find((l) => l.id === route.params.listingId) ?? listings[0];
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('recent');
  const [draftSort, setDraftSort] = useState<SortOption>('recent');
  const [sortModalOpen, setSortModalOpen] = useState(false);

  useEffect(() => {
    if (listing?.id) {
      loadListingReviews(listing.id, sort, query).catch(() => {});
    }
  }, [listing?.id, sort, query, loadListingReviews]);

  const visibleReviews = useMemo(
    () => reviews.filter((r) => r.listingId === listing?.id),
    [reviews, listing?.id],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} stickyHeaderIndices={[2]}>
        {/* Laurel Hero (Screen 19) */}
        <View style={styles.hero}>
          <View style={styles.laurelRow}>
            <Ionicons name="leaf-outline" size={34} color={Colors.ink} style={{ transform: [{ scaleX: -1 }] }} />
            <Text style={styles.ratingBig}>{listing.rating.toFixed(1)}</Text>
            <Ionicons name="leaf-outline" size={34} color={Colors.ink} />
          </View>
          <Text style={styles.heroTitle}>Guest favourite</Text>
          <Text style={styles.heroSub}>
            One of the most loved homes on Airbnb based on ratings, reviews and reliability
          </Text>
        </View>

        {/* Horizontal Breakdown Strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.breakdownRow}>
          <View style={styles.breakdownBars}>
            <Text style={styles.breakdownTitle}>Overall rating</Text>
            {([5, 4, 3, 2, 1] as const).map((level) => {
              const pct = listing.ratingBreakdown.overall[level];
              return (
                <View key={level} style={styles.barRow}>
                  <Text style={styles.barLabel}>{level}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>Cleanliness</Text>
            <Text style={styles.breakdownScore}>{listing.ratingBreakdown.cleanliness.toFixed(1)}</Text>
            <Ionicons name="sparkles-outline" size={26} color={Colors.ink} />
          </View>
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>Accuracy</Text>
            <Text style={styles.breakdownScore}>{listing.ratingBreakdown.accuracy.toFixed(1)}</Text>
            <Ionicons name="checkmark-circle-outline" size={26} color={Colors.ink} />
          </View>
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>Check-in</Text>
            <Text style={styles.breakdownScore}>{listing.ratingBreakdown.checkIn.toFixed(1)}</Text>
            <Ionicons name="key-outline" size={26} color={Colors.ink} />
          </View>
        </ScrollView>

        {/* Sticky Search & Sort Bar (Screen 21) */}
        <View style={styles.stickyControls}>
          <View style={styles.countSortRow}>
            <Text style={styles.reviewCount}>{listing.reviewCount} reviews</Text>
            <Pressable
              onPress={() => {
                setDraftSort(sort);
                setSortModalOpen(true);
              }}
              style={styles.sortPill}
            >
              <Text style={styles.sortPillText}>{SORT_LABELS[sort]}</Text>
              <Ionicons name="chevron-down" size={16} color={Colors.ink} />
            </Pressable>
          </View>
          <View style={styles.searchPill}>
            <Ionicons name="search" size={18} color={Colors.ink} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search reviews"
              placeholderTextColor={Colors.muted}
              style={styles.searchInput}
            />
          </View>
        </View>

        {/* Review Items */}
        <View style={styles.reviewList}>
          {visibleReviews.map((rev) => (
            <View key={rev.id} style={styles.reviewItem}>
              <View style={styles.reviewerRow}>
                <Image source={{ uri: rev.reviewerAvatar }} style={styles.avatar} />
                <View>
                  <Text style={styles.name}>{rev.reviewerName}</Text>
                  <Text style={styles.loc}>{rev.reviewerLocation}</Text>
                </View>
              </View>
              <Text style={styles.metaLine}>
                {'★'.repeat(rev.rating)} · {rev.dateLabel} · {rev.stayType}
              </Text>
              <Text style={styles.comment}>{rev.comment}</Text>
              {rev.translatedFrom ? (
                <Text style={styles.translatedNote}>
                  Translated from {rev.translatedFrom}.{' '}
                  <Text style={styles.underline}>Show original</Text>
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Sort By Dialog (Screen 20) */}
      <Modal transparent animationType="fade" visible={sortModalOpen} onRequestClose={() => setSortModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Pressable onPress={() => setSortModalOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={22} color={Colors.ink} />
              </Pressable>
              <Text style={styles.modalTitle}>Sort by</Text>
              <View style={{ width: 22 }} />
            </View>

            <View style={styles.radioList}>
              {(['recent', 'highest', 'lowest'] as SortOption[]).map((opt) => {
                const selected = draftSort === opt;
                return (
                  <Pressable key={opt} onPress={() => setDraftSort(opt)} style={styles.radioRow}>
                    <Text style={styles.radioLabel}>{SORT_LABELS[opt]}</Text>
                    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                      {selected ? <View style={styles.radioInner} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.modalFooter}>
              <PrimaryButton
                label="Save"
                variant="dark"
                onPress={() => {
                  setSort(draftSort);
                  setSortModalOpen(false);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 16, paddingVertical: 8 },
  content: { paddingBottom: 40 },
  hero: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 20 },
  laurelRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ratingBig: { fontSize: 56, fontWeight: '700', color: Colors.ink, letterSpacing: -1 },
  heroTitle: { fontSize: 20, fontWeight: '700', color: Colors.ink, marginTop: 4 },
  heroSub: { fontSize: 14, color: Colors.muted, textAlign: 'center', marginTop: 6, maxWidth: 280 },
  breakdownRow: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  breakdownBars: {
    width: 120,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: Colors.border,
    paddingRight: 14,
  },
  breakdownTitle: { fontSize: 13, fontWeight: '600', color: Colors.ink, marginBottom: 6 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 2 },
  barLabel: { fontSize: 11, color: Colors.ink, width: 10 },
  barTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: Colors.borderLight, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: Colors.ink },
  breakdownCard: {
    width: 102,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: Colors.border,
    paddingRight: 14,
    justifyContent: 'space-between',
  },
  breakdownScore: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginBottom: 14 },
  stickyControls: {
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  countSortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewCount: { fontSize: 20, fontWeight: '700', color: Colors.ink },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  sortPillText: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 14, color: Colors.ink },
  reviewList: { paddingHorizontal: 20, paddingTop: 18, gap: 26 },
  reviewItem: { gap: 8 },
  reviewerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  name: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  loc: { fontSize: 13, color: Colors.muted },
  metaLine: { fontSize: 12, fontWeight: '600', color: Colors.ink },
  comment: { fontSize: 15, lineHeight: 22, color: Colors.ink },
  translatedNote: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  underline: { textDecorationLine: 'underline', color: Colors.ink, fontWeight: '500' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: Colors.ink },
  radioList: { paddingHorizontal: 20, paddingVertical: 8 },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  radioLabel: { fontSize: 16, color: Colors.ink },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: { borderWidth: 7, borderColor: Colors.ink },
  radioInner: { width: 0, height: 0 },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
});
