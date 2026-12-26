import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Amenities'>;

export function AmenitiesScreen({ navigation, route }: Props) {
  const { listings } = useApp();
  const listing = listings.find((l) => l.id === route.params.listingId) ?? listings[0];

  const grouped = listing.amenities.reduce<Record<string, typeof listing.amenities>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={Colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Amenities</Text>
        {Object.entries(grouped).map(([category, items]) => (
          <View key={category} style={styles.group}>
            <Text style={styles.groupTitle}>{category}</Text>
            {items.map((item) => (
              <View key={item.id} style={styles.row}>
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={24}
                  color={item.available ? Colors.ink : Colors.muted}
                />
                <Text
                  style={[
                    styles.rowLabel,
                    !item.available && { textDecorationLine: 'line-through', color: Colors.muted },
                  ]}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 16, paddingVertical: 10 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.ink, marginBottom: 22 },
  group: { marginBottom: 28 },
  groupTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLabel: { fontSize: 16, color: Colors.ink },
});
