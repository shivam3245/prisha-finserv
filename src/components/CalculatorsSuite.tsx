import { useMemo, useState } from 'react';
import { TrendingUp, Calculator, Shield, ArrowRight } from 'lucide-react';

type CalcTab = 'sip' | 'emi' | 'term';

interface CalculatorsSuiteProps {
  onApplyCalculation?: (summary: string, suggestedService: string) => void;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function CalculatorsSuite({ onApplyCalculation }: CalculatorsSuiteProps) {
  const [tab, setTab] = useState<CalcTab>('sip');

  // SIP state
  const [monthlySip, setMonthlySip] = useState(10000);
  const [sipYears, setSipYears] = useState(15);
  const [sipRate, setSipRate] = useState(12);

  // EMI state
  const [loanAmount, setLoanAmount] = useState(3500000);
  const [loanYears, setLoanYears] = useState(20);
  const [loanRate, setLoanRate] = useState(8.75);

  // Term Cover state
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [yearsToRetire, setYearsToRetire] = useState(25);
  const [existingLiabilities, setExistingLiabilities] = useState(2000000);
  const [existingSavings, setExistingSavings] = useState(500000);

  const sipResult = useMemo(() => {
    const months = sipYears * 12;
    const r = sipRate / 12 / 100;
    const invested = monthlySip * months;
    const futureValue =
      r === 0 ? invested : monthlySip * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    const gains = Math.max(0, futureValue - invested);
    const investedPct = futureValue > 0 ? Math.round((invested / futureValue) * 100) : 50;
    return { invested, futureValue, gains, investedPct };
  }, [monthlySip, sipYears, sipRate]);

  const emiResult = useMemo(() => {
    const months = loanYears * 12;
    const r = loanRate / 12 / 100;
    const emi =
      r === 0
        ? loanAmount / months
        : (loanAmount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const totalPayable = emi * months;
    const totalInterest = Math.max(0, totalPayable - loanAmount);
    const principalPct = totalPayable > 0 ? Math.round((loanAmount / totalPayable) * 100) : 50;
    return { emi, totalPayable, totalInterest, principalPct };
  }, [loanAmount, loanYears, loanRate]);

  const termResult = useMemo(() => {
    const incomeReplacement = annualIncome * Math.min(yearsToRetire, 15);
    const recommendedCover = Math.max(5000000, incomeReplacement + existingLiabilities - existingSavings);
    return { incomeReplacement, recommendedCover };
  }, [annualIncome, yearsToRetire, existingLiabilities, existingSavings]);

  function handleAttach() {
    if (!onApplyCalculation) return;
    if (tab === 'sip') {
      onApplyCalculation(
        `SIP: ${formatINR(monthlySip)}/mo for ${sipYears} yrs @ ${sipRate}% -> Est. Corpus ${formatINR(
          sipResult.futureValue
        )}`,
        'Mutual Funds'
      );
    } else if (tab === 'emi') {
      onApplyCalculation(
        `Loan EMI: ${formatINR(loanAmount)} for ${loanYears} yrs @ ${loanRate}% -> Monthly EMI ${formatINR(
          emiResult.emi
        )}`,
        'Financial Planning'
      );
    } else {
      onApplyCalculation(
        `Term Cover Estimate: Income ${formatINR(annualIncome)}/yr -> Recommended Cover ${formatINR(
          termResult.recommendedCover
        )}`,
        'Life Insurance'
      );
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => setTab('sip')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'sip' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <TrendingUp className="h-4 w-4" /> SIP Wealth Calculator
        </button>
        <button
          type="button"
          onClick={() => setTab('emi')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'emi' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Calculator className="h-4 w-4" /> Loan EMI Calculator
        </button>
        <button
          type="button"
          onClick={() => setTab('term')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'term' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Shield className="h-4 w-4" /> Term Cover Estimator
        </button>
      </div>

      {tab === 'sip' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Monthly SIP Investment</span>
                <span className="font-bold text-blue-700">{formatINR(monthlySip)}</span>
              </div>
              <input
                type="range"
                min={1000}
                max={100000}
                step={1000}
                value={monthlySip}
                onChange={(e) => setMonthlySip(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Investment Duration</span>
                <span className="font-bold text-blue-700">{sipYears} Years</span>
              </div>
              <input
                type="range"
                min={1}
                max={35}
                step={1}
                value={sipYears}
                onChange={(e) => setSipYears(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Expected Annual Return</span>
                <span className="font-bold text-blue-700">{sipRate}% p.a.</span>
              </div>
              <input
                type="range"
                min={6}
                max={18}
                step={0.5}
                value={sipRate}
                onChange={(e) => setSipRate(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Projected Maturity Value
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {formatINR(sipResult.futureValue)}
              </p>

              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-emerald-500">
                <div
                  className="h-full bg-blue-600 transition-all"
                  style={{ width: `${sipResult.investedPct}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-600" />{' '}
                  <span className="text-slate-600">Invested Amount</span>
                  <p className="font-bold text-slate-900">{formatINR(sipResult.invested)}</p>
                </div>
                <div>
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />{' '}
                  <span className="text-slate-600">Est. Wealth Gains</span>
                  <p className="font-bold text-emerald-700">{formatINR(sipResult.gains)}</p>
                </div>
              </div>
            </div>

            {onApplyCalculation && (
              <button
                type="button"
                onClick={handleAttach}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Plan This SIP With Prisha Finserv <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'emi' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Loan Amount</span>
                <span className="font-bold text-blue-700">{formatINR(loanAmount)}</span>
              </div>
              <input
                type="range"
                min={200000}
                max={20000000}
                step={100000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Tenure</span>
                <span className="font-bold text-blue-700">{loanYears} Years</span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={loanYears}
                onChange={(e) => setLoanYears(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Interest Rate</span>
                <span className="font-bold text-blue-700">{loanRate}% p.a.</span>
              </div>
              <input
                type="range"
                min={6.5}
                max={16}
                step={0.25}
                value={loanRate}
                onChange={(e) => setLoanRate(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Monthly EMI
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {formatINR(emiResult.emi)}
              </p>

              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-amber-500">
                <div
                  className="h-full bg-blue-600 transition-all"
                  style={{ width: `${emiResult.principalPct}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-600" />{' '}
                  <span className="text-slate-600">Principal</span>
                  <p className="font-bold text-slate-900">{formatINR(loanAmount)}</p>
                </div>
                <div>
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />{' '}
                  <span className="text-slate-600">Total Interest</span>
                  <p className="font-bold text-amber-700">{formatINR(emiResult.totalInterest)}</p>
                </div>
              </div>
            </div>

            {onApplyCalculation && (
              <button
                type="button"
                onClick={handleAttach}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Optimize My Loan & Cashflow <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'term' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Annual Income</span>
                <span className="font-bold text-blue-700">{formatINR(annualIncome)}</span>
              </div>
              <input
                type="range"
                min={300000}
                max={6000000}
                step={100000}
                value={annualIncome}
                onChange={(e) => setAnnualIncome(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Working Years Remaining</span>
                <span className="font-bold text-blue-700">{yearsToRetire} Years</span>
              </div>
              <input
                type="range"
                min={5}
                max={35}
                step={1}
                value={yearsToRetire}
                onChange={(e) => setYearsToRetire(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Active Loans / Liabilities</span>
                <span className="font-bold text-blue-700">{formatINR(existingLiabilities)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={20000000}
                step={250000}
                value={existingLiabilities}
                onChange={(e) => setExistingLiabilities(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium">
                <span>Existing Liquid Savings / Cover</span>
                <span className="font-bold text-blue-700">{formatINR(existingSavings)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10000000}
                step={250000}
                value={existingSavings}
                onChange={(e) => setExistingSavings(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recommended Term Insurance Cover
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                {formatINR(termResult.recommendedCover)}
              </p>
              <p className="mt-3 text-sm text-slate-600">
                Calculated using 10–15x income replacement ({formatINR(termResult.incomeReplacement)})
                plus outstanding liabilities minus current liquid assets.
              </p>
            </div>

            {onApplyCalculation && (
              <button
                type="button"
                onClick={handleAttach}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Get Term Plan Quotes for This Cover <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
