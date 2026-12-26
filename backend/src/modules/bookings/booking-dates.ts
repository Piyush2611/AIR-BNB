import { BadRequestException } from '@nestjs/common';

export function bookingNights(start: string, end: string): number {
  const parse = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) throw new BadRequestException('Use ISO dates');
    const date = new Date(value + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value)
      throw new BadRequestException('Invalid date');
    return date.getTime();
  };
  const from = parse(start), to = parse(end);
  const nights = (to - from) / 86400000;
  if (nights < 1 || nights > 365) throw new BadRequestException('Select 1 to 365 nights');
  if (start < new Date().toISOString().slice(0, 10)) throw new BadRequestException('Check-in is in the past');
  return nights;
}

export function overlaps(a: { checkInDate?: string | null; checkOutDate?: string | null }, start: string, end: string) {
  const row = a as typeof a & { checkInLabel?: string; checkOutLabel?: string };
  const from = row.checkInDate ?? row.checkInLabel;
  const to = row.checkOutDate ?? row.checkOutLabel;
  return !!from && !!to && /^\d{4}-\d{2}-\d{2}$/.test(from) && from < end && to > start;
}
