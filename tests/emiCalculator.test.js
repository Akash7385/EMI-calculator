import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateLoanDetails, calculateMonthlyRate } from '../src/utils/emiCalculator.js';

function assertApproxEqual(actual, expected, tolerance = 1e-6, message) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    message ?? `Expected ${actual} to be within ${tolerance} of ${expected} (diff: ${Math.abs(actual - expected)})`
  );
}

describe('calculateMonthlyRate', () => {
  it('converts annual percentage rates into monthly decimal rates', () => {
    assert.equal(calculateMonthlyRate(0), 0);
    assertApproxEqual(calculateMonthlyRate(12), 0.01, 1e-15);
    assertApproxEqual(calculateMonthlyRate(8.5), 8.5 / 1200, 1e-15);
  });

  it('rejects negative and non-finite rates', () => {
    assert.throws(() => calculateMonthlyRate(-1), RangeError);
    assert.throws(() => calculateMonthlyRate(Number.NaN), RangeError);
    assert.throws(() => calculateMonthlyRate(Number.POSITIVE_INFINITY), RangeError);
  });
});

describe('calculateLoanDetails', () => {
  it('matches the baseline reducing-balance case (₹1,00,000, 10%, 12 months)', () => {
    const result = calculateLoanDetails({
      principal: 100000,
      annualRate: 10,
      tenureMonths: 12,
    });

    assertApproxEqual(result.monthlyEmi, 8791.588723, 1e-6);
    assertApproxEqual(result.totalInterest, 5499.064676, 1e-6);
    assertApproxEqual(result.totalPayment, 105499.064676, 1e-6);
    assert.equal(result.principal, 100000);
    assertApproxEqual(result.principalShare + result.interestShare, 100, 1e-12);
  });

  it('handles zero-interest loans accurately (₹5,00,000, 0%, 10 months)', () => {
    const result = calculateLoanDetails({
      principal: 500000,
      annualRate: 0,
      tenureMonths: 10,
    });

    assert.equal(result.monthlyEmi, 50000);
    assert.equal(result.totalInterest, 0);
    assert.equal(result.totalPayment, 500000);
    assert.equal(result.principal, 500000);
    assert.equal(result.principalShare, 100);
    assert.equal(result.interestShare, 0);
    assertApproxEqual(result.principalShare + result.interestShare, 100, 1e-12);
  });

  it('calculates default loan scenario accurately (₹5,00,000, 8.5%, 60 months)', () => {
    const result = calculateLoanDetails({
      principal: 500000,
      annualRate: 8.5,
      tenureMonths: 60,
    });

    const r = 8.5 / 1200;
    const expectedEmi = (500000 * r * (1 + r) ** 60) / ((1 + r) ** 60 - 1);
    const expectedTotal = expectedEmi * 60;
    const expectedInterest = expectedTotal - 500000;

    assertApproxEqual(result.monthlyEmi, expectedEmi, 1e-9);
    assertApproxEqual(result.totalPayment, expectedTotal, 1e-6);
    assertApproxEqual(result.totalInterest, expectedInterest, 1e-6);
    assertApproxEqual(result.principalShare + result.interestShare, 100, 1e-12);
  });

  it('stays numerically stable for very low positive interest rates', () => {
    const result = calculateLoanDetails({
      principal: 100000,
      annualRate: 0.0001,
      tenureMonths: 12,
    });

    assert.ok(Number.isFinite(result.monthlyEmi));
    assert.ok(Number.isFinite(result.totalInterest));
    assert.ok(result.monthlyEmi > 100000 / 12);
    assert.ok(result.totalInterest > 0);
    // At ~0.0001% p.a. over 12 months, total interest is only a few paise.
    assert.ok(result.totalInterest < 1);
    assertApproxEqual(result.principalShare + result.interestShare, 100, 1e-12);
  });

  it('handles maximum allowed principal, interest rate, and tenure', () => {
    const result = calculateLoanDetails({
      principal: 10000000,
      annualRate: 30,
      tenureMonths: 360,
    });

    for (const value of Object.values(result)) {
      assert.ok(Number.isFinite(value), 'All returned values must be finite');
    }

    assert.ok(result.monthlyEmi > 0);
    assert.ok(result.totalPayment > result.principal);
    assert.ok(result.totalInterest > 0);
    assertApproxEqual(result.principalShare + result.interestShare, 100, 1e-12);
  });

  it('rejects invalid inputs including NaN, Infinity, negative values, zero/decimal tenure, and missing params', () => {
    assert.throws(() => calculateLoanDetails(), TypeError);
    assert.throws(() => calculateLoanDetails(null), TypeError);

    assert.throws(
      () => calculateLoanDetails({ principal: Number.NaN, annualRate: 10, tenureMonths: 12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: Number.POSITIVE_INFINITY, annualRate: 10, tenureMonths: 12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 100000, annualRate: Number.NaN, tenureMonths: 12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 100000, annualRate: 10, tenureMonths: Number.POSITIVE_INFINITY }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: -50000, annualRate: 10, tenureMonths: 12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 0, annualRate: 10, tenureMonths: 12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 100000, annualRate: -5, tenureMonths: 12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 100000, annualRate: 10, tenureMonths: 0 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 100000, annualRate: 10, tenureMonths: -12 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: 100000, annualRate: 10, tenureMonths: 12.5 }),
      RangeError
    );
    assert.throws(
      () => calculateLoanDetails({ principal: '100000', annualRate: 10, tenureMonths: 12 }),
      RangeError
    );
  });
});
