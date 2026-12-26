import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ToggleSwitch } from '../../components/ToggleSwitch';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;

export function NotificationPermissionScreen({ navigation, route }: Props) {
  const { updateUser } = useApp();
  const [dealsEnabled, setDealsEnabled] = useState(false);

  const finish = (notificationsEnabled: boolean) => {
    updateUser({ notificationsEnabled, marketingDealsEnabled: dealsEnabled });
    api.updateNotifications(notificationsEnabled, dealsEnabled).catch(() => {});
    const listingId = route.params?.listingId;
    if (listingId) {
      navigation.reset({ index: 2, routes: [
        { name: 'MainTabs' }, { name: 'ListingDetail', params: { listingId } },
        { name: 'RequestToBook', params: { listingId } },
      ] });
    } else navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Ionicons name="notifications-outline" size={44} color={Colors.brandDeep} />

        <Text style={styles.title}>Turn on notifications?</Text>
        <Text style={styles.subtitle}>
          Don&apos;t miss important messages like check-in details and account activity
        </Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            Get travel deals, personalised recommendations, and more
          </Text>
          <ToggleSwitch value={dealsEnabled} onValueChange={setDealsEnabled} showCheck={false} />
        </View>

        <PrimaryButton
          label="Yes, notify me"
          variant="dark"
          onPress={() => finish(true)}
          style={{ marginTop: 32 }}
        />

        <PrimaryButton
          label="Skip"
          variant="outline"
          compact
          onPress={() => finish(false)}
          style={{ marginTop: 14, minWidth: 96 }}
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
  content: {
    paddingHorizontal: 24,
    paddingTop: 54,
  },
  title: {
    marginTop: 22,
    fontSize: 28,
    fontWeight: '700',
    color: Colors.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.ink,
  },
  toggleRow: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  toggleLabel: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.ink,
  },
});
