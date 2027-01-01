import { memo } from 'react';
import { Info } from 'lucide-react';
import { formatINR, formatPercentage } from '../utils/formatters.js';

const BreakdownCard = ({ loanDetails }) => {
  const principalWidth = loanDetails ? Math.max(0, Math.min(100, loanDetails.principalShare)) : 0;
  const interestWidth = loanDetails ? Math.max(0, Math.min(100, loanDetails.interestShare)) : 0;

  const barAriaLabel = loanDetails
    ? `Repayment split: ${formatPercentage(loanDetails.principalShare)} principal and ${formatPercentage(
        loanDetails.interestShare
      )} interest.`
    : 'Repayment split unavailable until valid loan details are entered.';

  return (
    <section className="cs-card cs-breakdown-card" aria-labelledby="breakdown-heading">
      <div className="cs-card-header-row">
        <h2 id="breakdown-heading" className="cs-section-title mb-0">
          Payment Breakdown
        </h2>
        <span className="cs-section-tag">Principal vs. Interest</span>
      </div>

      <div className="cs-breakdown-bar-section">
        <div className="cs-breakdown-bar" role="img" aria-label={barAriaLabel}>
          <span
            className="cs-bar-segment cs-bar-principal"
            style={{ width: `${principalWidth}%` }}
          />
          <span
            className="cs-bar-segment cs-bar-interest"
            style={{ width: `${interestWidth}%` }}
          />
        </div>

        <div className="cs-bar-legend">
          <div className="cs-legend-item">
            <span className="cs-dot cs-dot-principal" aria-hidden="true" />
            <span className="cs-legend-label">Principal</span>
            <span className="cs-legend-share">
              {loanDetails ? formatPercentage(loanDetails.principalShare) : '—'}
            </span>
          </div>
          <div className="cs-legend-item">
            <span className="cs-dot cs-dot-interest" aria-hidden="true" />
            <span className="cs-legend-label">Interest</span>
            <span className="cs-legend-share">
              {loanDetails ? formatPercentage(loanDetails.interestShare) : '—'}
            </span>
          </div>
        </div>
      </div>

      <dl className="cs-metrics-list mb-0">
        <div className="cs-metric-row">
          <dt className="cs-metric-label">
            <span className="cs-dot cs-dot-principal" aria-hidden="true" />
            <span>Principal Amount</span>
          </dt>
          <dd className="cs-metric-value mb-0">
            {loanDetails ? formatINR(loanDetails.principal) : '—'}
          </dd>
        </div>

        <div className="cs-metric-row">
          <dt className="cs-metric-label">
            <span className="cs-dot cs-dot-interest" aria-hidden="true" />
            <span>Total Interest</span>
          </dt>
          <dd className="cs-metric-value mb-0">
            {loanDetails ? formatINR(loanDetails.totalInterest) : '—'}
          </dd>
        </div>

        <div className="cs-metric-row cs-metric-total">
          <dt className="cs-metric-label fw-semibold">Total Repayment Amount</dt>
          <dd className="cs-metric-value cs-metric-total-value mb-0">
            {loanDetails ? formatINR(loanDetails.totalPayment) : '—'}
          </dd>
        </div>
      </dl>

      <p className="cs-method-note mb-0">
        <Info size={14} aria-hidden="true" className="flex-shrink-0" />
        <span>Interest calculated using the reducing-balance method.</span>
      </p>
    </section>
  );
};

export default memo(BreakdownCard);
