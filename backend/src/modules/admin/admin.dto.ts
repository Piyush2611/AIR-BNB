import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AdminLoginDto {
  @IsString()
  email: string;

  @IsString()
  password: string;
}

export class CreateListingDto {
  @IsString()
  title: string;

  @IsString()
  subtitle: string;

  @IsString()
  location: string;

  @IsString()
  country: string;

  @IsString()
  category: string;

  @IsIn(['room', 'entire_home'])
  placeType: 'room' | 'entire_home';

  @IsString()
  hostId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  pricePerNight: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cleaningFee?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  serviceFee?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxGuests: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  bedrooms: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  beds: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  bathrooms: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isGuestFavourite?: boolean;

  @IsOptional()
  @IsBoolean()
  isRareFind?: boolean;

  @IsOptional()
  @IsString()
  aboutSpace?: string;

  @IsOptional()
  @IsString()
  dateRangeLabel?: string;

  @IsOptional()
  @IsString()
  cancellationPolicy?: string;

  @IsOptional()
  @IsArray()
  images?: string[];
}

export class UpdateListingDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsIn(['room', 'entire_home'])
  placeType?: 'room' | 'entire_home';

  @IsOptional()
  @IsString()
  hostId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  pricePerNight?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cleaningFee?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  serviceFee?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxGuests?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  bedrooms?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  beds?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  bathrooms?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isGuestFavourite?: boolean;

  @IsOptional()
  @IsBoolean()
  isRareFind?: boolean;

  @IsOptional()
  @IsString()
  aboutSpace?: string;

  @IsOptional()
  @IsString()
  dateRangeLabel?: string;

  @IsOptional()
  @IsString()
  cancellationPolicy?: string;

  @IsOptional()
  @IsArray()
  images?: string[];
}

export class UpdateBookingStatusDto {
  @IsIn(['confirmed', 'pending_host_approval', 'cancelled'])
  status: 'confirmed' | 'pending_host_approval' | 'cancelled';
}

export class UpdateHostDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsBoolean()
  isSuperhost?: boolean;

  @IsOptional()
  @IsString()
  livesIn?: string;

  @IsOptional()
  @IsString()
  bio?: string;
}

export class CreateHostDto {
  @IsString()
  name: string;

  @IsString()
  fullName: string;

  @IsString()
  avatar: string;

  @IsString()
  livesIn: string;

  @IsString()
  bio: string;
}

export class CreateCategoryDto {
  @IsString()
  id: string;

  @IsString()
  label: string;

  @IsString()
  icon: string;
}
