import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addDays, isoDay, dateLabel } from '../utils/tripDates';
import { currencyForCountry, formatLocalPrice } from '../utils/localCurrency';
import { AppState } from 'react-native';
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

const initialCheckIn = addDays(isoDay(new Date()), 1);
const initialCheckOut = addDays(initialCheckIn, 5);
const DEFAULT_FILTERS: SearchFilters = {
  checkInDate: initialCheckIn,
  checkOutDate: initialCheckOut,
  where: '',
  category: 'omg',
  checkInDay: 6,
  checkOutDay: 11,
  dateLabel: dateLabel(initialCheckIn) + ' – ' + dateLabel(initialCheckOut),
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
  currencyCode: (country: string) => string;
  toUsd: (amount: number, country: string) => number | null;
  availabilityError: boolean;
  formatPrice: (usd: number, country: string, decimals?: boolean) => string;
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
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1 });
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      let delay = 60 * 1000;
      try {
        const result = await api.getRates();
        if (!active) return;
        setRates(result.rates);
        if (result.updatedAt) delay = 60 * 60 * 1000;
      } catch { /* retry when the rate service is available */ }
      if (active) timer = setTimeout(() => { void load(); }, delay);
    };
    void load();
    return () => { active = false; clearTimeout(timer); };
  }, []);
  const formatPrice = useCallback((usd: number, country: string, decimals = false) =>
    formatLocalPrice(usd, country, rates, decimals), [rates]);
  const currencyCode = useCallback((country: string) => currencyForCountry(country), []);
  const toUsd = useCallback((amount: number, country: string) => {
    const rate = rates[currencyForCountry(country)];
    return rate ? amount / rate : null;
  }, [rates]);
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
        setUser(previous => ({ ...meRes.user, verified: previous.verified }));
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

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshAll();
    });
    return () => subscription.remove();
  }, [refreshAll]);

  const listingSyncInFlight = useRef(false);
  const lastFeed = useRef('');
  useEffect(() => {
    const syncListings = async () => {
      if (AppState.currentState !== 'active' || listingSyncInFlight.current) return;
      listingSyncInFlight.current = true;
      try {
        const result = await api.getListings();
        const items = result.items ?? [];
        const fingerprint = JSON.stringify(items);
        if (lastFeed.current !== fingerprint) {
          lastFeed.current = fingerprint;
          setListings(items);
        }
        setIsApiOnline(true);
        setApiError(null);
      } catch {
        // Keep the last successful feed while the connection recovers.
      } finally {
        listingSyncInFlight.current = false;
      }
    };
    const timer = setInterval(() => { void syncListings(); }, 15000);
    return () => clearInterval(timer);
  }, []);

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
      const checkInLabel = dateLabel(filters.checkInDate);
      const checkOutLabel = dateLabel(filters.checkOutDate);
      const res = await api.createBooking({
        listingId: listing.id,
        checkInDate: filters.checkInDate,
        checkOutDate: filters.checkOutDate,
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

  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [availabilityError, setAvailabilityError] = useState(false);
  useEffect(() => {
    let active = true;
    const load = () => { void api.getAvailability(filters.checkInDate, filters.checkOutDate)
      .then(result => { if (active) { setUnavailable(result.unavailableListingIds); setAvailabilityError(false); } })
      .catch(() => { if (active) setAvailabilityError(true); }); };
    load();
    const timer = setInterval(load, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [filters.checkInDate, filters.checkOutDate]);

  const filteredListings = useMemo(() => {
    const guests = Math.max(1, filters.adults + filters.children);
    const preferred = new Set(listings.filter(l => wishlistIds.includes(l.id)).map(l => l.category));
    return listings.filter((item) => {
      if (unavailable.includes(item.id)) return false;
      if (filters.amenities?.some(term => !item.amenities.some(a => a.available && a.label.toLowerCase().includes(term)))) return false;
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
    }).sort((a, b) => {
      const score = (l: Listing) => (l.rating * l.reviewCount + 4.5 * 10) / (l.reviewCount + 10);
      return (score(b) + (preferred.has(b.category) ? .1 : 0)) -
        (score(a) + (preferred.has(a.category) ? .1 : 0));
    });
  }, [listings, filters, unavailable, wishlistIds]);

  const value = useMemo<AppContextValue>(
    () => ({
      currencyCode,
      toUsd,
      availabilityError,
      formatPrice,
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
      currencyCode,
      toUsd,
      availabilityError,
      formatPrice,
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
