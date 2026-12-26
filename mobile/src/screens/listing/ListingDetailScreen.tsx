import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii, Shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ListingDetail'>;
const { width } = Dimensions.get('window');

export function ListingDetailScreen({ navigation, route }: Props) {
  const { listingId } = route.params;
  const { listings, reviews, wishlistIds, toggleWishlist, getHostById, loadListingReviews, filters, formatPrice, user } = useApp();
  const listing = listings.find((l) => l.id === listingId);
  const host = listing ? (listing.host ?? getHostById(listing.hostId)) : null;
  const shownReviews = reviews.filter((r) => r.listingId === listing?.id);
  const isSaved = listing ? wishlistIds.includes(listing.id) : false;
  const [photoIdx, setPhotoIdx] = useState(0);

  React.useEffect(() => {
    if (listing?.id) {
      loadListingReviews(listing.id).catch(() => {});
    }
  }, [listing?.id, loadListingReviews]);

  if (!listing || !host) {
    return (
      <SafeAreaView style={styles.root}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 20 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.ink} />
        </Pressable>
        <Text style={{ padding: 20, color: Colors.muted }}>Loading stay details…</Text>
      </SafeAreaView>
    );
  }

  const totalPrice = listing.pricePerNight * filters.nights + listing.cleaningFee + listing.serviceFee;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Carousel (Screen 12) */}
        <View style={styles.heroWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setPhotoIdx(idx);
            }}
          >
            {listing.images.map((uri, idx) => (
              <Image key={idx} source={{ uri }} style={styles.heroImage} />
            ))}
          </ScrollView>

          <SafeAreaView edges={['top']} style={styles.heroOverlay}>
            <Pressable onPress={() => navigation.goBack()} style={[styles.circleIconBtn, Shadows.pill]}>
              <Ionicons name="chevron-back" size={20} color={Colors.ink} />
            </Pressable>
            <View style={styles.heroRightBtns}>
              <Pressable onPress={() => {}} style={[styles.circleIconBtn, Shadows.pill]}>
                <Ionicons name="share-outline" size={18} color={Colors.ink} />
              </Pressable>
              <Pressable onPress={() => toggleWishlist(listing.id)} style={[styles.circleIconBtn, Shadows.pill]}>
                <Ionicons
                  name={isSaved ? 'heart' : 'heart-outline'}
                  size={18}
                  color={isSaved ? Colors.brand : Colors.ink}
                />
              </Pressable>
            </View>
          </SafeAreaView>

          <View style={styles.counterPill}>
            <Text style={styles.counterText}>
              {photoIdx + 1} / {listing.images.length}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Title & Capacity */}
          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.subtitle}>{listing.subtitle}</Text>
          <Text style={styles.capacity}>
            {listing.maxGuests} guests · {listing.bedrooms} bedrooms · {listing.beds} beds ·{' '}
            {listing.bathrooms} bathrooms
          </Text>

          {/* Guest Favourite 3-Column Card */}
          {listing.isGuestFavourite ? (
            <Pressable
              onPress={() => navigation.navigate('Reviews', { listingId: listing.id })}
              style={styles.favCard}
            >
              <View style={styles.favCol}>
                <Text style={styles.favBig}>{listing.rating.toFixed(1)}</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Ionicons key={s} name="star" size={10} color={Colors.ink} />
                  ))}
                </View>
              </View>
              <View style={styles.favDivider} />
              <View style={[styles.favCol, { flex: 1.5 }]}>
                <Ionicons name="trophy-outline" size={16} color={Colors.ink} />
                <Text style={styles.favLabel}>Guest{'\n'}favourite</Text>
              </View>
              <View style={styles.favDivider} />
              <View style={styles.favCol}>
                <Text style={styles.favBig}>{listing.reviewCount}</Text>
                <Text style={styles.favReviewsLink}>Reviews</Text>
              </View>
            </Pressable>
          ) : null}

          {/* Rare Find */}
          {listing.isRareFind ? (
            <View style={styles.rareRow}>
              <Ionicons name="diamond-outline" size={26} color={Colors.brandDeep} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rareTitle}>This is a rare find</Text>
                <Text style={styles.rareSub}>{host.name}&apos;s place is usually fully booked.</Text>
              </View>
            </View>
          ) : null}

          <View style={styles.divider} />

          {/* Host Preview Row (Screen 13) */}
          <Pressable
            onPress={() => navigation.navigate('HostProfile', { hostId: host.id })}
            style={styles.hostRow}
          >
            <View style={styles.avatarWrap}>
              <Image source={{ uri: host.avatar }} style={styles.hostAvatar} />
              {host.isSuperhost ? (
                <View style={styles.superhostBadge}>
                  <Ionicons name="ribbon" size={11} color="#FFFFFF" />
                </View>
              ) : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.hostTitle}>Hosted by {host.name}</Text>
              <Text style={styles.hostSub}>
                {host.isSuperhost ? 'Superhost · ' : ''}
                {host.yearsHosting} years hosting
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>

          <View style={styles.divider} />

          {/* Host Highlights */}
          <View style={{ gap: 20 }}>
            {listing.highlights.map((hl, idx) => (
              <View key={idx} style={styles.highlightRow}>
                <Ionicons name={hl.icon as keyof typeof Ionicons.glyphMap} size={24} color={Colors.ink} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.highlightTitle}>{hl.title}</Text>
                  <Text style={styles.highlightDesc}>{hl.description}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Auto-Translation Banner */}
          {listing.translatedBanner ? (
            <View style={styles.translatedBanner}>
              <Text style={styles.translatedText}>
                Some info has been automatically translated.{' '}
                <Text style={styles.underline}>Show original</Text>
              </Text>
            </View>
          ) : null}

          {/* About This Space */}
          <Text style={styles.aboutText} numberOfLines={3}>
            {listing.aboutSpace}
          </Text>
          <Pressable
            onPress={() => navigation.navigate('AboutSpaceModal', { listingId: listing.id })}
            style={styles.showMoreRow}
          >
            <Text style={styles.showMoreText}>Show more</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.ink} />
          </Pressable>

          <View style={styles.divider} />

          {/* Where you'll sleep (Screen 14) */}
          <Text style={styles.sectionTitle}>Where you&apos;ll sleep</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bedroomScroll}>
            {listing.sleepingArrangements.map((room) => (
              <View key={room.id} style={styles.bedroomCard}>
                <Ionicons name="bed-outline" size={24} color={Colors.ink} />
                <Text style={styles.bedroomName}>{room.name}</Text>
                <Text style={styles.bedroomBeds}>{room.beds}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.divider} />

          {/* What this place offers (Screen 15) */}
          <Text style={styles.sectionTitle}>What this place offers</Text>
          <View style={{ gap: 16, marginTop: 14 }}>
            {listing.amenities.slice(0, 6).map((item) => (
              <View key={item.id} style={styles.amenityRow}>
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={24}
                  color={item.available ? Colors.ink : Colors.muted}
                />
                <Text
                  style={[
                    styles.amenityLabel,
                    !item.available && { textDecorationLine: 'line-through', color: Colors.muted },
                  ]}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={() => navigation.navigate('Amenities', { listingId: listing.id })}
            style={styles.outlineBtn}
          >
            <Text style={styles.outlineBtnText}>Show all 45 amenities</Text>
          </Pressable>

          <View style={styles.divider} />

          {/* Where you'll be */}
          <Text style={styles.sectionTitle}>Where you&apos;ll be</Text>
          <Text style={styles.mapLocationText}>{listing.location}</Text>
          <View style={styles.miniMap}>
            <View style={styles.miniMapRadius}>
              <View style={styles.miniMapPin}>
                <Ionicons name="home" size={18} color="#FFFFFF" />
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Rating Laurel & Review Carousel (Screen 16) */}
          <View style={styles.laurelBlock}>
            <View style={styles.laurelRow}>
              <Ionicons name="leaf-outline" size={34} color={Colors.ink} style={{ transform: [{ scaleX: -1 }] }} />
              <Text style={styles.laurelRating}>{listing.rating.toFixed(1)}</Text>
              <Ionicons name="leaf-outline" size={34} color={Colors.ink} />
            </View>
            <Text style={styles.laurelTitle}>Guest favourite</Text>
            <Text style={styles.laurelSub}>
              One of the most loved homes on Airbnb based on ratings, reviews and reliability
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.reviewsCarousel}>
            {shownReviews.map((rev) => (
              <Pressable
                key={rev.id}
                onPress={() => navigation.navigate('Reviews', { listingId: listing.id })}
                style={styles.reviewCard}
              >
                <Text style={styles.reviewStars}>★★★★★ · {rev.dateLabel}</Text>
                <Text style={styles.reviewQuote} numberOfLines={4}>
                  {rev.comment}
                </Text>
                <View style={styles.reviewerRow}>
                  <Image source={{ uri: rev.reviewerAvatar }} style={styles.reviewerAvatar} />
                  <View>
                    <Text style={styles.reviewerName}>{rev.reviewerName}</Text>
                    <Text style={styles.reviewerLoc}>{rev.reviewerLocation}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable
            onPress={() => navigation.navigate('Reviews', { listingId: listing.id })}
            style={styles.outlineBtn}
          >
            <Text style={styles.outlineBtnText}>Show all {listing.reviewCount} reviews</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Sticky Bottom Booking Bar */}
      <SafeAreaView edges={['bottom']} style={[styles.stickyBar, Shadows.card]}>
        <View>
          <Text style={styles.barPrice}>{formatPrice(totalPrice, listing.country)}</Text>
          <Text style={styles.barSub}>Total before taxes</Text>
          <Pressable onPress={() => navigation.navigate('BookingCalendarModal', { listingId: listing.id })}>
            <Text style={styles.barDateLink}>{filters.dateLabel}</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => {
            if (user.verified) navigation.navigate('RequestToBook', { listingId: listing.id });
            else navigation.navigate('Login', { listingId: listing.id });
          }}
          style={styles.reserveBtn}
        >
          <Text style={styles.reserveBtnText}>Reserve</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  heroWrap: { position: 'relative' },
  heroImage: { width, height: 290, backgroundColor: Colors.surface },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  heroRightBtns: { flexDirection: 'row', gap: 10 },
  circleIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterPill: {
    position: 'absolute',
    bottom: 14,
    right: 16,
    backgroundColor: Colors.badgeDark,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  counterText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  body: { padding: 20 },
  title: { fontSize: 25, fontWeight: '700', color: Colors.ink, letterSpacing: -0.3 },
  subtitle: { fontSize: 15, fontWeight: '600', color: Colors.ink, marginTop: 8 },
  capacity: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  favCard: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.card,
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  favCol: { flex: 1, alignItems: 'center', gap: 2 },
  favDivider: { width: StyleSheet.hairlineWidth, height: 36, backgroundColor: Colors.border },
  favBig: { fontSize: 18, fontWeight: '700', color: Colors.ink },
  starsRow: { flexDirection: 'row', gap: 1 },
  favLabel: { fontSize: 12, fontWeight: '600', color: Colors.ink, textAlign: 'center', lineHeight: 15 },
  favReviewsLink: { fontSize: 11, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
  rareRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22 },
  rareTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  rareSub: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginVertical: 24 },
  hostRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarWrap: { position: 'relative' },
  hostAvatar: { width: 46, height: 46, borderRadius: 23 },
  superhostBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.brandDeep,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  hostTitle: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  hostSub: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  highlightRow: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  highlightTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  highlightDesc: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  translatedBanner: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.input,
    padding: 14,
    marginBottom: 16,
  },
  translatedText: { fontSize: 14, color: Colors.ink, lineHeight: 20 },
  underline: { fontWeight: '600', textDecorationLine: 'underline' },
  aboutText: { fontSize: 15, lineHeight: 22, color: Colors.ink },
  showMoreRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  showMoreText: { fontSize: 15, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: Colors.ink },
  bedroomScroll: { gap: 12, marginTop: 14 },
  bedroomCard: {
    width: 142,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.card,
    padding: 16,
    gap: 8,
  },
  bedroomName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  bedroomBeds: { fontSize: 13, color: Colors.muted },
  amenityRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  amenityLabel: { fontSize: 15, color: Colors.ink },
  outlineBtn: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.ink,
    borderRadius: Radii.button,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  mapLocationText: { fontSize: 14, color: Colors.ink, marginTop: 6, marginBottom: 14 },
  miniMap: {
    height: 190,
    borderRadius: Radii.card,
    backgroundColor: Colors.mapLand,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D6E4D2',
  },
  miniMapRadius: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(227, 28, 95, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniMapPin: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.brandDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laurelBlock: { alignItems: 'center', marginBottom: 20 },
  laurelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  laurelRating: { fontSize: 54, fontWeight: '700', color: Colors.ink, letterSpacing: -1 },
  laurelTitle: { fontSize: 18, fontWeight: '700', color: Colors.ink, marginTop: 4 },
  laurelSub: { fontSize: 14, color: Colors.muted, textAlign: 'center', marginTop: 6, maxWidth: 280 },
  reviewsCarousel: { gap: 12 },
  reviewCard: {
    width: 268,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.card,
    padding: 16,
    justifyContent: 'space-between',
    minHeight: 190,
  },
  reviewStars: { fontSize: 12, fontWeight: '600', color: Colors.ink, marginBottom: 8 },
  reviewQuote: { fontSize: 14, lineHeight: 20, color: Colors.ink, flex: 1 },
  reviewerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  reviewerAvatar: { width: 38, height: 38, borderRadius: 19 },
  reviewerName: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  reviewerLoc: { fontSize: 12, color: Colors.muted },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  barPrice: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  barSub: { fontSize: 12, color: Colors.muted },
  barDateLink: { fontSize: 13, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline', marginTop: 1 },
  reserveBtn: {
    backgroundColor: Colors.brand,
    borderRadius: Radii.button,
    paddingHorizontal: 28,
    paddingVertical: 13,
  },
  reserveBtnText: { color: Colors.background, fontSize: 15, fontWeight: '600' },
});
