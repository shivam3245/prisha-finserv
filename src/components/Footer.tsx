import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO, SERVICES } from '../data/services';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2 text-white">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
            <span className="text-lg font-bold">{COMPANY_INFO.name}</span>
          </div>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-blue-400">
            {COMPANY_INFO.tagline}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Personalized mutual fund advisory, life & health insurance protection, fixed income solutions,
            and structured financial planning across Mumbai, Kalyan, and Thane.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <Link to={`/services/${service.slug}`} className="transition hover:text-white">
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/calculators" className="transition hover:text-white">
                SIP & Financial Calculators
              </Link>
            </li>
            <li>
              <Link to="/become-advisor" className="transition hover:text-white">
                Become a POSP / Life Advisor
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition hover:text-white">
                About Pannalal Yadav
              </Link>
            </li>
            <li>
              <a
                href={COMPANY_INFO.fundzBazarUrl}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-white"
              >
                Open FundzBazar Account
              </a>
            </li>
            <li>
              <Link to="/admin" className="transition hover:text-white">
                Advisor CRM Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
          <ul className="mt-3 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>{COMPANY_INFO.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-blue-400" />
              <a href={`tel:+${COMPANY_INFO.phoneRaw}`} className="hover:text-white">
                {COMPANY_INFO.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-blue-400" />
              <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-white">
                {COMPANY_INFO.email}
              </a>
            </li>
          </ul>
          <a
            href={`https://wa.me/${COMPANY_INFO.phoneRaw}?text=Hi%20Prisha%20Finserv%2C%20I%20would%20like%20to%20discuss%20financial%20planning.`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved. Mutual fund investments are subject to market risks.
      </div>
    </footer>
  );
}
