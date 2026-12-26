import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { DateRangePicker } from '../../components/DateRangePicker';
import { rangeLabel, nightsBetween, addDays } from '../../utils/tripDates';
import { useApp } from '../../context/AppContext';
import { Colors, Radii, Shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchModal'>;
type Step = 'where' | 'when' | 'who';


export function SearchModalScreen({ navigation, route }: Props) {
  const { regions, filters, setFilters, resetFilters, listings, currencyCode, toUsd } = useApp();
  const [step, setStep] = useState<Step>(route.params?.initialStep ?? 'where');
  const [topTab, setTopTab] = useState<'stays' | 'experiences'>('stays');
  const [budget, setBudget] = useState('');
  const [budgetError, setBudgetError] = useState('');
  const [whereDraft, setWhereDraft] = useState(filters.where);
  const country = listings.find(l => whereDraft.trim() && (l.location + ' ' + l.country).toLowerCase().includes(whereDraft.trim().toLowerCase()))?.country ?? 'India';
  const [selectedRegion, setSelectedRegion] = useState('flexible');
  const [startDate, setStartDate] = useState(filters.checkInDate);
  const [endDate, setEndDate] = useState(filters.checkOutDate);
  const [adults, setAdults] = useState(filters.adults);
  const [children, setChildren] = useState(filters.children);
  const [infants, setInfants] = useState(filters.infants);
  const [pets, setPets] = useState(filters.pets);

  const applySearch = () => {
    const checkout = endDate || addDays(startDate, 1);
    const terms = ['pool', 'wifi', 'kitchen', 'parking', 'pets', 'bath'];
    const amenities = terms.filter(term => new RegExp('\\b' + term + '\\b', 'i').test(whereDraft));
    let destination = whereDraft;
    for (const term of amenities) destination = destination.replace(new RegExp('\\b' + term + '\\b', 'gi'), ' ');
    destination = destination.replace(/\b(with|in|a|an)\b/gi, ' ').trim().replace(/\s+/g, ' ');
    const budgetUsd = budget ? toUsd(Number(budget), country) : null;
    if (budget && (budgetUsd === null || !Number.isFinite(budgetUsd) || budgetUsd <= 0)) {
      setStep('where');
      setBudgetError('Enter a valid budget when the currency rate is available.');
      return;
    }
    setFilters({
      where: amenities.length ? destination : whereDraft, amenities,
      minTotal: 0, maxTotal: budgetUsd !== null && budgetUsd > 0 ? budgetUsd : 50000, checkInDate: startDate, checkOutDate: checkout,
      nights: nightsBetween(startDate, checkout), dateLabel: rangeLabel(startDate, checkout),
      checkInDay: Number(startDate.slice(-2)), checkOutDay: Number(checkout.slice(-2)),
      adults: Math.max(1, adults), children, infants, pets,
    });
    navigation.goBack();
  };

  const totalGuests = adults + children;

  const renderStepper = (
    title: string,
    subtitle: string,
    value: number,
    onChange: (next: number) => void,
    underlineSub = false,
  ) => (
    <View style={styles.stepperRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.stepperTitle}>{title}</Text>
        <Text style={[styles.stepperSub, underlineSub && { textDecorationLine: 'underline' }]}>
          {subtitle}
        </Text>
      </View>
      <View style={styles.stepperControls}>
        <Pressable
          onPress={() => onChange(Math.max(0, value - 1))}
          style={[styles.circleBtn, value === 0 && styles.circleBtnDisabled]}
          disabled={value === 0}
        >
          <Ionicons name="remove" size={18} color={value === 0 ? Colors.disabled : Colors.ink} />
        </Pressable>
        <Text style={styles.stepperValue}>{value}</Text>
        <Pressable onPress={() => onChange(value + 1)} style={styles.circleBtn}>
          <Ionicons name="add" size={18} color={Colors.ink} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={[styles.closeBtn, Shadows.pill]}>
          <Ionicons name="close" size={20} color={Colors.ink} />
        </Pressable>

        <View style={styles.tabsRow}>
          <Pressable onPress={() => setTopTab('stays')} style={[styles.tabBtn, topTab === 'stays' && styles.tabBtnActive]}>
            <Text style={[styles.tabText, topTab === 'stays' && styles.tabTextActive]}>Stays</Text>
          </Pressable>
          <Pressable
            onPress={() => setTopTab('experiences')}
            style={[styles.tabBtn, topTab === 'experiences' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, topTab === 'experiences' && styles.tabTextActive]}>Experiences</Text>
          </Pressable>
        </View>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* WHERE */}
        {step === 'where' ? (
          <View style={[styles.expandedCard, Shadows.card]}>
            <Text style={styles.cardHeading}>Where to?</Text>
            <View style={styles.searchInputWrap}>
              <Ionicons name="search" size={18} color={Colors.ink} />
              <TextInput
                value={whereDraft}
                onChangeText={setWhereDraft}
                placeholder="Search destinations"
                placeholderTextColor={Colors.muted}
                style={styles.searchInput}
              />
            </View>
            <Text style={[styles.cardHeading, { marginTop: 16 }]}>Trip budget ({currencyCode(country)})</Text>
            <TextInput value={budget} onChangeText={v => { setBudget(v.replace(/[^0-9.]/g, '')); setBudgetError(''); }}
              keyboardType="decimal-pad" placeholder="Optional total for your stay" style={styles.searchInput} />
            {budgetError ? <Text style={{ color: '#C13515' }}>{budgetError}</Text> : null}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.regionRow}>
              {regions.map((region) => {
                const active = selectedRegion === region.id;
                return (
                  <Pressable
                    key={region.id}
                    onPress={() => {
                      setSelectedRegion(region.id);
                      setWhereDraft(region.query);
                    }}
                    style={styles.regionCard}
                  >
                    <Image
                      source={{ uri: region.imageUrl }}
                      style={[styles.regionImage, active && styles.regionImageActive]}
                    />
                    <Text style={[styles.regionLabel, active && { fontWeight: '600' }]}>
                      {region.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : (
          <Pressable onPress={() => setStep('where')} style={[styles.collapsedPill, Shadows.pill]}>
            <Text style={styles.collapsedLabel}>Where</Text>
            <Text style={styles.collapsedValue}>{whereDraft || "I'm flexible"}</Text>
          </Pressable>
        )}

        {/* WHEN */}
        {step === 'when' ? (
          <View style={[styles.expandedCard, Shadows.card]}>
            <Text style={styles.cardHeading}>When&apos;s your trip?</Text>
            <DateRangePicker start={startDate} end={endDate} onChange={(start, end) => {
              setStartDate(start); setEndDate(end);
            }} />
          </View>
        ) : (
          <Pressable onPress={() => setStep('when')} style={[styles.collapsedPill, Shadows.pill]}>
            <Text style={styles.collapsedLabel}>When</Text>
            <Text style={styles.collapsedValue}>
              {rangeLabel(startDate, endDate || addDays(startDate, 1))}
            </Text>
          </Pressable>
        )}

        {/* WHO */}
        {step === 'who' ? (
          <View style={[styles.expandedCard, Shadows.card]}>
            <Text style={styles.cardHeading}>Who&apos;s coming?</Text>
            {renderStepper('Adults', 'Ages 13 or above', adults, setAdults)}
            <View style={styles.divider} />
            {renderStepper('Children', 'Ages 2–12', children, setChildren)}
            <View style={styles.divider} />
            {renderStepper('Infants', 'Under 2', infants, setInfants)}
            <View style={styles.divider} />
            {renderStepper('Pets', 'Bringing a service animal?', pets, setPets, true)}
          </View>
        ) : (
          <Pressable onPress={() => setStep('who')} style={[styles.collapsedPill, Shadows.pill]}>
            <Text style={styles.collapsedLabel}>Who</Text>
            <Text style={styles.collapsedValue}>
              {totalGuests > 0 ? `${totalGuests} guest${totalGuests > 1 ? 's' : ''}` : 'Add guests'}
            </Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {step === 'when' ? (
          <>
            <Pressable onPress={() => setStep('who')}>
              <Text style={styles.clearLink}>Skip</Text>
            </Pressable>
            <Pressable onPress={() => setStep('who')} style={styles.nextBtn}>
              <Text style={styles.nextBtnText}>Next</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              onPress={() => {
                setWhereDraft('');
                setBudget('');
                setAdults(0);
                setChildren(0);
                setInfants(0);
                setPets(0);
                resetFilters();
              }}
            >
              <Text style={styles.clearLink}>Clear all</Text>
            </Pressable>
            <Pressable onPress={applySearch} style={styles.searchBtn}>
              <Ionicons name="search" size={16} color={Colors.background} />
              <Text style={styles.nextBtnText}>Search</Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.sheetBg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: { flexDirection: 'row', gap: 22 },
  tabBtn: { paddingBottom: 6, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabBtnActive: { borderBottomColor: Colors.ink },
  tabText: { fontSize: 16, fontWeight: '500', color: Colors.muted },
  tabTextActive: { color: Colors.ink, fontWeight: '600' },
  scrollContent: { padding: 16, gap: 14, paddingBottom: 32 },
  expandedCard: {
    backgroundColor: Colors.background,
    borderRadius: Radii.sheet,
    padding: 20,
  },
  cardHeading: { fontSize: 22, fontWeight: '700', color: Colors.ink, marginBottom: 16 },
  searchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radii.card,
    paddingHorizontal: 14,
    height: 50,
    marginBottom: 18,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.ink },
  regionRow: { gap: 12 },
  regionCard: { width: 118 },
  regionImage: {
    width: 118,
    height: 118,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  regionImageActive: { borderWidth: 2, borderColor: Colors.ink },
  regionLabel: { marginTop: 6, fontSize: 13, color: Colors.ink },
  collapsedPill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  collapsedLabel: { fontSize: 14, color: Colors.muted, fontWeight: '500' },
  collapsedValue: { fontSize: 14, color: Colors.ink, fontWeight: '600' },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: Colors.borderLight,
    borderRadius: Radii.pill,
    padding: 4,
    marginBottom: 18,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    alignItems: 'center',
  },
  segmentBtnActive: { backgroundColor: Colors.background },
  segmentText: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  chipsRow: { gap: 8, marginTop: 14 },
  flexChip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  flexChipActive: { borderColor: Colors.ink, backgroundColor: Colors.surface },
  flexChipText: { fontSize: 13, color: Colors.ink },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  stepperTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  stepperSub: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  circleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnDisabled: { borderColor: Colors.border },
  stepperValue: { fontSize: 15, fontWeight: '600', color: Colors.ink, minWidth: 16, textAlign: 'center' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  clearLink: { fontSize: 15, fontWeight: '600', color: Colors.ink, textDecorationLine: 'underline' },
  nextBtn: {
    backgroundColor: Colors.ink,
    borderRadius: Radii.button,
    paddingHorizontal: 26,
    paddingVertical: 13,
  },
  searchBtn: {
    backgroundColor: Colors.brand,
    borderRadius: Radii.button,
    paddingHorizontal: 22,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nextBtnText: { color: Colors.background, fontSize: 15, fontWeight: '600' },
});
