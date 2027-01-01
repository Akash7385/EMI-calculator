# Loan EMI Calculator

A responsive and interactive Loan EMI Calculator built using React.js and Vite for the Credit Samadhaan technical assessment.

The application helps users estimate their monthly loan installments (EMI), total interest payable, and total repayment amount using the reducing-balance interest method.

## Features

- **Loan Amount:** Enter the desired loan amount using a numeric input or interactive slider.
- **Interest Rate:** Set the annual interest rate with decimal precision.
- **Loan Tenure:** Select the repayment duration in months.
- **Real-Time Calculations:** Automatically calculate EMI and repayment details whenever valid inputs change.
- **Payment Breakdown:** Visualize the proportion of principal and total interest using a horizontal breakdown bar.
- **Input Validation:** Display clear validation messages for empty, invalid and out-of-range inputs.
- **Zero-Interest Support:** Correctly calculate EMI for loans with 0% interest.
- **Indian Currency Formatting:** Display financial values in INR using the Indian numbering system.
- **Reset Functionality:** Restore all calculator inputs to their default values.
- **Responsive UI:** Designed to adapt to desktop, tablet and mobile screens.
- **Accessible Controls:** Includes semantic labels, keyboard-friendly inputs and accessible validation feedback.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| JavaScript (ES6+) | Application logic |
| Bootstrap 5 | Responsive layout |
| Custom CSS | UI styling and interactions |
| Lucide React | Icons |
| Node.js Test Runner | Automated unit testing |

## Financial Calculation Method

The calculator uses the standard reducing-balance EMI formula.

**EMI Formula:**

EMI = [P × r × (1 + r)^n] / [(1 + r)^n - 1]

Where:

- P = Principal loan amount
- r = Monthly interest rate (Annual interest rate / 1200)
- n = Total number of monthly installments

**Zero-Interest Calculation:**

When the annual interest rate is 0%, the calculator uses:

EMI = Principal / Tenure in Months

**Total Repayment:**

Total Repayment = Monthly EMI × Total Number of Months

**Total Interest:**

Total Interest = Total Repayment - Principal Amount

Calculations retain full floating-point precision internally. Values are formatted to two decimal places for display.

## Default Configuration

| Parameter | Default Value | Allowed Range |
|---|---:|---:|
| Loan Amount | ₹5,00,000 | ₹10,000 – ₹1,00,00,000 |
| Annual Interest Rate | 8.5% | 0% – 30% |
| Loan Tenure | 60 Months | 1 – 360 Months |

## Project Structure

```text
EMI-calculator/
│
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── LoanInputControl.jsx
│   │   ├── EmiSummaryCard.jsx
│   │   ├── BreakdownCard.jsx
│   │   └── Footer.jsx
│   │
│   ├── constants/
│   │   └── loanDefaults.js
│   │
│   ├── utils/
│   │   ├── emiCalculator.js
│   │   ├── formatters.js
│   │   └── validation.js
│   │
│   ├── styles/
│   │   └── custom.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── tests/
│   ├── emiCalculator.test.js
│   ├── formatters.test.js
│   └── validation.test.js
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## Installation and Setup

**1. Clone the repository**

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

**2. Navigate to the project directory**

```bash
cd EMI-calculator
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Testing

The project uses Node.js's built-in test runner (`node:test`) and strict assertions.

Run automated tests:

```bash
npm test
```

The test suite covers:

- Standard reducing-balance EMI calculations.
- Zero-interest calculations.
- Decimal interest rates.
- Maximum supported loan limits.
- Invalid and non-finite input handling.
- Currency and duration formatting.
- Input validation boundaries.

## Production Build

To generate an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

**Built with React.js, JavaScript and Vite.**
