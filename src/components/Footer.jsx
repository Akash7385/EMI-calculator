import { memo } from 'react';
import { ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="cs-footer">
      <div className="container-xl cs-footer-inner">
        <div className="cs-disclaimer">
          <ShieldCheck size={16} aria-hidden="true" className="cs-disclaimer-icon flex-shrink-0" />
          <p className="mb-0">
            Calculations are indicative and based on the reducing-balance EMI method. Actual loan
            terms may vary depending on the lender.
          </p>
        </div>
        <p className="cs-footer-brand mb-0">Credit Samadhaan · Loan EMI Calculator</p>
      </div>
    </footer>
  );
};

export default memo(Footer);
