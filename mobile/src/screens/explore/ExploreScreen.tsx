import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { ListingCard } from '../../components/ListingCard';
import { ToggleSwitch } from '../../components/ToggleSwitch';
import { Colors, Radii, Shadows } from '../../theme/tokens';

export function ExploreScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    categories,
    filteredListings,
    wishlistIds,
    filters,
    setFilters,
    toggleWishlist,
    isLoading,
    apiError,
    isRefreshing,
    refreshAll,
    availabilityError,
  } = useApp();

  useFocusEffect(React.useCallback(() => {
    void refreshAll();
  }, [refreshAll]));

  const totalGuests = filters.adults + filters.children;
  const searchSummary = `${filters.where || 'Anywhere'} · ${filters.dateLabel || 'Any week'} · ${
    totalGuests > 0 ? `${totalGuests} guest${totalGuests > 1 ? 's' : ''}` : 'Add guests'
  }`;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Floating Search Bar + Filter Button */}
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => navigation.navigate('SearchModal', { initialStep: 'where' })}
          style={[styles.searchPill, Shadows.floating]}
        >
          <Ionicons name="search" size={20} color={Colors.ink} />
          <View style={styles.searchTextWrap}>
            <Text style={styles.searchTitle}>{filters.where || 'Where to?'}</Text>
            <Text style={styles.searchSubtitle} numberOfLines={1}>
              {searchSummary}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('FiltersModal')}
          style={styles.filterBtn}
          accessibilityLabel="Open filters"
        >
          <Ionicons name="options-outline" size={20} color={Colors.ink} />
        </Pressable>
      </View>

      {/* Category Icon Strip */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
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
                  size={24}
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

      {/* Feed */}
      <FlatList
        data={filteredListings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={refreshAll}
        ListHeaderComponent={
          <View>
          {availabilityError && <Text style={styles.emptySubtitle}>Availability could not be refreshed. Confirm dates before booking.</Text>}
          <View style={styles.totalPriceCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.totalPriceTitle}>Display total price</Text>
              <Text style={styles.totalPriceSubtitle}>Includes all fees, before taxes</Text>
            </View>
            <ToggleSwitch
              value={filters.displayTotalPrice}
              onValueChange={(next) => setFilters({ displayTotalPrice: next })}
            />
          </View>
          </View>
        }
        renderItem={({ item }) => (
          <ListingCard
            listing={item}
            isSaved={wishlistIds.includes(item.id)}
            displayTotalPrice={filters.displayTotalPrice}
            onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
            onToggleSave={() => toggleWishlist(item.id)}
          />
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.emptyWrap}>
              <ActivityIndicator size="large" color={Colors.brand} />
              <Text style={styles.emptySubtitle}>Loading stays from server…</Text>
            </View>
          ) : apiError ? (
            <View style={styles.emptyWrap}>
              <Ionicons name="cloud-offline-outline" size={40} color={Colors.muted} />
              <Text style={styles.emptyTitle}>Server unreachable</Text>
              <Text style={styles.emptySubtitle}>{apiError}</Text>
              <Pressable onPress={refreshAll} style={styles.resetBtn}>
                <Text style={styles.resetBtnText}>Retry</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <Ionicons name="home-outline" size={40} color={Colors.muted} />
              <Text style={styles.emptyTitle}>No exact matches</Text>
              <Text style={styles.emptySubtitle}>
                Try switching category or clearing your filters to see all homes.
              </Text>
              <Pressable
                onPress={() => setFilters({ category: 'omg', where: '', placeType: 'any' })}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>Show all homes</Text>
              </Pressable>
            </View>
          )
        }
      />

      {/* Floating Map Pill */}
      <Pressable
        onPress={() => navigation.navigate('ExploreMap')}
        style={[styles.mapPill, Shadows.floating]}
      >
        <Text style={styles.mapPillText}>Map</Text>
        <Ionicons name="map" size={16} color={Colors.background} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
  searchTextWrap: {
    flex: 1,
  },
  searchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.ink,
  },
  searchSubtitle: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 1,
  },
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  categoriesContainer: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  categoriesScroll: {
    paddingHorizontal: 18,
    gap: 24,
  },
  categoryItem: {
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: 5,
  },
  categoryItemActive: {
    borderBottomColor: Colors.ink,
  },
  categoryLabel: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '500',
  },
  categoryLabelActive: {
    color: Colors.ink,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 92,
  },
  totalPriceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.card,
    padding: 16,
    marginBottom: 22,
  },
  totalPriceTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.ink,
  },
  totalPriceSubtitle: {
    fontSize: 13,
    color: Colors.muted,
    marginTop: 2,
  },
  mapPill: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.ink,
    borderRadius: Radii.pill,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  mapPillText: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyWrap: {
    paddingVertical: 64,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.ink,
    marginTop: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.muted,
    textAlign: 'center',
    maxWidth: 260,
  },
  resetBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.ink,
    borderRadius: Radii.button,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.ink,
  },
});
