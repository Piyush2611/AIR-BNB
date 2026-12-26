import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';
import { BookingRecord } from '../../common/types';
import { CreateBookingDto, QuoteBookingDto } from './bookings.dto';

@ApiTags('Bookings & Trips')
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
  ) {}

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
      currency: 'INR',
    };
  }

  @Post()
  async create(@Body() dto: CreateBookingDto) {
    const code = `HM${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

    if (this.prisma.isConnected) {
      const listing = await this.prisma.listing.findUnique({
        where: { id: dto.listingId },
        include: { host: true },
      });
      if (!listing) throw new NotFoundException('Listing not found');
      const subtotal = Number((listing.pricePerNight * dto.nights).toFixed(2));
      const totalUsd = Number((subtotal + listing.cleaningFee + listing.serviceFee).toFixed(2));

      const booking = await this.prisma.booking.create({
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
          checkInLabel: dto.checkInLabel,
          checkInTime: '16:00',
          checkOutLabel: dto.checkOutLabel,
          checkOutTime: '11:00',
          dateRangeLabel: dto.dateRangeLabel,
          nights: dto.nights,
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
      return { booking };
    }

    const listing = this.store.listings.find((l) => l.id === dto.listingId);
    if (!listing) throw new NotFoundException('Listing not found');
    const host = this.store.hosts.find((h) => h.id === listing.hostId);
    const subtotal = Number((listing.pricePerNight * dto.nights).toFixed(2));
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
      checkInLabel: dto.checkInLabel,
      checkInTime: '16:00',
      checkOutLabel: dto.checkOutLabel,
      checkOutTime: '11:00',
      dateRangeLabel: dto.dateRangeLabel,
      nights: dto.nights,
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
