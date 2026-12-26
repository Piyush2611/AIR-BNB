import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class QuoteBookingDto {
  @IsString()
  listingId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  nights: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  guests: number;
}

export class CreateBookingDto {
  @IsString()
  listingId: string;

  @IsString()
  checkInLabel: string;

  @IsString()
  checkOutLabel: string;

  @IsString()
  dateRangeLabel: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  nights: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  guests: number;

  @IsOptional()
  @IsString()
  messageToHost?: string;
}
