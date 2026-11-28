import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { COMPANY_INFO, SERVICES, TESTIMONIALS } from '../data/services';
import { CalculatorsSuite } from '../components/CalculatorsSuite';
import { LeadForm } from '../components/LeadForm';

export function HomePage() {
  const [attachedCalc, setAttachedCalc] = useState('');
  const [suggestedService, setSuggestedService] = useState('Financial Planning');

  function handleApplyCalc(summary: string, service: string) {
    setAttachedCalc(summary);
    setSuggestedService(service);
    document.getElementById('consultation-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              20+ Years BFSI Expertise • Kalyan, Thane & Mumbai
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl lg:leading-[1.12]">
              Build a Secure & Stress-Free Financial Future—Starting Today.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Practical wealth creation, right-sized term & health insurance, and zero-jargon
              financial planning tailored for working professionals and families—backed by honest,
              lifelong claims support.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <a
                href="#consultation-form"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300"
              >
                Get Free Consultation <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/calculators"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Try SIP & Cover Calculators
              </Link>
              <a
                href={COMPANY_INFO.fundzBazarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                Start SIP on FundzBazar
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Why Families Trust Prisha Finserv
              </p>
              <div className="mt-4 space-y-4">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Guidance Over Selling',
                    desc: 'Need-based recommendations instead of pushing high-commission policies.',
                  },
                  {
                    icon: HeartHandshake,
                    title: 'Dedicated Claims Support',
                    desc: 'Beyond policies, we stand beside your family during hospitalization & claims.',
                  },
                  {
                    icon: TrendingUp,
                    title: 'Clear Goal Roadmaps',
                    desc: 'Structured SIPs, emergency reserves, and tax-efficient asset allocation.',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="rounded-lg bg-blue-500/25 p-2 text-blue-200">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">{item.title}</h2>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Our Solutions</p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Complete Protection & Wealth Advisory
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Explore All Services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {service.category}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.shortDesc}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                Learn more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Calculator Preview */}
      <section className="border-y border-slate-200 bg-slate-100/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Interactive Planning Tools
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Simulate Your Wealth, EMI & Life Cover
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Adjust the sliders to model your goals, then attach your calculation directly to a free
              advisor consultation.
            </p>
          </div>
          <CalculatorsSuite onApplyCalculation={handleApplyCalc} />
        </div>
      </section>

      {/* Mentor & Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Award className="h-4 w-4" /> Meet Your Chief Advisor
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">{COMPANY_INFO.founder}</h2>
            <p className="text-sm font-medium text-blue-700">{COMPANY_INFO.founderExperience}</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              With over two decades across leading Indian banks and insurers including{' '}
              <strong>HDFC Bank, Kotak Bank, Apollo Munich, CARE Health, and Star Health</strong>,
              Pannalal Yadav founded Prisha Finserv to give everyday families clear, conflict-free
              financial guidance.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Personalized plans for every budget
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Transparent policy & fund reviews
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Direct advisor access in Kalyan & Mumbai
              </li>
            </ul>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
            >
              Read full story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Users className="h-4 w-4" /> Client Voices
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">What Our Clients Say</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                  <p className="mt-3 text-xs font-bold text-slate-900">
                    {t.name} <span className="font-normal text-slate-500">— {t.location}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Form Section */}
      <section id="consultation-form" className="bg-slate-900 py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="text-white lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Start Your Journey
            </p>
            <h2 className="mt-2 text-3xl font-extrabold">Ready for a Clear Financial Plan?</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Whether you want to start your first ₹2,000 SIP, review your existing family health
              insurance, or build a retirement roadmap, send us a quick inquiry and we will guide you
              step-by-step.
            </p>
            <div className="mt-6 space-y-2 text-sm text-slate-300">
              <p>
                <strong className="text-white">Office:</strong> {COMPANY_INFO.address}
              </p>
              <p>
                <strong className="text-white">Phone / WhatsApp:</strong> {COMPANY_INFO.phoneDisplay}
              </p>
              <p>
                <strong className="text-white">Email:</strong> {COMPANY_INFO.email}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LeadForm defaultCategory={suggestedService} calculatorSnapshot={attachedCalc} />
          </div>
        </div>
      </section>
    </div>
  );
}
