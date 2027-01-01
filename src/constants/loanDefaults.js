/**
 * Approved loan input bounds and default values.
 * Shared across UI controls, sliders, and validation logic.
 */
export const LOAN_LIMITS = {
  principal: {
    min: 10000,
    max: 10000000,
    step: 10000,
    defaultValue: 500000,
  },
  annualRate: {
    min: 0,
    max: 30,
    step: 0.1,
    defaultValue: 8.5,
  },
  tenureMonths: {
    min: 1,
    max: 360,
    step: 1,
    defaultValue: 60,
  },
};

export const DEFAULT_LOAN_INPUTS = {
  principal: LOAN_LIMITS.principal.defaultValue,
  annualRate: LOAN_LIMITS.annualRate.defaultValue,
  tenureMonths: LOAN_LIMITS.tenureMonths.defaultValue,
};
