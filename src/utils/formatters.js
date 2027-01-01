/**
 * Display formatting helpers for Indian currency (en-IN), interest rates,
 * and loan duration. Formatting is kept strictly at the presentation layer.
 */

const DEFAULT_FALLBACK = '—';

/**
 * Formats a numeric value as Indian Rupees (INR) using the `en-IN` locale.
 * Defaults to exactly two decimal places (e.g. `₹1,00,000.00`).
 * Supports zero-decimal display via `{ maximumFractionDigits: 0 }` or
 * `{ minimumFractionDigits: 0, maximumFractionDigits: 0 }`.
 *
 * @param {number} value - Numeric monetary value to format.
 * @param {object} [options] - Optional formatting configuration.
 * @param {number} [options.minimumFractionDigits=2] - Minimum fractional digits.
 * @param {number} [options.maximumFractionDigits=2] - Maximum fractional digits.
 * @param {string} [options.fallback='—'] - String returned for invalid or non-finite values.
 * @returns {string} Formatted INR currency string or fallback.
 */
export function formatINR(value, options = {}) {
  const { fallback = DEFAULT_FALLBACK } = options;

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }

  const maxDigits =
    typeof options.maximumFractionDigits === 'number'
      ? Math.max(0, Math.min(20, Math.trunc(options.maximumFractionDigits)))
      : 2;

  const minDigits =
    typeof options.minimumFractionDigits === 'number'
      ? Math.max(0, Math.min(maxDigits, Math.trunc(options.minimumFractionDigits)))
      : Math.min(2, maxDigits);

  // Normalize -0 so the UI never displays "-₹0.00".
  const normalizedValue = value === 0 ? 0 : value;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  }).format(normalizedValue);
}

/**
 * Formats a percentage value cleanly while supporting decimal interest rates.
 *
 * @param {number} value - Percentage value (e.g. 8.5 for 8.5%).
 * @param {object} [options] - Optional formatting configuration.
 * @param {number} [options.minimumFractionDigits=0] - Minimum fractional digits.
 * @param {number} [options.maximumFractionDigits=2] - Maximum fractional digits.
 * @param {string} [options.fallback='—'] - String returned for invalid or non-finite values.
 * @returns {string} Formatted percentage string or fallback.
 */
export function formatPercentage(value, options = {}) {
  const {
    minimumFractionDigits = 0,
    maximumFractionDigits = 2,
    fallback = DEFAULT_FALLBACK,
  } = options;

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }

  const normalizedValue = value === 0 ? 0 : value;

  const formattedNumber = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: Math.min(minimumFractionDigits, maximumFractionDigits),
    maximumFractionDigits,
  }).format(normalizedValue);

  return `${formattedNumber}%`;
}

/**
 * Formats a loan tenure in months into a readable year/month string.
 * Examples:
 * - 12 -> "1 Year"
 * - 60 -> "5 Years"
 * - 18 -> "1 Year 6 Months"
 * - 6  -> "6 Months"
 *
 * @param {number} months - Loan tenure in whole months.
 * @param {string} [fallback='—'] - String returned for invalid values.
 * @returns {string} Human-readable duration string or fallback.
 */
export function formatDuration(months, fallback = DEFAULT_FALLBACK) {
  if (typeof months !== 'number' || !Number.isFinite(months) || !Number.isInteger(months) || months <= 0) {
    return fallback;
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  const parts = [];

  if (years > 0) {
    parts.push(`${years} ${years === 1 ? 'Year' : 'Years'}`);
  }

  if (remainingMonths > 0) {
    parts.push(`${remainingMonths} ${remainingMonths === 1 ? 'Month' : 'Months'}`);
  }

  return parts.join(' ');
}

/**
 * Applies Indian digit grouping (`en-IN`, e.g. `500000` -> `5,00,000`) to a raw
 * numeric string purely for display readability. Leaves decimals, trailing dots,
 * trailing zeros, empty strings, and invalid text intact without numeric parsing.
 *
 * @param {string} rawValue - Unformatted raw input string.
 * @returns {string} Display string with Indian comma grouping where applicable.
 */
export function formatIndianGrouping(rawValue) {
  if (typeof rawValue !== 'string' || rawValue === '') {
    return '';
  }

  const match = rawValue.match(/^(-?)(\d+)(\.\d*)?$/);
  if (!match) {
    return rawValue;
  }

  const [, sign, integerPart, decimalPart = ''] = match;
  if (integerPart.length <= 3) {
    return rawValue;
  }

  const lastThree = integerPart.slice(-3);
  const leadingDigits = integerPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');

  return `${sign}${leadingDigits},${lastThree}${decimalPart}`;
}
