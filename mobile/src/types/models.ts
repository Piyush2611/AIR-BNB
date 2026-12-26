export type PlaceType = 'any' | 'room' | 'entire_home';

export interface CategoryItem {
  id: string;
  label: string;
  icon: string;
}

export interface SearchRegion {
  id: string;
  label: string;
  query: string;
  subtitle: string;
  imageUrl: string;
}

export interface HostHighlight {
  icon: string;
  title: string;
  description: string;
}

export interface BedroomItem {
  id: string;
  name: string;
  beds: string;
  icon: string;
}

export interface AmenityItem {
  id: string;
  label: string;
  icon: string;
  category: string;
  available: boolean;
}

export interface ReviewItem {
  id: string;
  listingId: string;
  hostId: string;
  reviewerName: string;
  reviewerLocation: string;
  reviewerAvatar: string;
  rating: number;
  dateLabel: string;
  createdAt: string;
  stayType: string;
  comment: string;
  translatedFrom?: string;
}

export interface HostProfile {
  id: string;
  name: string;
  fullName: string;
  avatar: string;
  isSuperhost: boolean;
  joinedYear: number;
  yearsHosting: number;
  reviewCount: number;
  rating: number;
  livesIn: string;
  bio: string;
  confirmedInfo: string[];
  responseNote: string;
}

export interface HouseRule {
  icon: string;
  label: string;
  group: 'checkin' | 'during';
  crossedOut?: boolean;
}

export interface Listing {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  country: string;
  category: string;
  placeType: Exclude<PlaceType, 'any'>;
  hostId: string;
  hostTypeLabel: string;
  isGuestFavourite: boolean;
  isRareFind: boolean;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  cleaningFee: number;
  serviceFee: number;
  nightsDefault: number;
  dateRangeLabel: string;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  images: string[];
  latitude: number;
  longitude: number;
  mapX: number;
  mapY: number;
  totalPrice?: number;
  isSaved?: boolean;
  host?: HostProfile | null;
  aboutSpace: string;
  otherThingsToNote: string;
  translatedBanner: boolean;
  highlights: HostHighlight[];
  sleepingArrangements: BedroomItem[];
  amenities: AmenityItem[];
  cancellationPolicy: string;
  houseRules: HouseRule[];
  ratingBreakdown: {
    overall: Record<1 | 2 | 3 | 4 | 5, number>;
    cleanliness: number;
    accuracy: number;
    checkIn: number;
    communication: number;
    location: number;
    value: number;
  };
  previewReviews?: ReviewItem[];
}

export interface BookingRecord {
  id: string;
  confirmationCode: string;
  listingId: string;
  listingTitle: string;
  listingSubtitle: string;
  listingImage: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  hostBio: string;
  checkInDate?: string;
  checkOutDate?: string;
  checkInLabel: string;
  checkInTime: string;
  checkOutLabel: string;
  checkOutTime: string;
  dateRangeLabel: string;
  nights: number;
  guests: number;
  pricePerNight: number;
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  totalUsd: number;
  paymentMethodLabel: string;
  status: 'confirmed' | 'pending_host_approval' | 'cancelled';
  cancellationPolicy: string;
  messageToHost?: string;
  houseRules: HouseRule[];
  guestAvatars: string[];
  createdAt: string;
}

export interface MessageThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  hostName: string;
  hostAvatar: string;
  statusLabel: string;
  dateRangeLabel: string;
  unread: boolean;
  messages: {
    id: string;
    sender: 'host' | 'guest';
    text: string;
    timestamp: string;
  }[];
}

export interface SearchFilters {
  where: string;
  category: string;
  checkInDate: string;
  checkOutDate: string;
  checkInDay: number;
  checkOutDay: number;
  dateLabel: string;
  nights: number;
  adults: number;
  children: number;
  infants: number;
  pets: number;
  placeType: PlaceType;
  minTotal: number;
  maxTotal: number;
  displayTotalPrice: boolean;
  amenities?: string[];
}

export interface UserSession {
  id: string;
  name: string;
  countryCode: string;
  phoneNumber: string;
  email: string;
  avatar: string;
  notificationsEnabled: boolean;
  marketingDealsEnabled: boolean;
  verified: boolean;
  unreadNotifications: number;
}
