import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'HouseRulesModal'>;

export function HouseRulesModalScreen({ navigation, route }: Props) {
  const { bookings, listings } = useApp();
  const booking = bookings.find((b) => b.id === route.params.bookingId);
  const listing = listings.find((l) => l.id === route.params.listingId);
  const rules = booking?.houseRules ?? listing?.houseRules ?? bookings[0].houseRules;

  const checkInRules = rules.filter((r) => r.group === 'checkin');
  const duringRules = rules.filter((r) => r.group === 'during');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>House rules</Text>
        <Text style={styles.subtitle}>
          You&apos;ll be staying in someone&apos;s home, so please treat it with care and respect.
        </Text>

        <Text style={styles.groupTitle}>Checking in and out</Text>
        {checkInRules.map((rule, idx) => (
          <View key={idx} style={styles.ruleRow}>
            <Ionicons name={rule.icon as keyof typeof Ionicons.glyphMap} size={22} color={Colors.ink} />
            <Text style={styles.ruleText}>{rule.label}</Text>
          </View>
        ))}

        <Text style={[styles.groupTitle, { marginTop: 26 }]}>During your stay</Text>
        {duringRules.map((rule, idx) => (
          <View key={idx} style={styles.ruleRow}>
            <Ionicons
              name={rule.icon as keyof typeof Ionicons.glyphMap}
              size={22}
              color={rule.crossedOut ? Colors.muted : Colors.ink}
            />
            <Text style={styles.ruleText}>{rule.label}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingVertical: 14 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.ink },
  subtitle: { fontSize: 15, lineHeight: 22, color: Colors.ink, marginTop: 10, marginBottom: 24 },
  groupTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginBottom: 8 },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  ruleText: { fontSize: 16, color: Colors.ink },
});
