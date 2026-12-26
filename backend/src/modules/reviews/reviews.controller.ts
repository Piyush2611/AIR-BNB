import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';

@ApiTags('Reviews')
@Controller('listings/:listingId/reviews')
export class ReviewsController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  async getReviews(
    @Param('listingId') listingId: string,
    @Query('sort') sort: 'recent' | 'highest' | 'lowest' = 'recent',
    @Query('q') search?: string,
  ) {
    if (this.prisma.isConnected) {
      const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
      if (!listing) throw new NotFoundException(`Listing ${listingId} not found`);

      let items = await this.prisma.review.findMany({
        where: { listingId },
        orderBy:
          sort === 'highest'
            ? { rating: 'desc' }
            : sort === 'lowest'
            ? { rating: 'asc' }
            : { createdAt: 'desc' },
      });

      if (search && search.trim().length > 0) {
        const needle = search.trim().toLowerCase();
        items = items.filter(
          (r) =>
            r.comment.toLowerCase().includes(needle) ||
            r.reviewerName.toLowerCase().includes(needle) ||
            r.reviewerLocation.toLowerCase().includes(needle),
        );
      }

      return {
        listingId,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        isGuestFavourite: listing.isGuestFavourite,
        breakdown: listing.ratingBreakdown,
        sort,
        reviews: items,
      };
    }

    const listing = this.store.listings.find((l) => l.id === listingId);
    if (!listing) {
      throw new NotFoundException(`Listing ${listingId} not found`);
    }

    let items = this.store.reviews.filter((r) => r.listingId === listingId);
    if (search && search.trim().length > 0) {
      const needle = search.trim().toLowerCase();
      items = items.filter(
        (r) =>
          r.comment.toLowerCase().includes(needle) ||
          r.reviewerName.toLowerCase().includes(needle) ||
          r.reviewerLocation.toLowerCase().includes(needle),
      );
    }

    const sorted = [...items].sort((a, b) => {
      if (sort === 'highest') return b.rating - a.rating;
      if (sort === 'lowest') return a.rating - b.rating;
      return b.createdAt.localeCompare(a.createdAt);
    });

    return {
      listingId,
      rating: listing.rating,
      reviewCount: listing.reviewCount,
      isGuestFavourite: listing.isGuestFavourite,
      breakdown: listing.ratingBreakdown,
      sort,
      reviews: sorted,
    };
  }
}
