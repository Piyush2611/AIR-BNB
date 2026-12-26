import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii, Shadows } from '../../theme/tokens';

export function TripsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { bookings, isRefreshing, refreshAll } = useApp();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.heading}>Trips</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        refreshing={isRefreshing}
        onRefresh={refreshAll}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Upcoming reservations</Text>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('ReservationDetails', { bookingId: item.id })}
            style={[styles.card, Shadows.card]}
          >
            <Image source={{ uri: item.listingImage }} style={styles.image} />
            <View style={styles.body}>
              <Text style={styles.badge}>
                {item.status === 'confirmed' ? 'Confirmed' : 'Pending host approval'}
              </Text>
              <Text style={styles.title} numberOfLines={2}>
                {item.listingSubtitle}
              </Text>
              <Text style={styles.dates}>
                {item.checkInLabel} – {item.checkOutLabel} · {item.guests} guests
              </Text>
              <Text style={styles.code}>Code: {item.confirmationCode}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  heading: { fontSize: 30, fontWeight: '700', color: Colors.ink, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginBottom: 14 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  card: {
    backgroundColor: Colors.background,
    borderRadius: Radii.photo,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  image: { width: '100%', height: 170, backgroundColor: Colors.surface },
  body: { padding: 16, gap: 4 },
  badge: { fontSize: 12, fontWeight: '600', color: Colors.brandDeep },
  title: { fontSize: 18, fontWeight: '700', color: Colors.ink },
  dates: { fontSize: 14, color: Colors.muted },
  code: { fontSize: 12, color: Colors.muted, marginTop: 4 },
});
