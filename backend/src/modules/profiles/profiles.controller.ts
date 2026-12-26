import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataStoreService } from '../../data/data-store.service';
import { PrismaService } from '../../infra/prisma.service';

@ApiTags('Profiles')
@Controller('profiles')
export class ProfilesController {
  constructor(
    private readonly store: DataStoreService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('hosts/:hostId')
  async getHostProfile(@Param('hostId') hostId: string) {
    if (this.prisma.isConnected) {
      const host = await this.prisma.host.findUnique({ where: { id: hostId } });
      if (!host) throw new NotFoundException('Host profile not found');

      const [reviews, listings] = await Promise.all([
        this.prisma.review.findMany({ where: { hostId }, orderBy: { createdAt: 'desc' } }),
        this.prisma.listing.findMany({
          where: { hostId, isActive: true },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      return {
        host,
        reviews,
        listings: listings.map((l) => ({ ...l, category: l.categoryId })),
      };
    }

    const host = this.store.hosts.find((h) => h.id === hostId);
    if (!host) throw new NotFoundException('Host profile not found');

    const reviews = this.store.reviews.filter((r) => r.hostId === hostId);
    const listings = this.store.listings.filter((l) => l.hostId === hostId);

    return {
      host,
      reviews: reviews.length > 0 ? reviews : this.store.reviews.slice(0, 3),
      listings,
    };
  }
}
