import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Colors, Radii } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'OtpVerification'>;

export function OtpVerificationScreen({ navigation, route }: Props) {
  const { countryCode, phoneNumber } = route.params;
  const { updateUser } = useApp();
  const [code, setCode] = useState('');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const isComplete = code.length === 6;

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const handleContinue = async () => {
    if (!isComplete || submitting) return;
    setSubmitting(true);
    try {
      const result = await api.verifyOtp(phoneNumber, code);
      if (!result.verified) { setError('Could not confirm your number. Please try again.'); return; }
      updateUser({ verified: true });
      const listingId = route.params.listingId;
      if (listingId) {
        navigation.reset({ index: 2, routes: [
          { name: 'MainTabs' }, { name: 'ListingDetail', params: { listingId } },
          { name: 'RequestToBook', params: { listingId } },
        ] });
      } else navigation.navigate('NotificationPermission');
    } catch { setError('Could not confirm your number. Please try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="close" size={22} color={Colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Confirm your number</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>
          Enter the code we&apos;ve sent by SMS to {countryCode} {phoneNumber}:
        </Text>

        <Pressable onPress={() => inputRef.current?.focus()} style={styles.otpBox}>
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={(txt) => setCode(txt.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            style={styles.hiddenInput}
            autoFocus
          />
          <View style={styles.slotsRow}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <Text key={idx} style={styles.slotText}>
                {code[idx] ?? '-'}
              </Text>
            ))}
          </View>
        </Pressable>

        <Text style={styles.hint}>Dev tip: Enter any 6 digits (e.g. 123456)</Text>

        <View style={styles.linksRow}>
          <Text style={styles.bodyText}>Haven&apos;t received an SMS? </Text>
          <Pressable onPress={() => setCode('123456')}>
            <Text style={styles.linkText}>Send again</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => navigation.goBack()}>
          <Text style={[styles.linkText, { marginTop: 14 }]}>Change phone number</Text>
        </Pressable>

        {error ? <Text style={styles.hint}>{error}</Text> : null}
        <PrimaryButton
          label="Continue"
          onPress={handleContinue}
          variant={isComplete && !submitting ? 'brand' : 'disabled'}
          style={{ marginTop: 28 }}
        />
      </View>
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
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    color: Colors.ink,
    marginBottom: 18,
  },
  otpBox: {
    borderWidth: 1.5,
    borderColor: Colors.ink,
    borderRadius: Radii.input,
    height: 54,
    justifyContent: 'center',
    paddingHorizontal: 18,
    maxWidth: 210,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  slotText: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.ink,
    letterSpacing: 1,
  },
  hint: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.muted,
  },
  linksRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bodyText: {
    fontSize: 14,
    color: Colors.ink,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.ink,
    textDecorationLine: 'underline',
  },
});
