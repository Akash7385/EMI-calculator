
import { LOAN_LIMITS } from '../constants/loanDefaults.js';

const numberFormatter = new Intl.NumberFormat('en-IN');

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
