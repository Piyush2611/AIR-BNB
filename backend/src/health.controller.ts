import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from './infra/prisma.service';
import { CacheService } from './infra/cache.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  @Get()
  async check() {
    const cache = await this.cache.stats();
    return {
      status: 'ok',
      service: 'airbnb-backend',
      database: this.prisma.isConnected ? 'postgresql' : 'memory-fallback',
      cache: cache.driver,
      cacheHitRate: cache.hitRate,
      timestamp: new Date().toISOString(),
    };
  }
}
