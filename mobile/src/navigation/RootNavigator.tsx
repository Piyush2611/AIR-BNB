import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList } from './types';
import { Colors } from '../theme/tokens';
import { useApp } from '../context/AppContext';

import { SplashScreen } from '../screens/onboarding/SplashScreen';
import { LoginScreen } from '../screens/onboarding/LoginScreen';
import { OtpVerificationScreen } from '../screens/onboarding/OtpVerificationScreen';
import { NotificationPermissionScreen } from '../screens/onboarding/NotificationPermissionScreen';

import { ExploreScreen } from '../screens/explore/ExploreScreen';
import { ExploreMapScreen } from '../screens/explore/ExploreMapScreen';
import { SearchModalScreen } from '../screens/explore/SearchModalScreen';
import { FiltersModalScreen } from '../screens/explore/FiltersModalScreen';

import { ListingDetailScreen } from '../screens/listing/ListingDetailScreen';
import { AboutSpaceModalScreen } from '../screens/listing/AboutSpaceModalScreen';
import { AmenitiesScreen } from '../screens/listing/AmenitiesScreen';

import { ReviewsScreen } from '../screens/reviews/ReviewsScreen';

import { RequestToBookScreen } from '../screens/booking/RequestToBookScreen';
import { BookingCalendarModalScreen } from '../screens/booking/BookingCalendarModalScreen';

import { ReservationDetailsScreen } from '../screens/trips/ReservationDetailsScreen';
import { HouseRulesModalScreen } from '../screens/trips/HouseRulesModalScreen';

import { HostProfileScreen } from '../screens/profile/HostProfileScreen';

import { WishlistsScreen } from '../screens/tabs/WishlistsScreen';
import { TripsScreen } from '../screens/tabs/TripsScreen';
import { InboxScreen } from '../screens/tabs/InboxScreen';
import { ProfileScreen } from '../screens/tabs/ProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { user } = useApp();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.brand,
        tabBarInactiveTintColor: Colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: Colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'search';
          if (route.name === 'ExploreTab') iconName = 'search';
          else if (route.name === 'WishlistsTab') iconName = focused ? 'heart' : 'heart-outline';
          else if (route.name === 'TripsTab') iconName = focused ? 'compass' : 'compass-outline';
          else if (route.name === 'InboxTab') iconName = focused ? 'chatbubble' : 'chatbubble-outline';
          else if (route.name === 'ProfileTab') iconName = focused ? 'person-circle' : 'person-circle-outline';

          return (
            <View>
              <Ionicons name={iconName} size={size - 1} color={color} />
              {route.name === 'ProfileTab' && user.unreadNotifications > 0 ? (
                <View style={styles.dot} />
              ) : null}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="ExploreTab" component={ExploreScreen} options={{ title: 'Explore' }} />
      <Tab.Screen name="WishlistsTab" component={WishlistsScreen} options={{ title: 'Wishlists' }} />
      <Tab.Screen name="TripsTab" component={TripsScreen} options={{ title: 'Trips' }} />
      <Tab.Screen name="InboxTab" component={InboxScreen} options={{ title: 'Inbox' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} />
        <Stack.Screen name="NotificationPermission" component={NotificationPermissionScreen} />

        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="ExploreMap" component={ExploreMapScreen} />
        <Stack.Screen name="SearchModal" component={SearchModalScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="FiltersModal" component={FiltersModalScreen} options={{ presentation: 'modal' }} />

        <Stack.Screen name="ListingDetail" component={ListingDetailScreen} />
        <Stack.Screen name="AboutSpaceModal" component={AboutSpaceModalScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Amenities" component={AmenitiesScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />

        <Stack.Screen name="RequestToBook" component={RequestToBookScreen} />
        <Stack.Screen
          name="BookingCalendarModal"
          component={BookingCalendarModalScreen}
          options={{ presentation: 'modal' }}
        />

        <Stack.Screen name="ReservationDetails" component={ReservationDetailsScreen} />
        <Stack.Screen
          name="HouseRulesModal"
          component={HouseRulesModalScreen}
          options={{ presentation: 'modal' }}
        />

        <Stack.Screen name="HostProfile" component={HostProfileScreen} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: -1,
    right: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.brandDeep,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
});
