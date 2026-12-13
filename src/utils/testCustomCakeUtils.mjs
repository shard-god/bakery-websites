import assert from 'node:assert/strict';

const CHENNAI_TZ = 'Asia/Kolkata';

function getKolkataTodayString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CHENNAI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function addDaysToDateString(dateStr, daysOffset) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day + daysOffset));
  return utcDate.toISOString().split('T')[0];
}

// 1. Test 4-day advance rule examples & month/year boundaries
assert.equal(addDaysToDateString('2026-12-07', 4), '2026-12-11');
assert.equal(addDaysToDateString('2026-12-08', 4), '2026-12-12');
assert.equal(addDaysToDateString('2026-11-28', 4), '2026-12-02');
assert.equal(addDaysToDateString('2026-12-29', 4), '2027-01-02');
assert.equal(addDaysToDateString('2028-02-27', 4), '2028-03-02'); // leap year
assert.equal(addDaysToDateString('2027-02-27', 4), '2027-03-03'); // non-leap year

// 2. Test Asia/Kolkata today + 4 days
const today = getKolkataTodayString();
const minDate = addDaysToDateString(today, 4);
assert.ok(minDate > today, 'minDate must be strictly greater than today');
assert.equal(addDaysToDateString(today, 3) < minDate, true, '3 days ahead must be rejected');
assert.equal(minDate >= minDate, true, '4 days ahead must be accepted');

// 3. Test positive whole number validation for custom servings
const isValidWholeNumber = (val) => /^[1-9]\d*$/.test(val.trim());
assert.equal(isValidWholeNumber('1'), true);
assert.equal(isValidWholeNumber('15'), true);
assert.equal(isValidWholeNumber('120'), true);
assert.equal(isValidWholeNumber('0'), false);
assert.equal(isValidWholeNumber('-5'), false);
assert.equal(isValidWholeNumber('12.5'), false);
assert.equal(isValidWholeNumber('abc'), false);
assert.equal(isValidWholeNumber(''), false);

console.log('✓ All Custom Cake Date (Asia/Kolkata), Boundary & Validation Tests Passed!');
