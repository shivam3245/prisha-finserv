import { Link } from 'react-router-dom';
import { Award, Building2, CheckCircle2, HeartHandshake, Shield } from 'lucide-react';
import { COMPANY_INFO } from '../data/services';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">About Us</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Built on Two Decades of Hands-On Banking & Insurance Experience
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Established in {COMPANY_INFO.established}, {COMPANY_INFO.name} was created with one
          conviction: Indian families deserve honest, structured financial advice—not confusing
          jargon or mis-sold policies.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Award className="h-4 w-4" /> Founder & Chief Financial Mentor
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">{COMPANY_INFO.founder}</h2>
          <p className="text-sm font-medium text-blue-700">{COMPANY_INFO.founderExperience}</p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Over a 20+ year career across respected financial institutions—including{' '}
            <strong>HDFC Bank, Kotak Bank, Apollo Munich, CARE Health, and Star Health</strong>—Pannalal
            Yadav has worked closely with thousands of families on wealth building, protection planning,
            and critical medical claims.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <Building2 className="h-5 w-5 text-blue-700" />
              <h3 className="mt-2 text-sm font-bold text-slate-900">Banking & Wealth Roots</h3>
              <p className="mt-1 text-xs text-slate-600">
                Deep practical grounding in retail banking, fixed income, and goal-oriented mutual funds.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <HeartHandshake className="h-5 w-5 text-blue-700" />
              <h3 className="mt-2 text-sm font-bold text-slate-900">Claims-First Mindset</h3>
              <p className="mt-1 text-xs text-slate-600">
                Policies are chosen for how reliably they pay out during real emergencies, not hype.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-7 text-white lg:col-span-5">
          <Shield className="h-7 w-7 text-amber-300" />
          <h2 className="mt-3 text-xl font-bold">Our 4 Core Promises</h2>
          <ul className="mt-5 space-y-4 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                <strong className="text-white">Trusted Guidance, Not Just Selling:</strong> Every
                recommendation starts with your cashflow and liabilities.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                <strong className="text-white">Personalized Family Roadmaps:</strong> Tailored to
                education, home ownership, and retirement milestones.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                <strong className="text-white">Zero Compromise on Claims:</strong> Hands-on support
                from documentation to settlement.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                <strong className="text-white">Continuous Reviews:</strong> Annual check-ins to keep
                your investments aligned as life evolves.
              </span>
            </li>
          </ul>

          <Link
            to="/contact"
            className="mt-7 block rounded-xl bg-amber-400 px-4 py-3 text-center text-sm font-bold text-slate-950 transition hover:bg-amber-300"
          >
            Book a 1-on-1 Review Call
          </Link>
        </div>
      </div>
    </div>
  );
}
