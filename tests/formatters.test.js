import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDuration,
  formatIndianGrouping,
  formatINR,
  formatPercentage,
} from '../src/utils/formatters.js';

describe('formatINR', () => {
  it('formats numbers using en-IN grouping with two decimal places by default', () => {
    assert.equal(formatINR(100000), '₹1,00,000.00');
    assert.equal(formatINR(1234567.89), '₹12,34,567.89');
    assert.equal(formatINR(0), '₹0.00');
    assert.equal(formatINR(-0), '₹0.00');
  });

  it('supports configurable zero-decimal display', () => {
    assert.equal(formatINR(100000, { maximumFractionDigits: 0 }), '₹1,00,000');
    assert.equal(
      formatINR(500000, { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
      '₹5,00,000'
    );
  });

  it('handles invalid values safely without throwing', () => {
    assert.equal(formatINR(Number.NaN), '—');
    assert.equal(formatINR(Number.POSITIVE_INFINITY), '—');
    assert.equal(formatINR(Number.NEGATIVE_INFINITY), '—');
    assert.equal(formatINR(null), '—');
    assert.equal(formatINR(undefined), '—');
    assert.equal(formatINR('100000'), '—');
    assert.equal(formatINR(Number.NaN, { fallback: 'N/A' }), 'N/A');
  });
});

describe('formatPercentage', () => {
  it('formats integer and decimal interest rates clearly', () => {
    assert.equal(formatPercentage(0), '0%');
    assert.equal(formatPercentage(10), '10%');
    assert.equal(formatPercentage(8.5), '8.5%');
    assert.equal(formatPercentage(7.25), '7.25%');
    assert.equal(formatPercentage(8.5, { minimumFractionDigits: 2 }), '8.50%');
  });

  it('handles invalid values safely', () => {
    assert.equal(formatPercentage(Number.NaN), '—');
    assert.equal(formatPercentage(Number.POSITIVE_INFINITY), '—');
    assert.equal(formatPercentage(undefined), '—');
  });
});

describe('formatDuration', () => {
  it('formats months into readable year and month labels', () => {
    assert.equal(formatDuration(1), '1 Month');
    assert.equal(formatDuration(6), '6 Months');
    assert.equal(formatDuration(12), '1 Year');
    assert.equal(formatDuration(18), '1 Year 6 Months');
    assert.equal(formatDuration(25), '2 Years 1 Month');
    assert.equal(formatDuration(60), '5 Years');
  });

  it('handles invalid durations safely', () => {
    assert.equal(formatDuration(0), '—');
    assert.equal(formatDuration(-12), '—');
    assert.equal(formatDuration(12.5), '—');
    assert.equal(formatDuration(Number.NaN), '—');
    assert.equal(formatDuration(null), '—');
  });
});

describe('formatIndianGrouping', () => {
  it('groups integer digits using Indian numbering without altering decimals', () => {
    assert.equal(formatIndianGrouping(''), '');
    assert.equal(formatIndianGrouping('500'), '500');
    assert.equal(formatIndianGrouping('5000'), '5,000');
    assert.equal(formatIndianGrouping('50000'), '50,000');
    assert.equal(formatIndianGrouping('500000'), '5,00,000');
    assert.equal(formatIndianGrouping('10000000'), '1,00,00,000');
    assert.equal(formatIndianGrouping('500000.'), '5,00,000.');
    assert.equal(formatIndianGrouping('500000.50'), '5,00,000.50');
    assert.equal(formatIndianGrouping('-500000'), '-5,00,000');
  });

  it('leaves non-numeric strings untouched for validation', () => {
    assert.equal(formatIndianGrouping('abc'), 'abc');
    assert.equal(formatIndianGrouping('12.3.4'), '12.3.4');
    assert.equal(formatIndianGrouping('100abc'), '100abc');
  });
});
