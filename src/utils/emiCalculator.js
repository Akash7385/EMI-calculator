
export function calculateMonthlyRate(annualRate) {
  if (typeof annualRate !== 'number' || !Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError('Annual interest rate must be a finite non-negative number.');
  }

  return annualRate / 1200;
}

function assertFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number.`);
  }

  return value;
}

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
