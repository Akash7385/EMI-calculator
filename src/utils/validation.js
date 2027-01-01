/**
 * Validation utilities for loan calculator inputs.
 * Shares approved boundaries with the UI via LOAN_LIMITS.
 */

import { LOAN_LIMITS } from '../constants/loanDefaults.js';

const numberFormatter = new Intl.NumberFormat('en-IN');

/**
 * Strictly parses a raw numeric or string input without silently converting
 * empty strings, whitespace, null, undefined, or booleans into zero.
 *
 * @param {unknown} rawValue - Raw input from form state or caller.
 * @returns {{ status: 'empty' | 'invalid' | 'valid', value?: number }} Parse result.
 */
function parseStrictNumber(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return { status: 'empty' };
  }

  if (typeof rawValue === 'boolean') {
    return { status: 'invalid' };
  }

  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();

    if (trimmed === '') {
      return { status: 'empty' };
    }

    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? { status: 'valid', value: parsed } : { status: 'invalid' };
  }

  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? { status: 'valid', value: rawValue } : { status: 'invalid' };
  }

  return { status: 'invalid' };
}

/**
 * Validates the loan principal amount against approved limits.
 *
 * @param {unknown} rawValue - Raw principal input.
 * @returns {string | null} Error message or null when valid.
 */
function validatePrincipal(rawValue) {
  const { min, max } = LOAN_LIMITS.principal;
  const parsed = parseStrictNumber(rawValue);

  if (parsed.status === 'empty') {
    return 'Please enter a loan amount.';
  }

  if (parsed.status === 'invalid') {
    return 'Please enter a valid numeric loan amount.';
  }

  if (parsed.value < 0) {
    return 'Loan amount cannot be negative.';
  }

  if (parsed.value < min) {
    return `Loan amount must be at least ₹${numberFormatter.format(min)}.`;
  }

  if (parsed.value > max) {
    return `Loan amount cannot exceed ₹${numberFormatter.format(max)}.`;
  }

  return null;
}

/**
 * Validates the annual interest rate against approved limits.
 *
 * @param {unknown} rawValue - Raw annual interest rate input.
 * @returns {string | null} Error message or null when valid.
 */
function validateAnnualRate(rawValue) {
  const { min, max } = LOAN_LIMITS.annualRate;
  const parsed = parseStrictNumber(rawValue);

  if (parsed.status === 'empty') {
    return 'Please enter an annual interest rate.';
  }

  if (parsed.status === 'invalid') {
    return 'Please enter a valid numeric interest rate.';
  }

  if (parsed.value < 0) {
    return 'Interest rate cannot be negative.';
  }

  if (parsed.value < min) {
    return `Interest rate must be at least ${min}%.`;
  }

  if (parsed.value > max) {
    return `Interest rate cannot exceed ${max}%.`;
  }

  return null;
}

/**
 * Validates the loan tenure in months against approved limits and whole-number constraint.
 *
 * @param {unknown} rawValue - Raw tenure input in months.
 * @returns {string | null} Error message or null when valid.
 */
function validateTenureMonths(rawValue) {
  const { min, max } = LOAN_LIMITS.tenureMonths;
  const parsed = parseStrictNumber(rawValue);

  if (parsed.status === 'empty') {
    return 'Please enter the loan tenure in months.';
  }

  if (parsed.status === 'invalid') {
    return 'Please enter a valid numeric loan tenure.';
  }

  if (parsed.value < 0) {
    return 'Loan tenure cannot be negative.';
  }

  if (!Number.isInteger(parsed.value)) {
    return 'Loan tenure must be a whole number of months.';
  }

  if (parsed.value < min) {
    return `Loan tenure must be at least ${min} month.`;
  }

  if (parsed.value > max) {
    return `Loan tenure cannot exceed ${max} months.`;
  }

  return null;
}

/**
 * Validates all loan calculator inputs and returns a predictable result structure.
 *
 * @param {object} inputs - Raw loan input values.
 * @param {number | string} inputs.principal - Principal loan amount.
 * @param {number | string} inputs.annualRate - Annual interest rate (%).
 * @param {number | string} inputs.tenureMonths - Loan tenure in months.
 * @returns {{
 *   isValid: boolean,
 *   errors: {
 *     principal: string | null,
 *     annualRate: string | null,
 *     tenureMonths: string | null
 *   }
 * }} Validation summary with per-field error messages.
 */
export function validateLoanInputs(inputs = {}) {
  const safeInputs = inputs && typeof inputs === 'object' ? inputs : {};

  const errors = {
    principal: validatePrincipal(safeInputs.principal),
    annualRate: validateAnnualRate(safeInputs.annualRate),
    tenureMonths: validateTenureMonths(safeInputs.tenureMonths),
  };

  return {
    isValid: !errors.principal && !errors.annualRate && !errors.tenureMonths,
    errors,
  };
}
