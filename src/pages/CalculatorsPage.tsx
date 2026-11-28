import { useState } from 'react';
import { CalculatorsSuite } from '../components/CalculatorsSuite';
import { LeadForm } from '../components/LeadForm';

export function CalculatorsPage() {
  const [attachedCalc, setAttachedCalc] = useState('');
  const [suggestedService, setSuggestedService] = useState('Mutual Funds');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Financial Calculators
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Plan SIP Wealth, Loan EMIs & Term Protection
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Use these interactive estimators to explore your numbers, then attach the result to request
          a personalized strategy from our advisor.
        </p>
      </div>

      <div className="mt-8">
        <CalculatorsSuite
          onApplyCalculation={(summary, service) => {
            setAttachedCalc(summary);
            setSuggestedService(service);
            document.getElementById('calc-lead-form')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      </div>

      <div id="calc-lead-form" className="mt-12 max-w-3xl">
        <LeadForm
          defaultCategory={suggestedService}
          calculatorSnapshot={attachedCalc}
          title="Turn This Calculation Into an Action Plan"
        />
      </div>
    </div>
  );
}
