import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  isConnected = false;

  async onModuleInit() {
    if (!process.env.DATABASE_URL) {
      this.logger.warn(
        'DATABASE_URL not set — running with lightweight in-memory seed store. Set DATABASE_URL to connect PostgreSQL.',
      );
      return;
    }

    try {
      await Promise.race([
        this.$connect(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('PostgreSQL connection timeout (2.5s)')), 2500),
        ),
      ]);
      this.isConnected = true;
      this.logger.log('Connected to PostgreSQL via Prisma ORM.');
    } catch (err) {
      this.isConnected = false;
      this.logger.warn(
        `PostgreSQL unavailable (${err instanceof Error ? err.message : 'unknown error'}) — falling back to in-memory seed store.`,
      );
    }
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      await this.$disconnect();
    }
  }
}
