import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/services';
import { LeadForm } from '../components/LeadForm';

export function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Contact Us</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Let’s Plan Your Family’s Financial Security
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Reach out by phone, WhatsApp, or submit the form below for a callback at your convenience.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Office & Direct Contact</h2>
            <ul className="mt-5 space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                <div>
                  <p className="font-semibold text-slate-900">Office Address</p>
                  <p className="text-slate-600">{COMPANY_INFO.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                <div>
                  <p className="font-semibold text-slate-900">Phone</p>
                  <a href={`tel:+${COMPANY_INFO.phoneRaw}`} className="text-blue-700 hover:underline">
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                <div>
                  <p className="font-semibold text-slate-900">Email</p>
                  <a href={`mailto:${COMPANY_INFO.email}`} className="text-blue-700 hover:underline">
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </li>
            </ul>

            <a
              href={`https://wa.me/${COMPANY_INFO.phoneRaw}?text=Hi%20Prisha%20Finserv%2C%20I%20would%20like%20a%20consultation.`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" /> Message Directly on WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadForm />
        </div>
      </div>
    </div>
  );
}
