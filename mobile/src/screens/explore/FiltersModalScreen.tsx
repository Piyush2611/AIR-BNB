import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { PlaceType } from '../../types/models';
import { Colors, Radii, Shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'FiltersModal'>;

const PLACE_TYPES: { id: PlaceType; label: string }[] = [
  { id: 'any', label: 'Any type' },
  { id: 'room', label: 'Room' },
  { id: 'entire_home', label: 'Entire home' },
];

const ROOM_CHIPS = ['Any', '1', '2', '3', '4', '5+'];

export function FiltersModalScreen({ navigation }: Props) {
  const { histogram, filteredListings, filters, setFilters, resetFilters } = useApp();
  const [placeType, setPlaceType] = useState<PlaceType>(filters.placeType);
  const [minTotal, setMinTotal] = useState(String(filters.minTotal));
  const [maxTotal, setMaxTotal] = useState(String(filters.maxTotal));
  const [bedrooms, setBedrooms] = useState('Any');

  const apply = () => {
    setFilters({
      placeType,
      minTotal: Number(minTotal.replace(/\D/g, '')) || 50,
      maxTotal: Number(maxTotal.replace(/\D/g, '')) || 2900,
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="close" size={22} color={Colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Filters</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Type of place */}
        <Text style={styles.sectionTitle}>Type of place</Text>
        <Text style={styles.sectionSub}>Search rooms, entire homes or any type of place</Text>
        <View style={styles.segmentWrap}>
          {PLACE_TYPES.map((opt) => {
            const active = placeType === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setPlaceType(opt.id)}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.divider} />

        {/* Price range histogram */}
        <Text style={styles.sectionTitle}>Price range</Text>
        <Text style={styles.sectionSub}>Total prices for 5 nights before taxes</Text>

        <View style={styles.histogramWrap}>
          {histogram.map((val, idx) => (
            <View key={idx} style={[styles.histBar, { height: Math.max(4, val * 1.4) }]} />
          ))}
        </View>
        <View style={styles.sliderTrack}>
          <View style={[styles.sliderThumb, Shadows.pill, { left: 0 }]} />
          <View style={styles.sliderLineActive} />
          <View style={[styles.sliderThumb, Shadows.pill, { right: 0 }]} />
        </View>

        <View style={styles.priceInputsRow}>
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Minimum</Text>
            <View style={styles.priceValueRow}>
              <Text style={styles.currency}>US$</Text>
              <TextInput
                value={minTotal}
                onChangeText={setMinTotal}
                keyboardType="number-pad"
                style={styles.priceInput}
              />
            </View>
          </View>
          <Text style={styles.dash}>–</Text>
          <View style={styles.priceBox}>
            <Text style={styles.priceLabel}>Maximum</Text>
            <View style={styles.priceValueRow}>
              <Text style={styles.currency}>US$</Text>
              <TextInput
                value={maxTotal}
                onChangeText={setMaxTotal}
                keyboardType="number-pad"
                style={styles.priceInput}
              />
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Rooms and beds */}
        <Text style={styles.sectionTitle}>Rooms and beds</Text>
        <Text style={[styles.sectionSub, { marginBottom: 12 }]}>Bedrooms</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {ROOM_CHIPS.map((chip) => {
            const active = bedrooms === chip;
            return (
              <Pressable
                key={chip}
                onPress={() => setBedrooms(chip)}
                style={[styles.roomChip, active && styles.roomChipActive]}
              >
                <Text style={[styles.roomChipText, active && styles.roomChipTextActive]}>
                  {chip}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={() => {
            setPlaceType('any');
            setMinTotal('50');
            setMaxTotal('2900');
            setBedrooms('Any');
            resetFilters();
          }}
        >
          <Text style={styles.clearLink}>Clear all</Text>
        </Pressable>
        <Pressable onPress={apply} style={styles.showBtn}>
          <Text style={styles.showBtnText}>Show {filteredListings.length} places</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.ink },
  content: { padding: 20, paddingBottom: 32 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: Colors.ink },
  sectionSub: { fontSize: 14, color: Colors.muted, marginTop: 4 },
  segmentWrap: {
    marginTop: 18,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: 12,
    overflow: 'hidden',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: Colors.border,
    backgroundColor: Colors.background,
  },
  segmentBtnActive: { backgroundColor: Colors.ink },
  segmentLabel: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  segmentLabelActive: { color: Colors.background },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginVertical: 26 },
  histogramWrap: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 70,
    paddingHorizontal: 8,
  },
  histBar: {
    flex: 1,
    marginHorizontal: 1.5,
    backgroundColor: Colors.ink,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  sliderTrack: {
    height: 28,
    justifyContent: 'center',
    position: 'relative',
    marginTop: -6,
  },
  sliderLineActive: {
    height: 2,
    backgroundColor: Colors.ink,
    marginHorizontal: 14,
  },
  sliderThumb: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priceInputsRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priceBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radii.input,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  priceLabel: { fontSize: 11, color: Colors.muted },
  priceValueRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  currency: { fontSize: 14, color: Colors.muted },
  priceInput: { flex: 1, fontSize: 15, fontWeight: '500', color: Colors.ink, paddingVertical: 2 },
  dash: { color: Colors.muted, fontSize: 18 },
  chipsRow: { gap: 10 },
  roomChip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.pill,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  roomChipActive: { backgroundColor: Colors.ink, borderColor: Colors.ink },
  roomChipText: { fontSize: 14, color: Colors.ink, fontWeight: '500' },
  roomChipTextActive: { color: Colors.background },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  clearLink: { fontSize: 15, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
  showBtn: {
    backgroundColor: Colors.ink,
    borderRadius: Radii.button,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  showBtnText: { fontSize: 15, fontWeight: '600', color: Colors.background },
});
