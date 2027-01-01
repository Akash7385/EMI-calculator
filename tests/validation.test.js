import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateLoanInputs } from '../src/utils/validation.js';

describe('validateLoanInputs', () => {
  it('accepts valid numeric and numeric-string inputs within approved bounds', () => {
    const result = validateLoanInputs({
      principal: 500000,
      annualRate: 8.5,
      tenureMonths: 60,
    });

    assert.deepEqual(result, {
      isValid: true,
      errors: {
        principal: null,
        annualRate: null,
        tenureMonths: null,
      },
    });

    const minBoundary = validateLoanInputs({
      principal: '10000',
      annualRate: '0',
      tenureMonths: '1',
    });
    assert.equal(minBoundary.isValid, true);

    const maxBoundary = validateLoanInputs({
      principal: 10000000,
      annualRate: 30,
      tenureMonths: 360,
    });
    assert.equal(maxBoundary.isValid, true);
  });

  it('rejects empty strings and does not silently convert them to zero', () => {
    const result = validateLoanInputs({
      principal: '',
      annualRate: '   ',
      tenureMonths: '',
    });

    assert.equal(result.isValid, false);
    assert.ok(result.errors.principal);
    assert.ok(result.errors.annualRate);
    assert.ok(result.errors.tenureMonths);
  });

  it('rejects non-numeric and non-finite inputs', () => {
    const result = validateLoanInputs({
      principal: 'abc',
      annualRate: Number.NaN,
      tenureMonths: Number.POSITIVE_INFINITY,
    });

    assert.equal(result.isValid, false);
    assert.match(result.errors.principal, /valid numeric/i);
    assert.match(result.errors.annualRate, /valid numeric/i);
    assert.match(result.errors.tenureMonths, /valid numeric/i);
  });

  it('rejects negative values', () => {
    const result = validateLoanInputs({
      principal: -10000,
      annualRate: -1,
      tenureMonths: -12,
    });

    assert.equal(result.isValid, false);
    assert.match(result.errors.principal, /negative/i);
    assert.match(result.errors.annualRate, /negative/i);
    assert.match(result.errors.tenureMonths, /negative/i);
  });

  it('rejects values below minimum and above maximum', () => {
    const belowMin = validateLoanInputs({
      principal: 9999,
      annualRate: 0,
      tenureMonths: 0,
    });
    assert.equal(belowMin.isValid, false);
    assert.match(belowMin.errors.principal, /10,000/);
    assert.equal(belowMin.errors.annualRate, null);
    assert.match(belowMin.errors.tenureMonths, /1 month/i);

    const aboveMax = validateLoanInputs({
      principal: 10000001,
      annualRate: 30.1,
      tenureMonths: 361,
    });
    assert.equal(aboveMax.isValid, false);
    assert.match(aboveMax.errors.principal, /1,00,00,000/);
    assert.match(aboveMax.errors.annualRate, /30%/);
    assert.match(aboveMax.errors.tenureMonths, /360 months/i);
  });

  it('rejects decimal tenure values', () => {
    const result = validateLoanInputs({
      principal: 500000,
      annualRate: 8.5,
      tenureMonths: 12.5,
    });

    assert.equal(result.isValid, false);
    assert.equal(result.errors.principal, null);
    assert.equal(result.errors.annualRate, null);
    assert.match(result.errors.tenureMonths, /whole number/i);
  });

  it('handles null, undefined, and boolean values safely', () => {
    const result = validateLoanInputs({
      principal: null,
      annualRate: undefined,
      tenureMonths: true,
    });

    assert.equal(result.isValid, false);
    assert.ok(result.errors.principal);
    assert.ok(result.errors.annualRate);
    assert.ok(result.errors.tenureMonths);
  });
});
