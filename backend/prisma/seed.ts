import { existsSync } from 'fs';
import { resolve } from 'path';
import { PrismaClient } from '@prisma/client';

const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}
import {
  SEED_BOOKINGS,
  SEED_CATEGORIES,
  SEED_HOSTS,
  SEED_LISTINGS,
  SEED_REGIONS,
  SEED_REVIEWS,
  SEED_THREADS,
  SEED_USER,
} from '../src/data/data-store.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding PostgreSQL database...');

  for (let i = 0; i < SEED_CATEGORIES.length; i++) {
    const c = SEED_CATEGORIES[i];
    await prisma.category.upsert({
      where: { id: c.id },
      update: { label: c.label, icon: c.icon, sortOrder: i },
      create: { id: c.id, label: c.label, icon: c.icon, sortOrder: i },
    });
  }

  for (let i = 0; i < SEED_REGIONS.length; i++) {
    const r = SEED_REGIONS[i];
    await prisma.region.upsert({
      where: { id: r.id },
      update: { ...r, sortOrder: i },
      create: { ...r, sortOrder: i },
    });
  }

  for (const h of SEED_HOSTS) {
    await prisma.host.upsert({
      where: { id: h.id },
      update: h,
      create: h,
    });
  }

  await prisma.user.upsert({
    where: { id: SEED_USER.id },
    update: { ...SEED_USER },
    create: { ...SEED_USER, role: 'guest' },
  });

  for (const l of SEED_LISTINGS) {
    const { category, ...rest } = l;
    await prisma.listing.upsert({
      where: { id: l.id },
      update: {
        ...rest,
        categoryId: category,
        isActive: true,
        highlights: l.highlights as unknown as object,
        sleepingArrangements: l.sleepingArrangements as unknown as object,
        amenities: l.amenities as unknown as object,
        houseRules: l.houseRules as unknown as object,
        ratingBreakdown: l.ratingBreakdown as unknown as object,
      },
      create: {
        ...rest,
        categoryId: category,
        isActive: true,
        highlights: l.highlights as unknown as object,
        sleepingArrangements: l.sleepingArrangements as unknown as object,
        amenities: l.amenities as unknown as object,
        houseRules: l.houseRules as unknown as object,
        ratingBreakdown: l.ratingBreakdown as unknown as object,
      },
    });
  }

  for (const rev of SEED_REVIEWS) {
    await prisma.review.upsert({
      where: { id: rev.id },
      update: { ...rev, createdAt: new Date(rev.createdAt) },
      create: { ...rev, createdAt: new Date(rev.createdAt) },
    });
  }

  for (const b of SEED_BOOKINGS) {
    await prisma.booking.upsert({
      where: { id: b.id },
      update: {
        ...b,
        houseRules: b.houseRules as unknown as object,
        createdAt: new Date(b.createdAt),
      },
      create: {
        ...b,
        houseRules: b.houseRules as unknown as object,
        createdAt: new Date(b.createdAt),
      },
    });
  }

  for (const wlId of ['listing-stege', 'listing-earth-home']) {
    await prisma.wishlistItem.upsert({
      where: { userId_listingId: { userId: SEED_USER.id, listingId: wlId } },
      update: {},
      create: { userId: SEED_USER.id, listingId: wlId },
    });
  }

  for (const t of SEED_THREADS) {
    await prisma.messageThread.upsert({
      where: { id: t.id },
      update: {
        listingId: t.listingId,
        listingTitle: t.listingTitle,
        listingImage: t.listingImage,
        hostName: t.hostName,
        hostAvatar: t.hostAvatar,
        statusLabel: t.statusLabel,
        dateRangeLabel: t.dateRangeLabel,
        unread: t.unread,
      },
      create: {
        id: t.id,
        listingId: t.listingId,
        listingTitle: t.listingTitle,
        listingImage: t.listingImage,
        hostName: t.hostName,
        hostAvatar: t.hostAvatar,
        statusLabel: t.statusLabel,
        dateRangeLabel: t.dateRangeLabel,
        unread: t.unread,
      },
    });
    for (const m of t.messages) {
      await prisma.message.upsert({
        where: { id: m.id },
        update: { sender: m.sender, text: m.text, timestamp: m.timestamp },
        create: { id: m.id, threadId: t.id, sender: m.sender, text: m.text, timestamp: m.timestamp },
      });
    }
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
