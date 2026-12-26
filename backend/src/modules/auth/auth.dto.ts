import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RequestOtpDto {
  @ApiProperty({ example: '+380' })
  @IsString()
  countryCode: string;

  @ApiProperty({ example: '992078873' })
  @IsString()
  @MinLength(6)
  phoneNumber: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: '992078873' })
  @IsString()
  phoneNumber: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @MinLength(6)
  code: string;
}

export class UpdateNotificationsDto {
  @ApiProperty()
  @IsBoolean()
  notificationsEnabled: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  marketingDealsEnabled?: boolean;
}
