import { Calculator } from 'lucide-react';

function App() {
  return (
    <main className="container py-5">
      <div className="card shadow-sm border-0 p-4 text-center">
        <div className="d-inline-flex align-items-center justify-content-center gap-2 mb-2 text-primary">
          <Calculator size={24} aria-hidden="true" />
          <h1 className="h4 mb-0 fw-semibold">Loan EMI Calculator</h1>
        </div>
        <p className="text-muted mb-0">
          Phase 1 project setup complete. Calculator UI will be implemented in the next phase.
        </p>
      </div>
    </main>
  );
}

export default App;
