

const DEFAULT_FALLBACK = '—';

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
