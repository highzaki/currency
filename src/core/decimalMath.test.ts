import test from 'node:test';
import assert from 'node:assert/strict';
import Decimal from 'decimal.js';
import {
  sanitizeAmountInput,
  parseAmountDecimal,
  formatEditableAmount,
  convertForward,
  convertReverse,
  invertRate,
  applyMarkupFee,
  formatMoney,
  formatExchangeRate,
} from './decimalMath';

test('sanitizes and parses "1 000,5" and strips letters and negatives', () => {
  assert.equal(sanitizeAmountInput('1 000,5'), '1000.5');
  assert.equal(sanitizeAmountInput('-250abc.75xyz'), '250.75');
  assert.equal(sanitizeAmountInput(',5'), '0.5');
  assert.equal(sanitizeAmountInput('007.25'), '7.25');
  assert.equal(sanitizeAmountInput('abc'), '');

  const parsed = parseAmountDecimal('1 000,5');
  assert.ok(parsed instanceof Decimal);
  assert.equal(parsed?.toString(), '1000.5');
  assert.equal(parseAmountDecimal(''), null);
  assert.equal(parseAmountDecimal('---'), null);
});

test('formats editable amount with spaces and chosen separator', () => {
  assert.equal(formatEditableAmount('1000.5', ','), '1 000,5');
  assert.equal(formatEditableAmount('1234567', ','), '1 234 567');
  assert.equal(formatEditableAmount('', ','), '');
});

test('converts forward and reverse accurately using Decimal', () => {
  const fwd = convertForward('100', 469);
  assert.equal(fwd?.toString(), '46900');

  // High precision check: 0.1 + 0.2 style float drift avoided
  const precise = convertForward('0.3', '100');
  assert.equal(precise?.toString(), '30');

  const rev = convertReverse('46900', 469);
  assert.equal(rev?.toString(), '100');

  assert.equal(convertForward('', 469), null);
  assert.equal(convertReverse('', 469), null);
});

test('calculates inverse rate and bank markup fee', () => {
  const inv = invertRate(500);
  assert.equal(inv?.toString(), '0.002');

  const withFee = applyMarkupFee(new Decimal(1000), 2.5);
  assert.equal(withFee?.toString(), '1025');
});

test('formats money respecting currency digits and tiny exchange rates', () => {
  const jpyFormatted = formatMoney(new Decimal(1234.56), 0, 'en');
  assert.equal(jpyFormatted, '1,235');

  // Very small rate must not truncate to 0.00
  const tinyRate = formatExchangeRate(0.002132, 'en');
  assert.ok(tinyRate !== '0.00' && tinyRate.includes('0.00213'), `Got ${tinyRate}`);
});
