/**
 * Date utilities strictly operating in Asia/Kolkata (Chennai, Tamil Nadu) timezone.
 * Guarantees that daily menu scheduling, publishing, and "Today's Menu" matching
 * are immune to the client or server device's local timezone discrepancies.
 */

const CHENNAI_TZ = 'Asia/Kolkata';

/**
 * Returns today's date string in YYYY-MM-DD format for Chennai (Asia/Kolkata).
 */
export function getKolkataTodayString(): string {
  const now = new Date();
  // Format using 'en-CA' gives 'YYYY-MM-DD'
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CHENNAI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * Returns a date string offset by N days from today in Asia/Kolkata.
 * (e.g. +1 for tomorrow, +2 for day after tomorrow)
 */
export function getKolkataDateOffset(daysOffset: number): string {
  const now = new Date();
  // Get date in Kolkata
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CHENNAI_TZ,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);

  const year = parseInt(parts.find(p => p.type === 'year')?.value || '2026', 10);
  const month = parseInt(parts.find(p => p.type === 'month')?.value || '1', 10) - 1;
  const day = parseInt(parts.find(p => p.type === 'day')?.value || '1', 10);

  const kolkataDate = new Date(Date.UTC(year, month, day + daysOffset));
  return kolkataDate.toISOString().split('T')[0];
}

/**
 * Formats a YYYY-MM-DD date string into an elegant display string.
 * e.g., "Friday, 20 November 2026"
 */
export function formatKolkataDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: CHENNAI_TZ,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Formats a YYYY-MM-DD date string into a compact format.
 * e.g., "20 Nov 2026"
 */
export function formatKolkataShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: CHENNAI_TZ,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/**
 * Checks if a YYYY-MM-DD string matches today in Chennai.
 */
export function isTodayKolkata(dateStr: string): boolean {
  return dateStr === getKolkataTodayString();
}

/**
 * Checks if a YYYY-MM-DD string is in the future relative to Chennai today.
 */
export function isFutureKolkata(dateStr: string): boolean {
  return dateStr > getKolkataTodayString();
}

/**
 * Checks if a YYYY-MM-DD string is in the past relative to Chennai today.
 */
export function isPastKolkata(dateStr: string): boolean {
  return dateStr < getKolkataTodayString();
}
