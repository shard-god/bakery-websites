const CHENNAI_TZ = 'Asia/Kolkata';

function getKolkataTodayString() {
  const now = new Date();
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CHENNAI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function getKolkataDateOffset(daysOffset) {
  const now = new Date();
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

function formatKolkataDisplayDate(dateStr) {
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

console.log('Testing Asia/Kolkata Date Logic:');
const today = getKolkataTodayString();
console.log('1. Today (Asia/Kolkata):', today);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error('Invalid format');

const tomorrow = getKolkataDateOffset(1);
console.log('2. Tomorrow:', tomorrow);
if (tomorrow <= today) throw new Error('Tomorrow <= today');

const yesterday = getKolkataDateOffset(-1);
console.log('3. Yesterday:', yesterday);
if (yesterday >= today) throw new Error('Yesterday >= today');

const formatted = formatKolkataDisplayDate(today);
console.log('4. Formatted Display Date:', formatted);

console.log('✓ All Asia/Kolkata date tests PASSED perfectly!');
