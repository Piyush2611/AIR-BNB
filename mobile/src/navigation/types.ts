export type MainTabParamList = {
  ExploreTab: undefined;
  WishlistsTab: undefined;
  TripsTab: undefined;
  InboxTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: { listingId?: string } | undefined;
  OtpVerification: { countryCode: string; phoneNumber: string; listingId?: string };
  NotificationPermission: { listingId?: string } | undefined;
  MainTabs: undefined;
  ExploreMap: undefined;
  SearchModal: { initialStep?: 'where' | 'when' | 'who' } | undefined;
  FiltersModal: undefined;
  ListingDetail: { listingId: string };
  AboutSpaceModal: { listingId: string };
  Amenities: { listingId: string };
  Reviews: { listingId: string };
  RequestToBook: { listingId: string };
  BookingCalendarModal: { listingId: string };
  ReservationDetails: { bookingId: string };
  HouseRulesModal: { bookingId?: string; listingId?: string };
  HostProfile: { hostId: string };
};
