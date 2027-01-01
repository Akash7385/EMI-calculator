/**
 * Pure financial calculation engine for reducing-balance loans.
 * Kept strictly independent of React and UI components so it can be reused
 * by tests, summary cards, and a future amortization schedule generator.
 */

/**
 * Converts an annual percentage interest rate to a monthly decimal rate.
 *
 * @param {number} annualRate - Annual interest rate as a percentage (e.g. 8.5 for 8.5%).
 * @returns {number} Monthly decimal interest rate (`annualRate / 1200`).
 */
export function calculateMonthlyRate(annualRate) {
  if (typeof annualRate !== 'number' || !Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError('Annual interest rate must be a finite non-negative number.');
  }

  return annualRate / 1200;
}

/**
 * Ensures a numeric input is a finite JavaScript number.
 *
 * @param {unknown} value - Value to check.
 * @param {string} label - Descriptive field name for error messages.
 * @returns {number} The validated finite number.
 */
function assertFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number.`);
  }

  return value;
}

/**
 * Calculates loan repayment details using the standard reducing-balance EMI formula:
 *
 *   EMI = [P × r × (1 + r)^n] / [(1 + r)^n - 1]
 *   where P = principal, r = annualRate / 1200, n = tenureMonths.
 *
 * For zero-interest loans (annualRate === 0), uses:
 *
 *   EMI = P / n
 *
 * Internally computes `(1 + r)^n - 1` via `Math.expm1(n * Math.log1p(r))` and
 * rearranges the ratio as `r * (1 + 1 / expm1(n * log1p(r)))` to prevent
 * catastrophic cancellation at very low positive interest rates and avoid
 * `Infinity / Infinity` overflow at extreme inputs.
 * No intermediate values are rounded.
 *
 * @param {object} params - Loan parameters.
 * @param {number} params.principal - Principal loan amount (must be > 0).
 * @param {number} params.annualRate - Annual interest rate in percent (must be >= 0).
 * @param {number} params.tenureMonths - Repayment tenure in whole months (must be an integer >= 1).
 * @returns {{
 *   monthlyEmi: number,
 *   totalPayment: number,
 *   totalInterest: number,
 *   principal: number,
 *   principalShare: number,
 *   interestShare: number
 * }} Unrounded loan calculation breakdown.
 */
export function calculateLoanDetails(params) {
  if (!params || typeof params !== 'object') {
    throw new TypeError('Loan parameters must be provided as an object.');
  }

  const principal = assertFiniteNumber(params.principal, 'Principal');
  const annualRate = assertFiniteNumber(params.annualRate, 'Annual interest rate');
  const tenureMonths = assertFiniteNumber(params.tenureMonths, 'Tenure in months');

  if (principal <= 0) {
    throw new RangeError('Principal must be greater than zero.');
  }

  if (annualRate < 0) {
    throw new RangeError('Annual interest rate cannot be negative.');
  }

  if (tenureMonths <= 0 || !Number.isInteger(tenureMonths)) {
    throw new RangeError('Tenure in months must be a positive whole number.');
  }

  let monthlyEmi;
  let totalPayment;
  let totalInterest;

  if (annualRate === 0) {
    monthlyEmi = principal / tenureMonths;
    totalPayment = principal;
    totalInterest = 0;
  } else {
    const monthlyRate = calculateMonthlyRate(annualRate);
    // Algebraically identical to [(1 + r)^n - 1], without cancellation near r = 0.
    const growthDelta = Math.expm1(tenureMonths * Math.log1p(monthlyRate));
    monthlyEmi = principal * monthlyRate * (1 + 1 / growthDelta);
    totalPayment = monthlyEmi * tenureMonths;
    totalInterest = Math.max(0, totalPayment - principal);
  }

  const principalShare = totalPayment > 0 ? (principal / totalPayment) * 100 : 0;
  const interestShare = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  const result = {
    monthlyEmi,
    totalPayment,
    totalInterest,
    principal,
    principalShare,
    interestShare,
  };

  for (const [key, value] of Object.entries(result)) {
    if (!Number.isFinite(value)) {
      throw new RangeError(`Calculated value for "${key}" is not finite.`);
    }
  }

  return result;
}
