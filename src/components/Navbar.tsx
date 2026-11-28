import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShieldCheck, ChevronDown } from 'lucide-react';
import { COMPANY_INFO, SERVICES } from '../data/services';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-blue-700' : 'text-slate-700 hover:text-blue-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              {COMPANY_INFO.name}
            </span>
            <span className="block text-[11px] font-medium text-blue-700">
              {COMPANY_INFO.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <Link
              to="/services"
              className="flex items-center gap-1 text-sm font-medium text-slate-700 transition-colors hover:text-blue-700"
            >
              Services <ChevronDown className="h-4 w-4" />
            </Link>
            {servicesOpen && (
              <div className="absolute left-0 top-full w-64 pt-2">
                <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  {SERVICES.map((s) => (
                    <Link
                      key={s.slug}
                      to={`/services/${s.slug}`}
                      onClick={() => setServicesOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {s.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/calculators" className={navLinkClass}>
            Calculators
          </NavLink>
          <NavLink to="/become-advisor" className={navLinkClass}>
            Become an Advisor
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/admin"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Advisor Portal
          </Link>
          <Link
            to="/contact"
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            Get Free Consultation
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-800">
              Home
            </Link>
            <Link to="/services" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-800">
              Services
            </Link>
            <Link to="/calculators" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-800">
              Financial Calculators
            </Link>
            <Link to="/become-advisor" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-800">
              Become an Advisor
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-800">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-800">
              Contact Us
            </Link>
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-600">
              Advisor Portal (Admin)
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-lg bg-blue-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Get Free Consultation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
