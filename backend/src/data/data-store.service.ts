import { Injectable } from '@nestjs/common';
import {
  BookingRecord,
  CategoryItem,
  HostProfile,
  Listing,
  MessageThread,
  ReviewItem,
  SearchRegion,
  UserSession,
} from '../common/types';
import {
  PRICE_HISTOGRAM_BUCKETS,
  SEED_BOOKINGS,
  SEED_CATEGORIES,
  SEED_HOSTS,
  SEED_LISTINGS,
  SEED_REGIONS,
  SEED_REVIEWS,
  SEED_THREADS,
  SEED_USER,
} from './data-store.seed';

@Injectable()
export class DataStoreService {
  categories: CategoryItem[] = [...SEED_CATEGORIES];
  regions: SearchRegion[] = [...SEED_REGIONS];
  hosts: HostProfile[] = [...SEED_HOSTS];
  listings: Listing[] = SEED_LISTINGS.map((l) => ({ ...l, isActive: l.isActive ?? true }));
  reviews: ReviewItem[] = [...SEED_REVIEWS];
  bookings: BookingRecord[] = [...SEED_BOOKINGS];
  threads: MessageThread[] = [...SEED_THREADS];
  readonly priceHistogram: number[] = [...PRICE_HISTOGRAM_BUCKETS];
  readonly wishlistIds = new Set<string>(['listing-stege', 'listing-earth-home']);
  user: UserSession = { ...SEED_USER };
  lastOtpCode = '123456';
}
