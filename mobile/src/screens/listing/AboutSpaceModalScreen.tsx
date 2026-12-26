import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'AboutSpaceModal'>;

export function AboutSpaceModalScreen({ navigation, route }: Props) {
  const { listings } = useApp();
  const listing = listings.find((l) => l.id === route.params.listingId) ?? listings[0];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>About this space</Text>
        <Text style={styles.body}>{listing.aboutSpace}</Text>

        <Text style={[styles.subTitle, { marginTop: 28 }]}>Other things to note</Text>
        <Text style={styles.body}>{listing.otherThingsToNote}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingVertical: 14 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '700', color: Colors.ink, marginBottom: 14 },
  subTitle: { fontSize: 17, fontWeight: '700', color: Colors.ink, marginBottom: 8 },
  body: { fontSize: 15, lineHeight: 23, color: Colors.ink },
});
