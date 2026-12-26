import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Listing } from '../types/models';
import { Colors, Radii, Shadows } from '../theme/tokens';

interface Props {
  listing: Listing;
  isSaved: boolean;
  displayTotalPrice: boolean;
  onPress: () => void;
  onToggleSave: () => void;
}

export function ListingCard({
  listing,
  isSaved,
  displayTotalPrice,
  onPress,
  onToggleSave,
}: Props) {
  const { formatPrice } = useApp();
  const [imageIdx, setImageIdx] = useState(0);
  const totalPrice = listing.pricePerNight * listing.nightsDefault + listing.cleaningFee + listing.serviceFee;

  const cyclePhoto = () => {
    setImageIdx((prev) => (prev + 1) % listing.images.length);
  };

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: listing.images[imageIdx] }} style={styles.image} />

        {listing.isGuestFavourite ? (
          <View style={[styles.guestBadge, Shadows.pill]}>
            <Text style={styles.guestBadgeText}>Guest favourite</Text>
          </View>
        ) : null}

        <Pressable onPress={onToggleSave} style={styles.heartBtn} hitSlop={10}>
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={24}
            color={isSaved ? Colors.brand : '#FFFFFF'}
          />
        </Pressable>

        <Pressable onPress={cyclePhoto} style={styles.dotsRow} hitSlop={12}>
          {listing.images.slice(0, 5).map((_, idx) => (
            <View
              key={idx}
              style={[styles.dot, idx === imageIdx ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </Pressable>
      </View>

      <View style={styles.meta}>
        <View style={styles.titleRow}>
          <Text style={styles.location} numberOfLines={1}>
            {listing.title}
          </Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={13} color={Colors.ink} />
            <Text style={styles.ratingText}>{listing.rating.toFixed(1)}</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>{listing.location} · {listing.placeType === 'room' ? 'Room' : 'Entire home'}</Text>
        <Text style={styles.subtitle}>{listing.host ? `Hosted by ${listing.host.name}` : listing.hostTypeLabel}</Text>
        <Text style={styles.subtitle}>
          {listing.nightsDefault} nights · {listing.dateRangeLabel}
        </Text>
        <Text style={styles.priceLine}>
          <Text style={styles.priceBold}>
            {formatPrice(displayTotalPrice ? totalPrice : listing.pricePerNight, listing.country)}
          </Text>
          <Text style={styles.priceSuffix}>
            {displayTotalPrice ? ' total before taxes' : ' night'}
          </Text>
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 28,
  },
  imageWrap: {
    position: 'relative',
    borderRadius: Radii.photo,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  image: {
    width: '100%',
    height: 290,
  },
  guestBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: Colors.background,
    borderRadius: Radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  guestBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.ink,
  },
  heartBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
    transform: [{ scale: 1.15 }],
  },
  dotInactive: {
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  meta: {
    marginTop: 12,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.ink,
    flex: 1,
    marginRight: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    color: Colors.ink,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 14,
    color: Colors.muted,
  },
  priceLine: {
    marginTop: 4,
    fontSize: 14,
    color: Colors.ink,
    textDecorationLine: 'underline',
  },
  priceBold: {
    fontWeight: '700',
  },
  priceSuffix: {
    fontWeight: '400',
  },
});
