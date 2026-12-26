import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { Colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_DURATION_MS = 2500;

export function SplashScreen({ navigation }: Props) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: SPLASH_DURATION_MS,
        useNativeDriver: false,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('MainTabs');
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [fadeAnim, slideAnim, progressAnim, navigation]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <Pressable onPress={() => navigation.replace('MainTabs')} style={styles.skipBtn} hitSlop={10}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <Animated.View
        style={[
          styles.centerWrap,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.logoBadge}>
          <Ionicons name="home" size={40} color="#FFFFFF" />
        </View>

        <Text style={styles.namaste}>Namaste 🙏</Text>
        <Text style={styles.welcome}>Welcome to Airbnb</Text>
        <Text style={styles.tagline}>
          Discover heritage stays, villas & unique homes across Jaipur, India and beyond.
        </Text>
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <Text style={styles.timerHint}>Getting things ready…</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 18,
  },
  skipBtn: {
    alignSelf: 'flex-end',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.muted,
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  logoBadge: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: Colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: Colors.brand,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  namaste: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.ink,
    letterSpacing: -0.5,
  },
  welcome: {
    fontSize: 19,
    fontWeight: '600',
    color: Colors.brandDeep,
    marginTop: 6,
  },
  tagline: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 12,
    maxWidth: 280,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 16,
    gap: 10,
  },
  progressTrack: {
    width: 180,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.brand,
  },
  timerHint: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '500',
  },
});
