import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { overlaps } from '../bookings/booking-dates';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';
import { CacheService } from '../../infra/cache.service';
import { HostProfile, Listing } from '../../common/types';
import {
  AdminLoginDto,
  CreateCategoryDto,
  CreateHostDto,
  CreateListingDto,
  UpdateBookingStatusDto,
  UpdateHostDto,
  UpdateListingDto,
} from './admin.dto';
import { AdminGuard, signAdminToken } from './admin.guard';

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
];

@ApiTags('Admin Panel')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  @Post('auth/login')
  login(@Body() dto: AdminLoginDto) {
    const expectedEmail = process.env.ADMIN_EMAIL ?? 'admin@airbnb.local';
    const expectedPass = process.env.ADMIN_PASSWORD ?? 'admin123';
    if (dto.email.trim().toLowerCase() !== expectedEmail.toLowerCase() || dto.password !== expectedPass) {
      throw new UnauthorizedException('Invalid admin email or password');
    }
    return {
      token: signAdminToken(expectedEmail),
      admin: { email: expectedEmail, name: 'Super Admin', role: 'admin' },
    };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('dashboard')
  async dashboard() {
    const cacheStats = await this.cache.stats();

    if (this.prisma.isConnected) {
      const [
        totalListings,
        activeListings,
        bookings,
        totalHosts,
        totalUsers,
        totalReviews,
        categoriesCount,
      ] = await Promise.all([
        this.prisma.listing.count(),
        this.prisma.listing.count({ where: { isActive: true } }),
        this.prisma.booking.findMany({ orderBy: { createdAt: 'desc' } }),
        this.prisma.host.count(),
        this.prisma.user.count(),
        this.prisma.review.count(),
        this.prisma.category.count(),
      ]);

      const pendingBookings = bookings.filter((b) => b.status === 'pending_host_approval').length;
      const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
      const totalRevenue = bookings
        .filter((b) => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.totalUsd, 0);

      return {
        kpis: {
          totalListings,
          activeListings,
          totalBookings: bookings.length,
          pendingBookings,
          confirmedBookings,
          totalRevenue: Number(totalRevenue.toFixed(2)),
          totalHosts,
          totalUsers,
          totalReviews,
          categoriesCount,
        },
        recentBookings: bookings.slice(0, 6),
        infra: {
          database: 'postgresql',
          databaseConnected: true,
          cache: cacheStats,
        },
      };
    }

    const totalListings = this.store.listings.length;
    const activeListings = this.store.listings.filter((l) => l.isActive !== false).length;
    const pendingBookings = this.store.bookings.filter((b) => b.status === 'pending_host_approval').length;
    const confirmedBookings = this.store.bookings.filter((b) => b.status === 'confirmed').length;
    const totalRevenue = this.store.bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.totalUsd, 0);

    return {
      kpis: {
        totalListings,
        activeListings,
        totalBookings: this.store.bookings.length,
        pendingBookings,
        confirmedBookings,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalHosts: this.store.hosts.length,
        totalUsers: 1,
        totalReviews: this.store.reviews.length,
        categoriesCount: this.store.categories.length,
      },
      recentBookings: this.store.bookings.slice(0, 6),
      infra: {
        database: 'memory-fallback',
        databaseConnected: false,
        cache: cacheStats,
      },
    };
  }

  // ---------------- STAYS / LISTINGS ----------------

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('listings')
  async getListings(@Query('q') q?: string, @Query('status') status?: string) {
    if (this.prisma.isConnected) {
      const rows = await this.prisma.listing.findMany({
        include: { host: true },
        orderBy: { createdAt: 'desc' },
      });
      const filtered = rows
        .map((r) => ({ ...r, category: r.categoryId, totalPrice: Math.round(r.pricePerNight * r.nightsDefault + r.cleaningFee + r.serviceFee) }))
        .filter((l) => {
          if (status === 'active' && !l.isActive) return false;
          if (status === 'hidden' && l.isActive) return false;
          if (q && q.trim()) {
            const needle = q.toLowerCase();
            return `${l.title} ${l.location} ${l.country}`.toLowerCase().includes(needle);
          }
          return true;
        });
      return { items: filtered, total: filtered.length };
    }

    const filtered = this.store.listings
      .filter((l) => {
        if (status === 'active' && l.isActive === false) return false;
        if (status === 'hidden' && l.isActive !== false) return false;
        if (q && q.trim()) {
          const needle = q.toLowerCase();
          return `${l.title} ${l.location} ${l.country}`.toLowerCase().includes(needle);
        }
        return true;
      })
      .map((l) => ({
        ...l,
        isActive: l.isActive !== false,
        totalPrice: Math.round(l.pricePerNight * l.nightsDefault + l.cleaningFee + l.serviceFee),
        host: this.store.hosts.find((h) => h.id === l.hostId) ?? null,
      }));
    return { items: filtered, total: filtered.length };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Post('listings')
  async createListing(@Body() dto: CreateListingDto) {
    const id = randomUUID();
    const images = dto.images && dto.images.length > 0 ? dto.images : DEFAULT_IMAGES;
    const baseTemplate = this.store.listings[0];
    const newListing: Listing = {
      id,
      title: dto.title,
      subtitle: dto.subtitle,
      location: dto.location,
      country: dto.country,
      category: dto.category,
      placeType: dto.placeType,
      hostId: dto.hostId,
      hostTypeLabel: 'Superhost',
      isActive: dto.isActive ?? true,
      isGuestFavourite: dto.isGuestFavourite ?? false,
      isRareFind: dto.isRareFind ?? false,
      rating: 5.0,
      reviewCount: 0,
      pricePerNight: dto.pricePerNight,
      cleaningFee: dto.cleaningFee ?? 0,
      serviceFee: dto.serviceFee ?? 0,
      nightsDefault: 5,
      dateRangeLabel: dto.dateRangeLabel ?? '10–15 May',
      maxGuests: dto.maxGuests,
      bedrooms: dto.bedrooms,
      beds: dto.beds,
      bathrooms: dto.bathrooms,
      images,
      latitude: 48.8566,
      longitude: 2.3522,
      mapX: 25 + Math.floor(Math.random() * 50),
      mapY: 20 + Math.floor(Math.random() * 50),
      aboutSpace: dto.aboutSpace ?? 'Curated stay managed via Airbnb Admin Panel.',
      otherThingsToNote: 'Check-in details will be shared prior to arrival.',
      translatedBanner: false,
      highlights: baseTemplate.highlights,
      sleepingArrangements: Array.from({ length: dto.bedrooms }, (_, idx) => ({
        id: `b-${idx + 1}`,
        name: `Bedroom ${idx + 1}`,
        beds: '1 double bed',
        icon: 'bed-outline',
      })),
      amenities: baseTemplate.amenities,
      cancellationPolicy:
        dto.cancellationPolicy ?? 'Free cancellation for 48 hours after booking.',
      houseRules: baseTemplate.houseRules,
      ratingBreakdown: {
        overall: { 5: 100, 4: 0, 3: 0, 2: 0, 1: 0 },
        cleanliness: 5.0,
        accuracy: 5.0,
        checkIn: 5.0,
        communication: 5.0,
        location: 5.0,
        value: 5.0,
      },
    };

    if (this.prisma.isConnected) {
      const { category, ...rest } = newListing;
      const created = await this.prisma.listing.create({
        data: {
          ...rest,
          categoryId: category,
          isActive: newListing.isActive ?? true,
          highlights: newListing.highlights as unknown as object,
          sleepingArrangements: newListing.sleepingArrangements as unknown as object,
          amenities: newListing.amenities as unknown as object,
          houseRules: newListing.houseRules as unknown as object,
          ratingBreakdown: newListing.ratingBreakdown as unknown as object,
        },
      });
      await this.cache.delByPrefix('listings:');
      return { listing: { ...created, category: created.categoryId } };
    }

    this.store.listings.unshift(newListing);
    await this.cache.delByPrefix('listings:');
    return { listing: newListing };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Patch('listings/:id')
  async updateListing(@Param('id') id: string, @Body() dto: UpdateListingDto) {
    if (this.prisma.isConnected) {
      const exists = await this.prisma.listing.findUnique({ where: { id } });
      if (!exists) throw new NotFoundException('Listing not found');
      const { category, ...rest } = dto;
      const updated = await this.prisma.listing.update({
        where: { id },
        data: {
          ...rest,
          ...(category ? { categoryId: category } : {}),
        },
      });
      await this.cache.delByPrefix('listings:');
      return { listing: { ...updated, category: updated.categoryId } };
    }

    const idx = this.store.listings.findIndex((l) => l.id === id);
    if (idx === -1) throw new NotFoundException('Listing not found');
    this.store.listings[idx] = { ...this.store.listings[idx], ...dto };
    await this.cache.delByPrefix('listings:');
    return { listing: this.store.listings[idx] };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Delete('listings/:id')
  async deleteListing(@Param('id') id: string) {
    if (this.prisma.isConnected) {
      await this.prisma.listing.delete({ where: { id } });
      await this.cache.delByPrefix('listings:');
      return { deleted: true, id };
    }

    const idx = this.store.listings.findIndex((l) => l.id === id);
    if (idx === -1) throw new NotFoundException('Listing not found');
    this.store.listings.splice(idx, 1);
    this.store.wishlistIds.delete(id);
    await this.cache.delByPrefix('listings:');
    return { deleted: true, id };
  }

  // ---------------- BOOKINGS ----------------

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('bookings')
  async getBookings(@Query('status') status?: string) {
    if (this.prisma.isConnected) {
      const bookings = await this.prisma.booking.findMany({
        where: status && status !== 'all' ? { status } : undefined,
        orderBy: { createdAt: 'desc' },
      });
      return { bookings };
    }
    const bookings =
      status && status !== 'all'
        ? this.store.bookings.filter((b) => b.status === status)
        : this.store.bookings;
    return { bookings };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Patch('bookings/:id/status')
  async updateBookingStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
  ) {
    if (this.prisma.isConnected) {
      const booking = await this.prisma.$transaction(async tx => {
        const current = await tx.booking.findUnique({ where: { id } });
        if (!current) throw new NotFoundException('Booking not found');
        if (dto.status !== 'cancelled' && /^\d{4}-\d{2}-\d{2}$/.test(current.checkInLabel)) {
          const conflict = await tx.booking.findFirst({ where: {
            id: { not: id }, listingId: current.listingId,
            status: { in: ['confirmed', 'pending_host_approval'] },
            checkInLabel: { lt: current.checkOutLabel, startsWith: '2' },
            checkOutLabel: { gt: current.checkInLabel, startsWith: '2' },
          } });
          if (conflict) throw new ConflictException('These dates overlap another booking');
        }
        return tx.booking.update({ where: { id }, data: { status: dto.status } });
      }, { isolationLevel: 'Serializable' }).catch(error => {
        if (error?.code === 'P2034') throw new ConflictException('Booking changed. Please retry.');
        throw error;
      });
      return { booking };
    }
    const booking = this.store.bookings.find((b) => b.id === id);
    if (!booking) throw new NotFoundException('Booking not found');
    const start = booking.checkInDate ?? booking.checkInLabel;
    const end = booking.checkOutDate ?? booking.checkOutLabel;
    if (dto.status !== 'cancelled' && /^\d{4}-\d{2}-\d{2}$/.test(start) &&
      this.store.bookings.some(b => b.id !== id && b.listingId === booking.listingId &&
        b.status !== 'cancelled' && overlaps(b, start, end))) {
      throw new ConflictException('These dates overlap another booking');
    }
    booking.status = dto.status;
    return { booking };
  }

  // ---------------- USERS & HOSTS ----------------

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('users')
  async getUsers() {
    if (this.prisma.isConnected) {
      const [hosts, guests] = await Promise.all([
        this.prisma.host.findMany({
          include: { _count: { select: { listings: true } } },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } }),
      ]);
      return { hosts, guests };
    }
    const hosts = this.store.hosts.map((h) => ({
      ...h,
      _count: { listings: this.store.listings.filter((l) => l.hostId === h.id).length },
    }));
    return { hosts, guests: [this.store.user] };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Post('hosts')
  async createHost(@Body() dto: CreateHostDto) {
    const year = new Date().getFullYear();
    const host: HostProfile = {
      ...dto, id: randomUUID(), isSuperhost: false, joinedYear: year,
      yearsHosting: 0, reviewCount: 0, rating: 5, confirmedInfo: [],
      responseNote: '',
    };
    if (this.prisma.isConnected) {
      const created = await this.prisma.host.create({ data: host });
      return { host: created };
    }
    this.store.hosts.push(host);
    await this.cache.delByPrefix('listings:');
    return { host };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Patch('hosts/:id')
  async updateHost(@Param('id') id: string, @Body() dto: UpdateHostDto) {
    if (this.prisma.isConnected) {
      const host = await this.prisma.host.update({ where: { id }, data: dto });
      await this.cache.delByPrefix('listings:');
      return { host };
    }
    const host = this.store.hosts.find((h) => h.id === id);
    if (!host) throw new NotFoundException('Host not found');
    Object.assign(host, dto);
    await this.cache.delByPrefix('listings:');
    return { host };
  }

  // ---------------- REVIEWS MODERATION ----------------

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('reviews')
  async getReviews() {
    if (this.prisma.isConnected) {
      const reviews = await this.prisma.review.findMany({
        include: { listing: { select: { title: true, location: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return { reviews };
    }
    const reviews = this.store.reviews.map((r) => {
      const l = this.store.listings.find((item) => item.id === r.listingId);
      return { ...r, listing: { title: l?.title ?? 'Stay', location: l?.location ?? '' } };
    });
    return { reviews };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Delete('reviews/:id')
  async deleteReview(@Param('id') id: string) {
    if (this.prisma.isConnected) {
      await this.prisma.review.delete({ where: { id } });
      await this.cache.delByPrefix('listings:');
      return { deleted: true, id };
    }
    const idx = this.store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) throw new NotFoundException('Review not found');
    this.store.reviews.splice(idx, 1);
    return { deleted: true, id };
  }

  // ---------------- CATEGORIES ----------------

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('categories')
  async getCategories() {
    if (this.prisma.isConnected) {
      return { categories: await this.prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }) };
    }
    return { categories: this.store.categories };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Post('categories')
  async createCategory(@Body() dto: CreateCategoryDto) {
    const id = dto.id.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (this.prisma.isConnected) {
      const category = await this.prisma.category.create({
        data: { id, label: dto.label, icon: dto.icon, sortOrder: 99 },
      });
      await this.cache.delByPrefix('listings:');
      return { category };
    }
    const category = { id, label: dto.label, icon: dto.icon };
    this.store.categories.push(category);
    await this.cache.delByPrefix('listings:');
    return { category };
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: string) {
    if (this.prisma.isConnected) {
      await this.prisma.category.delete({ where: { id } });
      await this.cache.delByPrefix('listings:');
      return { deleted: true, id };
    }
    this.store.categories = this.store.categories.filter((c) => c.id !== id);
    await this.cache.delByPrefix('listings:');
    return { deleted: true, id };
  }

  // ---------------- CACHE CONTROLS ----------------

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Get('cache')
  async getCacheStats() {
    return await this.cache.stats();
  }

  @ApiBearerAuth()
  @UseGuards(AdminGuard)
  @Post('cache/flush')
  async flushCache() {
    await this.cache.flushAll();
    return { flushed: true, stats: await this.cache.stats() };
  }
}
