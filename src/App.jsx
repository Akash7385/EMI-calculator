import { useCallback, useMemo, useState } from 'react';
import { CalendarClock, IndianRupee, Percent } from 'lucide-react';
import { DEFAULT_LOAN_INPUTS, LOAN_LIMITS } from './constants/loanDefaults.js';
import { calculateLoanDetails } from './utils/emiCalculator.js';
import { formatDuration, formatINR } from './utils/formatters.js';
import { validateLoanInputs } from './utils/validation.js';
import Header from './components/Header.jsx';
import LoanInputControl from './components/LoanInputControl.jsx';
import EmiSummaryCard from './components/EmiSummaryCard.jsx';
import BreakdownCard from './components/BreakdownCard.jsx';
import Footer from './components/Footer.jsx';

const INITIAL_RAW_INPUTS = {
  principal: String(DEFAULT_LOAN_INPUTS.principal),
  annualRate: String(DEFAULT_LOAN_INPUTS.annualRate),
  tenureMonths: String(DEFAULT_LOAN_INPUTS.tenureMonths),
};

const App = () => {
  const [inputs, setInputs] = useState(DEFAULT_LOAN_INPUTS);
  const [rawInputs, setRawInputs] = useState(INITIAL_RAW_INPUTS);

  const validation = useMemo(() => validateLoanInputs(rawInputs), [rawInputs]);

  const loanDetails = useMemo(() => {
    if (!validation.isValid) {
      return null;
    }

    return calculateLoanDetails({
      principal: Number(rawInputs.principal.trim()),
      annualRate: Number(rawInputs.annualRate.trim()),
      tenureMonths: Number(rawInputs.tenureMonths.trim()),
    });
  }, [rawInputs, validation.isValid]);

  const handleTextChange = useCallback((fieldKey, nextRawValue) => {
    setRawInputs((prev) => ({ ...prev, [fieldKey]: nextRawValue }));

    const fieldValidation = validateLoanInputs({
      ...DEFAULT_LOAN_INPUTS,
      [fieldKey]: nextRawValue,
    });

    if (fieldValidation.errors[fieldKey] === null) {
      const numericValue = Number(nextRawValue.trim());
      setInputs((prev) =>
        prev[fieldKey] === numericValue ? prev : { ...prev, [fieldKey]: numericValue }
      );
    }
  }, []);

  const handleSliderChange = useCallback((fieldKey, nextSliderValue) => {
    const numericValue = Number(nextSliderValue);
    if (!Number.isFinite(numericValue)) {
      return;
    }

    setInputs((prev) =>
      prev[fieldKey] === numericValue ? prev : { ...prev, [fieldKey]: numericValue }
    );
    setRawInputs((prev) => ({ ...prev, [fieldKey]: String(numericValue) }));
  }, []);

  const handleReset = useCallback(() => {
    setInputs(DEFAULT_LOAN_INPUTS);
    setRawInputs(INITIAL_RAW_INPUTS);
  }, []);

  const isDefault =
    rawInputs.principal === INITIAL_RAW_INPUTS.principal &&
    rawInputs.annualRate === INITIAL_RAW_INPUTS.annualRate &&
    rawInputs.tenureMonths === INITIAL_RAW_INPUTS.tenureMonths;

  const principalHelper = validation.errors.principal
    ? 'Accepted range: ₹10,000 to ₹1,00,00,000'
    : `Selected amount: ${formatINR(inputs.principal, { maximumFractionDigits: 0 })}`;

  const rateHelper =
    !validation.errors.annualRate && inputs.annualRate === 0
      ? 'Zero-interest loan — EMI equals Principal ÷ Tenure'
      : 'Range: 0% to 30% per annum (decimals allowed)';

  const tenureHelper = validation.errors.tenureMonths
    ? 'Enter a whole number between 1 and 360 months'
    : `Duration: ${formatDuration(inputs.tenureMonths)}`;

  return (
    <div className="cs-app-shell">
      <Header onReset={handleReset} isDefault={isDefault} />

      <main className="cs-main">
        <div className="container-xl">
          <div className="row g-4 align-items-start">
            <div className="col-12 col-lg-7">
              <section className="cs-card cs-controls-card" aria-labelledby="loan-inputs-heading">
                <div className="cs-card-header-row">
                  <h2 id="loan-inputs-heading" className="cs-section-title mb-0">
                    Loan Details
                  </h2>
                  <span className="cs-section-tag">Adjust values or drag sliders</span>
                </div>

                <div className="cs-controls-stack">
                  <LoanInputControl
                    id="loan-amount"
                    fieldKey="principal"
                    label="Loan Amount"
                    icon={IndianRupee}
                    rawValue={rawInputs.principal}
                    sliderValue={inputs.principal}
                    min={LOAN_LIMITS.principal.min}
                    max={LOAN_LIMITS.principal.max}
                    step={LOAN_LIMITS.principal.step}
                    prefix="₹"
                    inputMode="decimal"
                    useIndianGrouping
                    helperText={principalHelper}
                    error={validation.errors.principal}
                    minLabel="₹10,000"
                    maxLabel="₹1,00,00,000"
                    onTextChange={handleTextChange}
                    onSliderChange={handleSliderChange}
                  />

                  <LoanInputControl
                    id="interest-rate"
                    fieldKey="annualRate"
                    label="Annual Interest Rate"
                    icon={Percent}
                    rawValue={rawInputs.annualRate}
                    sliderValue={inputs.annualRate}
                    min={LOAN_LIMITS.annualRate.min}
                    max={LOAN_LIMITS.annualRate.max}
                    step={LOAN_LIMITS.annualRate.step}
                    suffix="%"
                    inputMode="decimal"
                    helperText={rateHelper}
                    error={validation.errors.annualRate}
                    minLabel="0%"
                    maxLabel="30%"
                    onTextChange={handleTextChange}
                    onSliderChange={handleSliderChange}
                  />

                  <LoanInputControl
                    id="loan-tenure"
                    fieldKey="tenureMonths"
                    label="Loan Tenure"
                    icon={CalendarClock}
                    rawValue={rawInputs.tenureMonths}
                    sliderValue={inputs.tenureMonths}
                    min={LOAN_LIMITS.tenureMonths.min}
                    max={LOAN_LIMITS.tenureMonths.max}
                    step={LOAN_LIMITS.tenureMonths.step}
                    suffix="Months"
                    inputMode="numeric"
                    helperText={tenureHelper}
                    error={validation.errors.tenureMonths}
                    minLabel="1 Month"
                    maxLabel="360 Months"
                    onTextChange={handleTextChange}
                    onSliderChange={handleSliderChange}
                  />
                </div>
              </section>
            </div>

            <div className="col-12 col-lg-5">
              <div className="cs-results-stack">
                <EmiSummaryCard
                  loanDetails={loanDetails}
                  annualRate={inputs.annualRate}
                  tenureMonths={inputs.tenureMonths}
                  isValid={validation.isValid}
                />
                <BreakdownCard loanDetails={loanDetails} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default App;
