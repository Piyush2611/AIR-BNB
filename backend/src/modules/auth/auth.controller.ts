import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataStoreService } from '../../data/data-store.service';
import { RequestOtpDto, UpdateNotificationsDto, VerifyOtpDto } from './auth.dto';

@ApiTags('Auth & Onboarding')
@Controller('auth')
export class AuthController {
  constructor(private readonly store: DataStoreService) {}

  @Post('request-otp')
  requestOtp(@Body() body: RequestOtpDto) {
    this.store.user = {
      ...this.store.user,
      countryCode: body.countryCode,
      phoneNumber: body.phoneNumber,
    };
    this.store.lastOtpCode = '123456';
    return {
      sent: true,
      maskedPhone: body.phoneNumber,
      countryCode: body.countryCode,
      message: `Verification code sent to ${body.countryCode} ${body.phoneNumber}`,
      devCode: this.store.lastOtpCode,
    };
  }

  @Post('verify-otp')
  verifyOtp(@Body() body: VerifyOtpDto) {
    const valid = /^\d{6}$/.test(body.code);
    if (!valid) {
      return { verified: false, error: 'Please enter a 6-digit code.' };
    }
    this.store.user = {
      ...this.store.user,
      phoneNumber: body.phoneNumber || this.store.user.phoneNumber,
      verified: true,
    };
    return {
      verified: true,
      token: 'demo-jwt-airbnb-session',
      user: this.store.user,
    };
  }

  @Patch('notifications')
  updateNotifications(@Body() body: UpdateNotificationsDto) {
    this.store.user = {
      ...this.store.user,
      notificationsEnabled: body.notificationsEnabled,
      marketingDealsEnabled:
        body.marketingDealsEnabled ?? this.store.user.marketingDealsEnabled,
    };
    return { user: this.store.user };
  }

  @Get('me')
  getMe() {
    return {
      user: this.store.user,
      wishlistCount: this.store.wishlistIds.size,
      tripCount: this.store.bookings.length,
    };
  }
}
