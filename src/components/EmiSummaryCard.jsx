import { memo } from 'react';
import { IndianRupee, Sparkles } from 'lucide-react';
import { formatDuration, formatINR, formatPercentage } from '../utils/formatters.js';

const EmiSummaryCard = ({ loanDetails, annualRate, tenureMonths, isValid }) => {
  const isZeroInterest = isValid && annualRate === 0;

  return (
    <section
      className="cs-emi-card"
      aria-labelledby="emi-summary-heading"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="cs-emi-card-top">
        <div className="d-flex align-items-center gap-2">
          <span className="cs-emi-icon-pill" aria-hidden="true">
            <IndianRupee size={18} />
          </span>
          <h2 id="emi-summary-heading" className="cs-emi-eyebrow mb-0">
            Monthly EMI
          </h2>
        </div>

        {isZeroInterest && (
          <span className="cs-zero-rate-badge">
            <Sparkles size={13} aria-hidden="true" />
            <span>0% Interest</span>
          </span>
        )}
      </div>

      <div className="cs-emi-value-wrap">
        <p className="cs-emi-amount mb-0">
          {loanDetails ? formatINR(loanDetails.monthlyEmi) : '—'}
        </p>
        <p className="cs-emi-caption mb-0">
          {loanDetails
            ? `Estimated monthly payment over ${formatDuration(tenureMonths)} (${tenureMonths} ${
                tenureMonths === 1 ? 'month' : 'months'
              }) at ${formatPercentage(annualRate)} p.a.`
            : 'Enter valid loan details on the left to calculate your monthly EMI.'}
        </p>
      </div>
    </section>
  );
};

export default memo(EmiSummaryCard);
