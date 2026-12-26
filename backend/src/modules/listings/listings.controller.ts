import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';
import { CacheService } from '../../infra/cache.service';
import { Listing } from '../../common/types';
import { ListingsQueryDto } from './listings.dto';

@ApiTags('Listings & Explore')
@Controller('listings')
export class ListingsController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  private async loadActiveListings(): Promise<(Listing & { host?: unknown })[]> {
    if (this.prisma.isConnected) {
      const rows = await this.prisma.listing.findMany({
        where: { isActive: true },
        include: { host: true },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((r) => ({
        ...r,
        category: r.categoryId,
        placeType: r.placeType as 'room' | 'entire_home',
        highlights: r.highlights as unknown as Listing['highlights'],
        sleepingArrangements: r.sleepingArrangements as unknown as Listing['sleepingArrangements'],
        amenities: r.amenities as unknown as Listing['amenities'],
        houseRules: r.houseRules as unknown as Listing['houseRules'],
        ratingBreakdown: r.ratingBreakdown as unknown as Listing['ratingBreakdown'],
      }));
    }

    return this.store.listings
      .filter((l) => l.isActive !== false)
      .map((l) => ({
        ...l,
        host: this.store.hosts.find((h) => h.id === l.hostId) ?? null,
      }));
  }

  private filterListings(items: (Listing & { host?: unknown })[], query: ListingsQueryDto) {
    return items.filter((item) => {
      if (query.category && query.category !== 'all' && query.category !== 'omg') {
        if (item.category !== query.category) return false;
      }
      if (query.where && query.where.trim().length > 0) {
        const needle = query.where.trim().toLowerCase();
        const hay = `${item.title} ${item.location} ${item.country} ${item.subtitle}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (query.guests && item.maxGuests < query.guests) return false;
      if (query.placeType && query.placeType !== 'any' && item.placeType !== query.placeType) {
        return false;
      }
      const total = Math.round(
        item.pricePerNight * item.nightsDefault + item.cleaningFee + item.serviceFee,
      );
      if (query.minTotal !== undefined && total < query.minTotal) return false;
      if (query.maxTotal !== undefined && total > query.maxTotal) return false;
      return true;
    });
  }

  private async loadSavedIds(): Promise<Set<string>> {
    if (this.prisma.isConnected) {
      const rows = await this.prisma.wishlistItem.findMany({
        where: { userId: this.store.user.id },
        select: { listingId: true },
      });
      return new Set(rows.map((r) => r.listingId));
    }
    return this.store.wishlistIds;
  }

  @Get()
  async findAll(@Query() query: ListingsQueryDto) {
    const cacheKey = `listings:feed:${JSON.stringify(query)}`;
    return this.cache.remember(cacheKey, async () => {
      const [all, savedIds] = await Promise.all([
        this.loadActiveListings(),
        this.loadSavedIds(),
      ]);
      const filtered = this.filterListings(all, query).map((item) => ({
        ...item,
        totalPrice: Math.round(
          item.pricePerNight * item.nightsDefault + item.cleaningFee + item.serviceFee,
        ),
        isSaved: savedIds.has(item.id),
      }));
      return {
        items: filtered,
        total: filtered.length,
        summaryLabel: `${filtered.length} ${filtered.length === 1 ? 'home' : 'homes'}`,
      };
    });
  }

  @Get('categories')
  async getCategories() {
    return this.cache.remember('listings:categories', async () => {
      if (this.prisma.isConnected) {
        const categories = await this.prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
        return { categories };
      }
      return { categories: this.store.categories };
    }, 120);
  }

  @Get('regions')
  async getRegions() {
    return this.cache.remember('listings:regions', async () => {
      if (this.prisma.isConnected) {
        const regions = await this.prisma.region.findMany({ orderBy: { sortOrder: 'asc' } });
        return { regions };
      }
      return { regions: this.store.regions };
    }, 120);
  }

  @Get('filters/meta')
  getFiltersMeta() {
    return this.cache.remember('listings:filters:meta', () => ({
      minPrice: 50,
      maxPrice: 2900,
      histogram: this.store.priceHistogram,
      totalMatching: this.store.listings.filter((l) => l.isActive !== false).length,
      nights: 5,
    }), 120);
  }

  @Get('map')
  async getMapMarkers(@Query() query: ListingsQueryDto) {
    const cacheKey = `listings:map:${JSON.stringify(query)}`;
    return this.cache.remember(cacheKey, async () => {
      const all = await this.loadActiveListings();
      const items = this.filterListings(all, query);
      return {
        markers: items.map((item) => ({
          id: item.id,
          label: `₹${Math.round(item.pricePerNight * item.nightsDefault).toLocaleString('en-IN')}`,
          totalPrice: Math.round(item.pricePerNight * item.nightsDefault),
          mapX: item.mapX,
          mapY: item.mapY,
          latitude: item.latitude,
          longitude: item.longitude,
          title: item.title,
          location: item.location,
          rating: item.rating,
          image: item.images[0],
          dateRangeLabel: item.dateRangeLabel,
          nightsDefault: item.nightsDefault,
          isGuestFavourite: item.isGuestFavourite,
        })),
        summaryLabel: `${items.length} homes`,
      };
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.cache.remember(`listings:detail:${id}`, async () => {
      const [all, savedIds] = await Promise.all([
        this.loadActiveListings(),
        this.loadSavedIds(),
      ]);
      const item = all.find((l) => l.id === id);
      if (!item) {
        throw new NotFoundException(`Listing ${id} not found`);
      }
      const reviews = this.prisma.isConnected
        ? await this.prisma.review.findMany({
            where: { listingId: id },
            orderBy: { createdAt: 'desc' },
            take: 3,
          })
        : this.store.reviews.filter((r) => r.listingId === id).slice(0, 3);
      return {
        ...item,
        totalPrice: Math.round(
          item.pricePerNight * item.nightsDefault + item.cleaningFee + item.serviceFee,
        ),
        isSaved: savedIds.has(item.id),
        previewReviews: reviews,
      };
    });
  }
}
