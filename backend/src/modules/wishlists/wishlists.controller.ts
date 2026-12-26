import { Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';
import { CacheService } from '../../infra/cache.service';

@ApiTags('Wishlists')
@Controller('wishlists')
export class WishlistsController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  @Get()
  async getAll() {
    if (this.prisma.isConnected) {
      const rows = await this.prisma.wishlistItem.findMany({
        where: { userId: this.store.user.id },
        include: { listing: { include: { host: true } } },
        orderBy: { createdAt: 'desc' },
      });
      const items = rows.map(({ listing }) => ({
        ...listing,
        category: listing.categoryId,
        totalPrice: Math.round(
          listing.pricePerNight * listing.nightsDefault + listing.cleaningFee + listing.serviceFee,
        ),
        isSaved: true,
      }));
      return { items, ids: rows.map((r) => r.listingId) };
    }

    const items = this.store.listings
      .filter((l) => this.store.wishlistIds.has(l.id))
      .map((l) => ({
        ...l,
        totalPrice: Math.round(l.pricePerNight * l.nightsDefault + l.cleaningFee + l.serviceFee),
        isSaved: true,
      }));
    return { items, ids: Array.from(this.store.wishlistIds) };
  }

  @Post(':listingId/toggle')
  async toggle(@Param('listingId') listingId: string) {
    if (this.prisma.isConnected) {
      const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
      if (!listing) throw new NotFoundException('Listing not found');

      const existing = await this.prisma.wishlistItem.findUnique({
        where: { userId_listingId: { userId: this.store.user.id, listingId } },
      });

      if (existing) {
        await this.prisma.wishlistItem.delete({
          where: { userId_listingId: { userId: this.store.user.id, listingId } },
        });
        await this.cache.delByPrefix('listings:');
        return { listingId, isSaved: false };
      }

      await this.prisma.wishlistItem.create({
        data: { userId: this.store.user.id, listingId },
      });
      await this.cache.delByPrefix('listings:');
      return { listingId, isSaved: true };
    }

    const exists = this.store.listings.some((l) => l.id === listingId);
    if (!exists) throw new NotFoundException('Listing not found');

    if (this.store.wishlistIds.has(listingId)) {
      this.store.wishlistIds.delete(listingId);
      await this.cache.delByPrefix('listings:');
      return { listingId, isSaved: false };
    }
    this.store.wishlistIds.add(listingId);
    await this.cache.delByPrefix('listings:');
    return { listingId, isSaved: true };
  }
}
