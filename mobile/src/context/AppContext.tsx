import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, API_BASE_URL } from '../services/api';
import {
  BookingRecord,
  CategoryItem,
  HostProfile,
  Listing,
  MessageThread,
  ReviewItem,
  SearchFilters,
  SearchRegion,
  UserSession,
} from '../types/models';

const DEFAULT_FILTERS: SearchFilters = {
  where: '',
  category: 'omg',
  checkInDay: 6,
  checkOutDay: 11,
  dateLabel: '6–11 Apr',
  nights: 5,
  adults: 1,
  children: 0,
  infants: 0,
  pets: 0,
  placeType: 'any',
  minTotal: 0,
  maxTotal: 50000,
  displayTotalPrice: true,
};

const EMPTY_USER: UserSession = {
  id: '',
  name: 'Guest',
  countryCode: '+91',
  phoneNumber: '',
  email: '',
  avatar: '',
  notificationsEnabled: false,
  marketingDealsEnabled: false,
  verified: false,
  unreadNotifications: 0,
};

interface AppContextValue {
  user: UserSession;
  categories: CategoryItem[];
  regions: SearchRegion[];
  histogram: number[];
  listings: Listing[];
  filteredListings: Listing[];
  wishlistIds: string[];
  bookings: BookingRecord[];
  threads: MessageThread[];
  reviews: ReviewItem[];
  hosts: HostProfile[];
  filters: SearchFilters;
  isApiOnline: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  apiError: string | null;
  refreshAll: () => Promise<void>;
  setFilters: (patch: Partial<SearchFilters>) => void;
  resetFilters: () => void;
  toggleWishlist: (listingId: string) => void;
  updateUser: (patch: Partial<UserSession>) => void;
  createBooking: (payload: {
    listing: Listing;
    messageToHost: string;
  }) => Promise<BookingRecord>;
  sendMessage: (threadId: string, text: string) => Promise<void>;
  getHostById: (hostId: string) => HostProfile | null;
  loadListingReviews: (listingId: string, sort?: 'recent' | 'highest' | 'lowest', q?: string) => Promise<ReviewItem[]>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession>(EMPTY_USER);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [regions, setRegions] = useState<SearchRegion[]>([]);
  const [histogram, setHistogram] = useState<number[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [filters, setFiltersState] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [isApiOnline, setIsApiOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [categoriesRes, regionsRes, metaRes, listingsRes, bookingsRes, threadsRes, meRes] =
        await Promise.all([
          api.getCategories(),
          api.getRegions(),
          api.getFiltersMeta(),
          api.getListings(),
          api.getBookings(),
          api.getMessages(),
          api.getMe().catch(() => null),
        ]);

      setCategories(categoriesRes.categories ?? []);
      setRegions(regionsRes.regions ?? []);
      setHistogram(metaRes.histogram ?? []);
      setListings(listingsRes.items ?? []);
      setBookings(bookingsRes.bookings ?? []);
      setThreads(threadsRes.threads ?? []);
      setWishlistIds((listingsRes.items ?? []).filter((item) => item.isSaved).map((item) => item.id));
      if (meRes?.user) {
        setUser(meRes.user);
      }
      setIsApiOnline(true);
      setApiError(null);
    } catch {
      setIsApiOnline(false);
      setApiError(`Cannot connect to server (${API_BASE_URL}). Please ensure backend is running.`);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const hosts = useMemo<HostProfile[]>(() => {
    const map = new Map<string, HostProfile>();
    for (const l of listings) {
      if (l.host && !map.has(l.host.id)) {
        map.set(l.host.id, l.host);
      }
    }
    return Array.from(map.values());
  }, [listings]);

  const setFilters = useCallback((patch: Partial<SearchFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  const toggleWishlist = useCallback(async (listingId: string) => {
    const res = await api.toggleWishlist(listingId);
    setWishlistIds((prev) =>
      res.isSaved
        ? prev.includes(listingId) ? prev : [...prev, listingId]
        : prev.filter((id) => id !== listingId),
    );
  }, []);

  const updateUser = useCallback((patch: Partial<UserSession>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const getHostById = useCallback(
    (hostId: string) => hosts.find((h) => h.id === hostId) ?? null,
    [hosts],
  );

  const loadListingReviews = useCallback(
    async (listingId: string, sort: 'recent' | 'highest' | 'lowest' = 'recent', q?: string) => {
      const res = await api.getListingReviews(listingId, sort, q);
      setReviews(res.reviews ?? []);
      return res.reviews ?? [];
    },
    [],
  );

  const createBooking = useCallback(
    async ({ listing, messageToHost }: { listing: Listing; messageToHost: string }) => {
      const guests = Math.max(1, filters.adults + filters.children);
      const checkInLabel = `Sat, ${filters.checkInDay} Apr`;
      const checkOutLabel = `Thu, ${filters.checkOutDay} Apr`;
      const res = await api.createBooking({
        listingId: listing.id,
        checkInLabel,
        checkOutLabel,
        dateRangeLabel: filters.dateLabel,
        nights: filters.nights,
        guests,
        messageToHost,
      });
      setBookings((prev) => [res.booking, ...prev]);
      return res.booking;
    },
    [filters],
  );

  const sendMessage = useCallback(async (threadId: string, text: string) => {
    const res = await api.sendMessage(threadId, text);
    setThreads((prev) => prev.map((t) => (t.id === threadId ? res.thread : t)));
  }, []);

  const filteredListings = useMemo(() => {
    const guests = Math.max(1, filters.adults + filters.children);
    return listings.filter((item) => {
      if (filters.category && filters.category !== 'omg' && item.category !== filters.category) {
        return false;
      }
      if (filters.where.trim().length > 0) {
        const needle = filters.where.trim().toLowerCase();
        const hay = `${item.title} ${item.location} ${item.country}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (item.maxGuests < guests) return false;
      if (filters.placeType !== 'any' && item.placeType !== filters.placeType) return false;
      const total = item.totalPrice ?? Math.round(item.pricePerNight * item.nightsDefault);
      if (total < filters.minTotal || total > filters.maxTotal) return false;
      return true;
    });
  }, [listings, filters]);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      categories,
      regions,
      histogram,
      listings,
      filteredListings,
      wishlistIds,
      bookings,
      threads,
      reviews,
      hosts,
      filters,
      isApiOnline,
      isLoading,
      isRefreshing,
      apiError,
      refreshAll,
      setFilters,
      resetFilters,
      toggleWishlist,
      updateUser,
      createBooking,
      sendMessage,
      getHostById,
      loadListingReviews,
    }),
    [
      user,
      categories,
      regions,
      histogram,
      listings,
      filteredListings,
      wishlistIds,
      bookings,
      threads,
      reviews,
      hosts,
      filters,
      isApiOnline,
      isLoading,
      isRefreshing,
      apiError,
      refreshAll,
      setFilters,
      resetFilters,
      toggleWishlist,
      updateUser,
      createBooking,
      sendMessage,
      getHostById,
      loadListingReviews,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
