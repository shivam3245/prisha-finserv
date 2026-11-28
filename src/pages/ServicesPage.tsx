import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import { SERVICES } from '../data/services';
import { LeadForm } from '../components/LeadForm';

export function ServicesPage() {
  const { slug } = useParams();
  const activeService = slug ? SERVICES.find((s) => s.slug === slug) : undefined;

  if (slug && activeService) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> All Services
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-md bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
              {activeService.category}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {activeService.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{activeService.overview}</p>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">What You Get</h2>
              <ul className="mt-4 space-y-3">
                {activeService.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                <strong>Ideal For:</strong> {activeService.idealFor}
              </p>

              {activeService.externalAction && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-sm font-semibold text-emerald-950">
                    {activeService.externalAction.note}
                  </p>
                  <a
                    href={activeService.externalAction.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    {activeService.externalAction.label} <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <LeadForm
              defaultCategory={activeService.category}
              title={`Inquire About ${activeService.title}`}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Services</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Financial Solutions Built Around Your Family Goals
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Select any service below to explore coverage details, benefits, and request a tailored quote.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service) => (
          <div
            key={service.slug}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div>
              <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                {service.category}
              </span>
              <h2 className="mt-3 text-xl font-bold text-slate-900">{service.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{service.shortDesc}</p>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                {service.highlights.slice(0, 3).map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={`/services/${service.slug}`}
              className="mt-6 block rounded-lg bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              View Details & Request Quote
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
