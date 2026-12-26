import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Colors, Radii } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

interface CountryOption {
  iso: string;
  name: string;
  dialCode: string;
  flag: string;
  example: string;
}

const COUNTRIES: CountryOption[] = [
  { iso: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳', example: '98765 43210' },
  { iso: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸', example: '415 555 0199' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', example: '7700 900077' },
  { iso: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪', example: '50 123 4567' },
  { iso: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬', example: '9123 4567' },
  { iso: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺', example: '412 345 678' },
  { iso: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦', example: '416 555 0142' },
  { iso: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪', example: '151 23456789' },
  { iso: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷', example: '6 12 34 56 78' },
  { iso: 'ES', name: 'Spain', dialCode: '+34', flag: '🇪🇸', example: '612 34 56 78' },
  { iso: 'DK', name: 'Denmark', dialCode: '+45', flag: '🇩🇰', example: '20 12 34 56' },
  { iso: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵', example: '90 1234 5678' },
  { iso: 'UA', name: 'Ukraine', dialCode: '+380', flag: '🇺🇦', example: '99 207 8873' },
  { iso: 'IT', name: 'Italy', dialCode: '+39', flag: '🇮🇹', example: '312 345 6789' },
];

const SOCIAL_OPTIONS = [
  { id: 'email', label: 'Continue with email', icon: 'mail-outline' as const, color: Colors.ink },
  { id: 'apple', label: 'Continue with Apple', icon: 'logo-apple' as const, color: Colors.ink },
  { id: 'google', label: 'Continue with Google', icon: 'logo-google' as const, color: '#DB4437' },
  { id: 'facebook', label: 'Continue with Facebook', icon: 'logo-facebook' as const, color: '#1877F2' },
];

export function LoginScreen({ navigation, route }: Props) {
  const { updateUser } = useApp();
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(COUNTRIES[0]); // India (+91) default
  const [pickerOpen, setPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [phone, setPhone] = useState('');
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.iso.toLowerCase().includes(q),
    );
  }, [countrySearch]);

  const handleContinue = async () => {
    const digits = phone.replace(/\D/g, '');
    const minDigits = selectedCountry.iso === 'IN' ? 10 : 7;
    if (digits.length < minDigits) {
      setError(`Please enter a valid ${minDigits}-digit phone number.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      updateUser({ countryCode: selectedCountry.dialCode, phoneNumber: digits });
      await api.requestOtp(selectedCountry.dialCode, digits);
      navigation.navigate('OtpVerification', {
        countryCode: selectedCountry.dialCode,
        phoneNumber: digits,
        listingId: route.params?.listingId,
      });
    } catch {
      setError('Could not request a code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const skipToExplore = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace('MainTabs');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={skipToExplore} hitSlop={10}>
          <Ionicons name="close" size={22} color={Colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Log in or sign up</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.welcomeHeading}>Welcome to Airbnb</Text>

          <View style={styles.groupedBox}>
            {/* Working Country/Region Dropdown */}
            <Pressable
              onPress={() => {
                setCountrySearch('');
                setPickerOpen(true);
              }}
              style={({ pressed }) => [styles.countryRow, pressed && { backgroundColor: Colors.surface }]}
              accessibilityRole="button"
              accessibilityLabel="Select country or region"
            >
              <View>
                <Text style={styles.fieldLabel}>Country/Region</Text>
                <Text style={styles.fieldValue}>
                  {selectedCountry.flag}  {selectedCountry.name} ({selectedCountry.dialCode})
                </Text>
              </View>
              <Ionicons name="chevron-down" size={20} color={Colors.ink} />
            </Pressable>

            {/* Phone Input */}
            <View style={[styles.phoneRow, focused && styles.phoneRowFocused]}>
              {focused || phone.length > 0 ? (
                <Text style={styles.floatingLabel}>Phone number</Text>
              ) : null}
              <View style={styles.phoneInputWrap}>
                <Text style={styles.dialPrefix}>{selectedCountry.dialCode}</Text>
                <TextInput
                  value={phone}
                  onChangeText={(txt) => {
                    setPhone(txt.replace(/[^\d\s]/g, '').slice(0, 14));
                    if (error) setError('');
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder={selectedCountry.example}
                  placeholderTextColor={Colors.disabled}
                  keyboardType="phone-pad"
                  style={styles.phoneInput}
                  returnKeyType="done"
                  onSubmitEditing={handleContinue}
                />
                {phone.length > 0 ? (
                  <Pressable onPress={() => setPhone('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={18} color={Colors.muted} />
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>

          {error ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={15} color="#C13515" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            <Text style={styles.helperText}>
              We&apos;ll call or text you to confirm your number. Standard message and data rates apply.
            </Text>
          )}

          <Pressable
            onPress={handleContinue}
            disabled={submitting}
            style={({ pressed }) => [
              styles.continueBtn,
              pressed && { opacity: 0.9 },
              submitting && { opacity: 0.7 },
            ]}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.continueText}>Continue</Text>
            )}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialList}>
            {SOCIAL_OPTIONS.map((item) => (
              <Pressable
                key={item.id}
                onPress={skipToExplore}
                style={({ pressed }) => [styles.socialBtn, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name={item.icon} size={20} color={item.color} style={styles.socialIcon} />
                <Text style={styles.socialLabel}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Country Picker Modal */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickerOpen(false)}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setPickerOpen(false)} hitSlop={10}>
              <Ionicons name="close" size={24} color={Colors.ink} />
            </Pressable>
            <Text style={styles.headerTitle}>Country/Region</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={Colors.muted} />
            <TextInput
              value={countrySearch}
              onChangeText={setCountrySearch}
              placeholder="Search country or code (e.g. India, +91)"
              placeholderTextColor={Colors.muted}
              style={styles.searchInput}
              autoCorrect={false}
            />
          </View>

          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => `${item.iso}-${item.dialCode}`}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const isSelected = item.iso === selectedCountry.iso;
              return (
                <Pressable
                  onPress={() => {
                    setSelectedCountry(item);
                    setError('');
                    setPickerOpen(false);
                  }}
                  style={styles.countryOption}
                >
                  <Text style={styles.optionFlag}>{item.flag}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionName, isSelected && { fontWeight: '700' }]}>
                      {item.name}
                    </Text>
                    <Text style={styles.optionCode}>{item.dialCode}</Text>
                  </View>
                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={22} color={Colors.brand} />
                  ) : (
                    <View style={styles.radioEmpty} />
                  )}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.ink,
  },
  content: {
    padding: 20,
  },
  welcomeHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.ink,
    marginBottom: 18,
    letterSpacing: -0.3,
  },
  groupedBox: {
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radii.input,
    overflow: 'hidden',
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderStrong,
  },
  fieldLabel: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: '500',
  },
  fieldValue: {
    fontSize: 16,
    color: Colors.ink,
    marginTop: 2,
    fontWeight: '500',
  },
  phoneRow: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 58,
    justifyContent: 'center',
  },
  phoneRowFocused: {
    borderWidth: 2,
    borderColor: Colors.ink,
    borderBottomLeftRadius: Radii.input,
    borderBottomRightRadius: Radii.input,
  },
  floatingLabel: {
    fontSize: 11,
    color: Colors.muted,
    marginBottom: 2,
  },
  phoneInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dialPrefix: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.ink,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.ink,
    paddingVertical: 2,
  },
  helperText: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.muted,
  },
  errorRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorText: {
    fontSize: 12,
    color: '#C13515',
    fontWeight: '500',
  },
  continueBtn: {
    marginTop: 18,
    height: 48,
    borderRadius: Radii.button,
    backgroundColor: Colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 22,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: 14,
    fontSize: 12,
    color: Colors.muted,
  },
  socialList: {
    gap: 14,
  },
  socialBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.ink,
    borderRadius: Radii.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  socialIcon: {
    position: 'absolute',
    left: 16,
  },
  socialLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.ink,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: 16,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.ink,
  },
  countryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  optionFlag: {
    fontSize: 24,
  },
  optionName: {
    fontSize: 16,
    color: Colors.ink,
  },
  optionCode: {
    fontSize: 13,
    color: Colors.muted,
    marginTop: 1,
  },
  radioEmpty: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
  },
});
