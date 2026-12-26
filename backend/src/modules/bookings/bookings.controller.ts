import { Body, ConflictException, Controller, Get, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';
import { BookingRecord } from '../../common/types';
import { bookingNights, overlaps } from './booking-dates';
import { CreateBookingDto, QuoteBookingDto } from './bookings.dto';

@ApiTags('Bookings & Trips')
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('availability')
  async availability(@Query('checkInDate') start: string, @Query('checkOutDate') end: string) {
    bookingNights(start, end);
    const rows = this.prisma.isConnected
      ? await this.prisma.booking.findMany({ where: {
          status: { in: ['confirmed', 'pending_host_approval'] },
          checkInLabel: { lt: end, startsWith: '2' }, checkOutLabel: { gt: start, startsWith: '2' },
        }, select: { listingId: true } })
      : this.store.bookings.filter(b => b.status !== 'cancelled' && overlaps(b, start, end));
    return { unavailableListingIds: [...new Set(rows.map(b => b.listingId))] };
  }

  @Post('quote')
  async quote(@Body() dto: QuoteBookingDto) {
    const listing = this.prisma.isConnected
      ? await this.prisma.listing.findUnique({ where: { id: dto.listingId } })
      : this.store.listings.find((l) => l.id === dto.listingId);
    if (!listing) throw new NotFoundException('Listing not found');

    const subtotal = Number((listing.pricePerNight * dto.nights).toFixed(2));
    const totalUsd = Number(
      (subtotal + listing.cleaningFee + listing.serviceFee).toFixed(2),
    );
    return {
      listingId: listing.id,
      nights: dto.nights,
      guests: dto.guests,
      pricePerNight: listing.pricePerNight,
      subtotal,
      cleaningFee: listing.cleaningFee,
      serviceFee: listing.serviceFee,
      totalUsd,
      currency: 'USD',
    };
  }

  @Post()
  async create(@Body() dto: CreateBookingDto) {
    const nights = bookingNights(dto.checkInDate, dto.checkOutDate);
    const code = `HM${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

    if (this.prisma.isConnected) {
      const listing = await this.prisma.listing.findUnique({
        where: { id: dto.listingId },
        include: { host: true },
      });
      if (!listing || !listing.isActive) throw new NotFoundException('Listing not found');
      if (dto.guests > listing.maxGuests) throw new ConflictException('Guest capacity exceeded');
      const subtotal = Number((listing.pricePerNight * nights).toFixed(2));
      const totalUsd = Number((subtotal + listing.cleaningFee + listing.serviceFee).toFixed(2));

      const booking = await this.prisma.$transaction(async tx => {
        const existing = await tx.booking.findFirst({ where: {
          listingId: listing.id, status: { in: ['confirmed', 'pending_host_approval'] },
          checkInLabel: { lt: dto.checkOutDate, startsWith: '2' }, checkOutLabel: { gt: dto.checkInDate, startsWith: '2' },
        } });
        if (existing) throw new ConflictException('These dates are no longer available');
        return tx.booking.create({
        data: {
          id: randomUUID(),
          confirmationCode: code,
          listingId: listing.id,
          listingTitle: listing.title,
          listingSubtitle: `Your stay at ${listing.host.name}'s place`,
          listingImage: listing.images[0] ?? '',
          hostId: listing.hostId,
          hostName: listing.host.name,
          hostAvatar: listing.host.avatar,
          hostBio: listing.host.bio,
          checkInLabel: dto.checkInDate,
          checkInTime: '16:00',
          checkOutLabel: dto.checkOutDate,
          checkOutTime: '11:00',
          dateRangeLabel: dto.dateRangeLabel,
          nights: nights,
          guests: dto.guests,
          pricePerNight: listing.pricePerNight,
          subtotal,
          cleaningFee: listing.cleaningFee,
          serviceFee: listing.serviceFee,
          totalUsd,
          paymentMethodLabel: '•••• 8941',
          status: 'pending_host_approval',
          cancellationPolicy: listing.cancellationPolicy,
          messageToHost: dto.messageToHost,
          houseRules: listing.houseRules as unknown as object,
          guestAvatars: [this.store.user.avatar],
        },
        });
      }, { isolationLevel: 'Serializable' }).catch(error => {
        if (error?.code === 'P2034') throw new ConflictException('Availability changed. Please try again.');
        throw error;
      });
      return { booking };
    }

    const listing = this.store.listings.find((l) => l.id === dto.listingId);
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.isActive === false) throw new NotFoundException('Listing not found');
    if (dto.guests > listing.maxGuests) throw new ConflictException('Guest capacity exceeded');
    if (this.store.bookings.some(b => b.listingId === listing.id && b.status !== 'cancelled' &&
        overlaps(b, dto.checkInDate, dto.checkOutDate))) throw new ConflictException('These dates are no longer available');
    const host = this.store.hosts.find((h) => h.id === listing.hostId);
    const subtotal = Number((listing.pricePerNight * nights).toFixed(2));
    const totalUsd = Number(
      (subtotal + listing.cleaningFee + listing.serviceFee).toFixed(2),
    );

    const record: BookingRecord = {
      id: randomUUID(),
      confirmationCode: code,
      listingId: listing.id,
      listingTitle: listing.title,
      listingSubtitle: `Your stay at ${host?.name ?? 'Host'}'s place`,
      listingImage: listing.images[0],
      hostId: listing.hostId,
      hostName: host?.name ?? 'Host',
      hostAvatar: host?.avatar ?? '',
      hostBio: host?.bio ?? '',
      checkInDate: dto.checkInDate,
      checkOutDate: dto.checkOutDate,
      checkInLabel: dto.checkInDate,
      checkInTime: '16:00',
      checkOutLabel: dto.checkOutDate,
      checkOutTime: '11:00',
      dateRangeLabel: dto.dateRangeLabel,
      nights: nights,
      guests: dto.guests,
      pricePerNight: listing.pricePerNight,
      subtotal,
      cleaningFee: listing.cleaningFee,
      serviceFee: listing.serviceFee,
      totalUsd,
      paymentMethodLabel: '•••• 8941',
      status: 'pending_host_approval',
      cancellationPolicy: listing.cancellationPolicy,
      messageToHost: dto.messageToHost,
      houseRules: listing.houseRules,
      guestAvatars: [this.store.user.avatar],
      createdAt: new Date().toISOString(),
    };

    this.store.bookings.unshift(record);
    return { booking: record };
  }

  @Get()
  async findAll() {
    if (this.prisma.isConnected) {
      const bookings = await this.prisma.booking.findMany({ orderBy: { createdAt: 'desc' } });
      return { bookings };
    }
    return { bookings: this.store.bookings };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    if (this.prisma.isConnected) {
      const booking = await this.prisma.booking.findUnique({ where: { id } });
      if (!booking) throw new NotFoundException('Booking not found');
      return { booking };
    }
    const booking = this.store.bookings.find((b) => b.id === id);
    if (!booking) throw new NotFoundException('Booking not found');
    return { booking };
  }
}
