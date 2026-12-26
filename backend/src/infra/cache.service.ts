import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private redis: Redis | null = null;
  private readonly memory = new Map<string, MemoryEntry>();
  private readonly defaultTtl = Number(process.env.CACHE_TTL_SECONDS ?? 60);

  redisConnected = false;
  hits = 0;
  misses = 0;

  async onModuleInit() {
    const url = process.env.REDIS_URL;
    if (!url) {
      this.logger.log('REDIS_URL not set — using lightweight in-memory TTL cache.');
      return;
    }

    try {
      const client = new Redis(url, {
        lazyConnect: true,
        connectTimeout: 2000,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: () => null,
      });

      client.on('error', () => {
        this.redisConnected = false;
      });

      await client.connect();
      await client.ping();
      this.redis = client;
      this.redisConnected = true;
      this.logger.log(`Connected to Redis cache (${url}).`);
    } catch {
      this.redisConnected = false;
      this.redis = null;
      this.logger.warn(
        'Redis unavailable — using lightweight in-memory TTL cache fallback.',
      );
    }
  }

  async onModuleDestroy() {
    if (this.redis) {
      try {
        await this.redis.quit();
      } catch {
        this.redis.disconnect();
      }
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.redisConnected && this.redis) {
      try {
        const raw = await this.redis.get(key);
        if (raw !== null) {
          this.hits += 1;
          return JSON.parse(raw) as T;
        }
        this.misses += 1;
        return null;
      } catch {
        this.redisConnected = false;
      }
    }

    const entry = this.memory.get(key);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.memory.delete(key);
      this.misses += 1;
      return null;
    }
    this.hits += 1;
    return JSON.parse(entry.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = this.defaultTtl): Promise<void> {
    const serialized = JSON.stringify(value);
    if (this.redisConnected && this.redis) {
      try {
        await this.redis.set(key, serialized, 'EX', ttlSeconds);
        return;
      } catch {
        this.redisConnected = false;
      }
    }

    if (this.memory.size > 500) {
      const firstKey = this.memory.keys().next().value;
      if (firstKey) this.memory.delete(firstKey);
    }
    this.memory.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async remember<T>(
    key: string,
    factory: () => Promise<T> | T,
    ttlSeconds = this.defaultTtl,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const fresh = await factory();
    await this.set(key, fresh, ttlSeconds);
    return fresh;
  }

  async delByPrefix(prefix: string): Promise<number> {
    let removed = 0;
    if (this.redisConnected && this.redis) {
      try {
        const keys = await this.redis.keys(`${prefix}*`);
        if (keys.length > 0) {
          removed = await this.redis.del(...keys);
        }
      } catch {
        this.redisConnected = false;
      }
    }
    for (const k of Array.from(this.memory.keys())) {
      if (k.startsWith(prefix)) {
        this.memory.delete(k);
        removed += 1;
      }
    }
    return removed;
  }

  async flushAll(): Promise<void> {
    if (this.redisConnected && this.redis) {
      try {
        await this.redis.flushdb();
      } catch {
        this.redisConnected = false;
      }
    }
    this.memory.clear();
  }

  async stats() {
    let keys: string[] = [];
    if (this.redisConnected && this.redis) {
      try {
        keys = await this.redis.keys('*');
      } catch {
        this.redisConnected = false;
      }
    } else {
      const now = Date.now();
      for (const [k, entry] of this.memory.entries()) {
        if (now > entry.expiresAt) this.memory.delete(k);
        else keys.push(k);
      }
    }

    const total = this.hits + this.misses;
    return {
      driver: this.redisConnected ? 'redis' : 'memory',
      connected: this.redisConnected,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Number(((this.hits / total) * 100).toFixed(1)) : 0,
      ttlSeconds: this.defaultTtl,
      keyCount: keys.length,
      keys: keys.slice(0, 30),
    };
  }
}
