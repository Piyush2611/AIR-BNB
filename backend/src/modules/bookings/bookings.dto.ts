import { IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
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
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  checkInDate: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  checkOutDate: string;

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
