import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii, Shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ExploreMap'>;

export function ExploreMapScreen({ navigation }: Props) {
  const { categories, filteredListings: listings, filters, setFilters, formatPrice } = useApp();
  const [selectedId, setSelectedId] = useState<string>(listings[0]?.id ?? '');

  const selected = listings.find((l) => l.id === selectedId) ?? listings[0];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Search Header */}
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => navigation.navigate('SearchModal', { initialStep: 'where' })}
          style={[styles.searchPill, Shadows.floating]}
        >
          <Ionicons name="search" size={20} color={Colors.ink} />
          <View style={{ flex: 1 }}>
            <Text style={styles.searchTitle}>{filters.where || 'Where to?'}</Text>
            <Text style={styles.searchSubtitle}>Anywhere · {filters.dateLabel} · Add guests</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('FiltersModal')}
          style={styles.filterBtn}
        >
          <Ionicons name="options-outline" size={20} color={Colors.ink} />
        </Pressable>
      </View>

      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => {
            const active = filters.category === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setFilters({ category: cat.id })}
                style={[styles.categoryItem, active && styles.categoryItemActive]}
              >
                <Ionicons
                  name={cat.icon as keyof typeof Ionicons.glyphMap}
                  size={22}
                  color={active ? Colors.ink : Colors.muted}
                />
                <Text style={[styles.categoryLabel, active && styles.categoryLabelActive]}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Styled Map Canvas with Price Pills */}
      <View style={styles.mapCanvas}>
        {/* Stylized water / landmass shapes echoing Europe */}
        <View style={[styles.landMass, { top: '8%', left: '12%', width: '78%', height: '65%', borderRadius: 90 }]} />
        <View style={[styles.landMass, { top: '34%', left: '4%', width: '44%', height: '38%', borderRadius: 60 }]} />
        <View style={[styles.landMass, { top: '4%', left: '42%', width: '32%', height: '24%', borderRadius: 50 }]} />
        <View style={styles.waterChannel} />

        {/* Location arrow button */}
        <Pressable onPress={() => navigation.goBack()} style={[styles.locateBtn, Shadows.pill]}>
          <Ionicons name="navigate-outline" size={20} color={Colors.ink} />
        </Pressable>

        {/* Interactive listing price markers (live from API) */}
        {listings.map((item) => {
          const isSelected = item.id === selectedId;
          const total = item.totalPrice ?? Math.round(item.pricePerNight * item.nightsDefault);
          return (
            <Pressable
              key={item.id}
              onPress={() => setSelectedId(item.id)}
              style={[
                styles.pricePin,
                Shadows.pill,
                { left: `${item.mapX - 10}%`, top: `${item.mapY}%` },
                isSelected && styles.pricePinSelected,
              ]}
            >
              <Text style={[styles.pricePinText, isSelected && styles.pricePinTextSelected]}>
                {formatPrice(total, item.country)}
              </Text>
            </Pressable>
          );
        })}

        <Text style={styles.mapWatermark}>Map preview · swap in react-native-maps for live tiles</Text>
      </View>

      {/* Peeked Bottom Sheet */}
      <View style={[styles.bottomSheet, Shadows.card]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.handleWrap}>
          <View style={styles.handle} />
          <Text style={styles.sheetHeading}>
            {listings.length} {listings.length === 1 ? 'home' : 'homes'}
          </Text>
        </Pressable>

        {selected ? (
          <Pressable
            onPress={() => navigation.navigate('ListingDetail', { listingId: selected.id })}
            style={styles.previewCard}
          >
            <Image source={{ uri: selected.images[0] }} style={styles.previewImage} />
            <View style={styles.previewMeta}>
              <View style={styles.previewTitleRow}>
                <Text style={styles.previewLocation} numberOfLines={1}>
                  {selected.location}
                </Text>
                <Text style={styles.previewRating}>★ {selected.rating.toFixed(1)}</Text>
              </View>
              <Text style={styles.previewSub} numberOfLines={1}>
                {selected.title}
              </Text>
              <Text style={styles.previewSub}>
                {selected.nightsDefault} nights · {selected.dateRangeLabel}
              </Text>
              <Text style={styles.previewPrice}>
                {formatPrice(selected.totalPrice ?? Math.round(selected.pricePerNight * selected.nightsDefault), selected.country)}{' '}
                <Text style={{ fontWeight: '400' }}>total before taxes</Text>
              </Text>
            </View>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 8,
    gap: 10,
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 12,
  },
  searchTitle: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  searchSubtitle: { fontSize: 12, color: Colors.muted, marginTop: 1 },
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesContainer: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  categoriesScroll: { paddingHorizontal: 18, gap: 22 },
  categoryItem: {
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: 4,
  },
  categoryItemActive: { borderBottomColor: Colors.ink },
  categoryLabel: { fontSize: 11, color: Colors.muted },
  categoryLabelActive: { color: Colors.ink, fontWeight: '600' },
  mapCanvas: {
    flex: 1,
    backgroundColor: Colors.mapWater,
    position: 'relative',
    overflow: 'hidden',
  },
  landMass: {
    position: 'absolute',
    backgroundColor: Colors.mapLand,
    borderWidth: 1,
    borderColor: '#D4E4D1',
  },
  waterChannel: {
    position: 'absolute',
    top: '22%',
    left: '36%',
    width: 28,
    height: 110,
    borderRadius: 14,
    backgroundColor: Colors.mapWater,
    transform: [{ rotate: '25deg' }],
  },
  locateBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pricePin: {
    position: 'absolute',
    backgroundColor: Colors.background,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E0E0E0',
  },
  pricePinSelected: {
    backgroundColor: Colors.ink,
    zIndex: 10,
    transform: [{ scale: 1.08 }],
  },
  pricePinText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.ink,
  },
  pricePinTextSelected: {
    color: Colors.background,
  },
  mapWatermark: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    fontSize: 11,
    color: '#4F6A7E',
    fontWeight: '500',
  },
  bottomSheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: Radii.sheet,
    borderTopRightRadius: Radii.sheet,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 22,
    marginTop: -20,
  },
  handleWrap: {
    alignItems: 'center',
    paddingBottom: 14,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D0D0D0',
    marginBottom: 12,
  },
  sheetHeading: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.ink,
  },
  previewCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radii.card,
    padding: 8,
  },
  previewImage: {
    width: 96,
    height: 82,
    borderRadius: 10,
  },
  previewMeta: { flex: 1, gap: 2 },
  previewTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  previewLocation: { fontSize: 14, fontWeight: '600', color: Colors.ink, flex: 1 },
  previewRating: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  previewSub: { fontSize: 12, color: Colors.muted },
  previewPrice: { fontSize: 13, fontWeight: '700', color: Colors.ink, marginTop: 2 },
});
