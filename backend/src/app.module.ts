import { Module } from '@nestjs/common';
import { InfraModule } from './infra/infra.module';
import { DataStoreModule } from './data/data-store.module';
import { AuthModule } from './modules/auth/auth.module';
import { ListingsModule } from './modules/listings/listings.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { WishlistsModule } from './modules/wishlists/wishlists.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { MessagesModule } from './modules/messages/messages.module';
import { AdminModule } from './modules/admin/admin.module';
import { CurrencyController } from './currency.controller';
import { HealthController } from './health.controller';

@Module({
  imports: [
    InfraModule,
    DataStoreModule,
    AuthModule,
    ListingsModule,
    ReviewsModule,
    BookingsModule,
    WishlistsModule,
    ProfilesModule,
    MessagesModule,
    AdminModule,
  ],
  controllers: [HealthController, CurrencyController],
})
export class AppModule {}
