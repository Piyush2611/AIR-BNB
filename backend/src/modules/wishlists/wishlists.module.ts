import { Module } from '@nestjs/common';
import { WishlistsController } from './wishlists.controller';

@Module({
  controllers: [WishlistsController],
})
export class WishlistsModule {}
