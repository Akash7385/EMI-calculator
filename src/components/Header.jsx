import { memo } from 'react';
import { RotateCcw } from 'lucide-react';
import brandLogo from '../assets/credit-samadhaan-logo.avif';

const Header = ({ onReset, isDefault }) => {
  return (
    <>
      <header className="cs-navbar">
        <nav className="container-xl cs-navbar-inner" aria-label="Calculator navigation">
          <div className="cs-brand-group">
            <img
              src={brandLogo}
              alt="Credit Samadhaan — We Fix Credit Score"
              className="cs-logo"
              width="136"
              height="44"
            />
            <span className="cs-brand-divider d-none d-sm-inline-block" aria-hidden="true" />
            <span className="cs-brand-label d-none d-sm-inline-block">Financial Tools</span>
          </div>

          <button
            type="button"
            className="btn cs-reset-btn rounded-pill"
            onClick={onReset}
            aria-label={
              isDefault
                ? 'Reset loan calculator to default values'
                : 'Reset Defaults — restore loan calculator inputs'
            }
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>Reset{isDefault ? '' : ' Defaults'}</span>
          </button>
        </nav>
      </header>

      <section className="cs-hero" aria-labelledby="calculator-hero-title">
        <div className="container-xl cs-hero-inner">
          <div className="cs-hero-badge">
            <span className="cs-hero-dot" aria-hidden="true" />
            <span>Free Financial Tool · Reducing-Balance Method</span>
          </div>
          <h1 id="calculator-hero-title" className="cs-hero-title">
            Loan <span className="cs-hero-accent">EMI Calculator</span>
          </h1>
          <p className="cs-hero-subtitle">
            Plan your borrowing with confidence. Estimate your monthly EMI, total interest payable,
            and principal-to-interest breakdown in real time.
          </p>
        </div>
      </section>
    </>
  );
};

export default memo(Header);
