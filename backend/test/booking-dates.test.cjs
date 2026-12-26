require('ts-node/register');
const test = require('node:test');
const assert = require('node:assert/strict');
const { bookingNights, overlaps } = require('../src/modules/bookings/booking-dates');

test('nights span months and years', () => {
  assert.equal(bookingNights('2090-12-30', '2091-01-03'), 4);
});
test('invalid and reversed dates are rejected', () => {
  assert.throws(() => bookingNights('2090-02-30', '2090-03-03'));
  assert.throws(() => bookingNights('2090-06-05', '2090-06-04'));
  assert.throws(() => bookingNights('2000-01-01', '2000-01-02'));
});
test('checkout day can be used for the next check-in', () => {
  const booking = { checkInLabel: '2090-06-01', checkOutLabel: '2090-06-04' };
  assert.equal(overlaps(booking, '2090-06-03', '2090-06-06'), true);
  assert.equal(overlaps(booking, '2090-06-04', '2090-06-06'), false);
  assert.equal(overlaps({ checkInLabel: 'Sat, 6 Apr', checkOutLabel: 'Thu, 11 Apr' }, '2090-06-04', '2090-06-06'), false);
});
