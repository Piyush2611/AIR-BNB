export const dayMs = 86400000;
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}
export function addDays(day: string, count: number): string {
  return isoDay(new Date(new Date(day + 'T00:00:00Z').getTime() + count * dayMs));
}
export function nightsBetween(start: string, end: string): number {
  return Math.max(1, Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / dayMs));
}
export function dateLabel(day: string): string {
  return new Date(day + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
export function rangeLabel(start: string, end: string): string {
  return dateLabel(start) + ' – ' + dateLabel(end);
}
