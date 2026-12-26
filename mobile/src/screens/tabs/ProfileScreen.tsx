import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors, Radii, Shadows } from '../../theme/tokens';

const SETTINGS_ROWS = [
  { icon: 'person-circle-outline' as const, label: 'Personal information' },
  { icon: 'card-outline' as const, label: 'Payments and payouts' },
  { icon: 'shield-checkmark-outline' as const, label: 'Login & security' },
  { icon: 'notifications-outline' as const, label: 'Notifications' },
  { icon: 'help-circle-outline' as const, label: 'Visit the Help Centre' },
];

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, hosts, isApiOnline } = useApp();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.heading}>Profile</Text>
          <View style={styles.apiBadge}>
            <View style={[styles.apiDot, { backgroundColor: isApiOnline ? '#16A34A' : '#DC2626' }]} />
            <Text style={styles.apiText}>{isApiOnline ? 'PostgreSQL live' : 'Disconnected'}</Text>
          </View>
        </View>

        {hosts[0] ? (
          <Pressable
            onPress={() => navigation.navigate('HostProfile', { hostId: hosts[0].id })}
            style={styles.userRow}
          >
            {user.avatar ? <Image source={{ uri: user.avatar }} style={styles.avatar} /> : <View style={[styles.avatar, { backgroundColor: Colors.surface }]} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userSub}>View host profile ({hosts[0].name})</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.ink} />
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => navigation.navigate('Login')}
          style={[styles.hostPromoCard, Shadows.card]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.promoTitle}>Airbnb your home</Text>
            <Text style={styles.promoSub}>It&apos;s easy to start hosting and earn extra income.</Text>
          </View>
          <Ionicons name="home" size={38} color={Colors.brand} />
        </Pressable>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Settings</Text>
        {SETTINGS_ROWS.map((row) => (
          <Pressable
            key={row.label}
            onPress={() => {
              if (row.label === 'Notifications') {
                navigation.navigate('NotificationPermission');
              }
            }}
            style={styles.row}
          >
            <Ionicons name={row.icon} size={22} color={Colors.ink} />
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>
        ))}

        <Pressable onPress={() => navigation.navigate('Login')} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Re-open onboarding / login flow</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 40 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  heading: { fontSize: 30, fontWeight: '700', color: Colors.ink },
  apiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  apiDot: { width: 8, height: 8, borderRadius: 4 },
  apiText: { fontSize: 11, fontWeight: '600', color: Colors.ink },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingBottom: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  avatar: { width: 58, height: 58, borderRadius: 29 },
  userName: { fontSize: 19, fontWeight: '600', color: Colors.ink },
  userSub: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  hostPromoCard: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.background,
    borderRadius: Radii.photo,
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  promoTitle: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  promoSub: { fontSize: 13, color: Colors.muted, marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginVertical: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.ink, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLabel: { flex: 1, fontSize: 16, color: Colors.ink },
  logoutBtn: { marginTop: 24 },
  logoutText: { fontSize: 15, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
});
