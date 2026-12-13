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
 * Adds N calendar days to a YYYY-MM-DD date string safely across month/year boundaries.
 */
export function addDaysToDateString(dateStr: string, daysOffset: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day + daysOffset));
  return utcDate.toISOString().split('T')[0];
}

/**
 * Returns a date string offset by N days from today in Asia/Kolkata.
 * (e.g. +1 for tomorrow, +4 for custom cake minimum pickup date)
 */
export function getKolkataDateOffset(daysOffset: number): string {
  return addDaysToDateString(getKolkataTodayString(), daysOffset);
}

/**
 * Returns the earliest selectable custom cake pickup date (4 calendar days
 * after today in Asia/Kolkata).
 */
export function getMinCustomCakePickupDate(): string {
  return getKolkataDateOffset(4);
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
