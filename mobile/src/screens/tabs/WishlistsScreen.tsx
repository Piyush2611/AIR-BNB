import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii } from '../../theme/tokens';

export function WishlistsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { listings, wishlistIds, toggleWishlist, formatPrice } = useApp();
  const saved = listings.filter((item) => wishlistIds.includes(item.id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.heading}>Wishlists</Text>
      <FlatList
        data={saved}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
            style={styles.card}
          >
            <View style={styles.imgWrap}>
              <Image source={{ uri: item.images[0] }} style={styles.image} />
              <Pressable onPress={() => toggleWishlist(item.id)} style={styles.heart} hitSlop={8}>
                <Ionicons name="heart" size={20} color={Colors.brand} />
              </Pressable>
            </View>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.sub} numberOfLines={1}>
              {formatPrice(item.totalPrice ?? Math.round(item.pricePerNight * item.nightsDefault), item.country)} total
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No saved homes yet</Text>
            <Text style={styles.emptySub}>Tap the heart icon on any listing to save it here.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  heading: { fontSize: 30, fontWeight: '700', color: Colors.ink, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  row: { gap: 14, marginBottom: 20 },
  card: { flex: 1 },
  imgWrap: { position: 'relative', borderRadius: Radii.card, overflow: 'hidden' },
  image: { width: '100%', height: 150, backgroundColor: Colors.surface },
  heart: { position: 'absolute', top: 10, right: 10 },
  title: { fontSize: 15, fontWeight: '600', color: Colors.ink, marginTop: 8 },
  sub: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  empty: { paddingTop: 60, alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink },
  emptySub: { fontSize: 14, color: Colors.muted, textAlign: 'center' },
});
