import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { BookingRecord, HostProfile, Listing, MessageThread, ReviewItem } from '../types/models';

function resolveDefaultBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:3000/api';
  }
  // Auto-detect PC LAN IP from Expo Go Metro hostUri (e.g. "192.168.1.46:8081")
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      return `http://${host}:3000/api`;
    }
  }
  return Platform.OS === 'android'
    ? 'http://10.0.2.2:3000/api'
    : 'http://localhost:3000/api';
}

export const API_BASE_URL = resolveDefaultBaseUrl();

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), path === '/currency' ? 10000 : 5000);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  getAvailability: (start: string, end: string) => requestJson<{ unavailableListingIds: string[] }>(
    `/bookings/availability?checkInDate=${start}&checkOutDate=${end}`),
  getRates: () => requestJson<{ rates: Record<string, number>; updatedAt: string | null }>('/currency'),
  getCategories: () =>
    requestJson<{ categories: { id: string; label: string; icon: string }[] }>('/listings/categories'),

  getRegions: () =>
    requestJson<{ regions: { id: string; label: string; query: string; subtitle: string; imageUrl: string }[] }>('/listings/regions'),

  getFiltersMeta: () =>
    requestJson<{ minPrice: number; maxPrice: number; histogram: number[]; totalMatching: number; nights: number }>('/listings/filters/meta'),

  getMe: () =>
    requestJson<{ user: { id: string; name: string; countryCode: string; phoneNumber: string; email: string; avatar: string; notificationsEnabled: boolean; marketingDealsEnabled: boolean; verified: boolean; unreadNotifications: number } }>('/auth/me'),

  getListings: (params?: {
    category?: string;
    where?: string;
    guests?: number;
    placeType?: string;
    minTotal?: number;
    maxTotal?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.where) qs.set('where', params.where);
    if (params?.guests) qs.set('guests', String(params.guests));
    if (params?.placeType) qs.set('placeType', params.placeType);
    if (params?.minTotal !== undefined) qs.set('minTotal', String(params.minTotal));
    if (params?.maxTotal !== undefined) qs.set('maxTotal', String(params.maxTotal));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return requestJson<{ items: Listing[]; total: number; summaryLabel: string }>(
      `/listings${suffix}`,
    );
  },

  getListingReviews: (listingId: string, sort: 'recent' | 'highest' | 'lowest', q?: string) => {
    const qs = new URLSearchParams({ sort });
    if (q) qs.set('q', q);
    return requestJson<{
      reviews: ReviewItem[];
      rating: number;
      reviewCount: number;
      breakdown: Listing['ratingBreakdown'];
    }>(`/listings/${listingId}/reviews?${qs.toString()}`);
  },

  getHostProfile: (hostId: string) =>
    requestJson<{ host: HostProfile; reviews: ReviewItem[]; listings: Listing[] }>(
      `/profiles/hosts/${hostId}`,
    ),

  toggleWishlist: (listingId: string) =>
    requestJson<{ listingId: string; isSaved: boolean }>(`/wishlists/${listingId}/toggle`, {
      method: 'POST',
    }),

  getBookings: () => requestJson<{ bookings: BookingRecord[] }>('/bookings'),

  createBooking: (payload: {
    listingId: string;
    checkInDate: string;
    checkOutDate: string;
    checkInLabel: string;
    checkOutLabel: string;
    dateRangeLabel: string;
    nights: number;
    guests: number;
    messageToHost?: string;
  }) =>
    requestJson<{ booking: BookingRecord }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMessages: () => requestJson<{ threads: MessageThread[] }>('/messages'),

  sendMessage: (threadId: string, text: string) =>
    requestJson<{ thread: MessageThread }>('/messages', {
      method: 'POST',
      body: JSON.stringify({ threadId, text }),
    }),

  requestOtp: (countryCode: string, phoneNumber: string) =>
    requestJson<{ sent: boolean; devCode: string }>('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ countryCode, phoneNumber }),
    }),

  verifyOtp: (phoneNumber: string, code: string) =>
    requestJson<{ verified: boolean }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, code }),
    }),

  updateNotifications: (notificationsEnabled: boolean, marketingDealsEnabled: boolean) =>
    requestJson('/auth/notifications', {
      method: 'PATCH',
      body: JSON.stringify({ notificationsEnabled, marketingDealsEnabled }),
    }),
};
