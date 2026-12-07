import React, { useState } from 'react';
import { Compass, Menu, X } from 'lucide-react';
import { PageRoute, SiteSettingsData } from '../../types';

export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#102A43" />
      <path
        d="M18 7L28 27H23.2L18 16.2L12.8 27H8L18 7Z"
        fill="#FFFFFF"
      />
      <path d="M13.8 22.5H22.2L20.6 25.5H15.4L13.8 22.5Z" fill="#F97316" />
    </svg>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#102A43] via-[#173A5E] to-[#1E293B] text-white p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-8 h-8 text-[#F97316] mb-2" />
        <span className="text-xs font-medium text-slate-200 text-center max-w-[200px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, param?: string) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryLinks: { label: string; route: PageRoute }[] = [
    { label: 'About', route: 'about' },
    { label: 'Courses', route: 'courses' },
    { label: 'Student Zone', route: 'student-zone' },
    { label: 'Placements', route: 'placements' },
    { label: 'Contact', route: 'contact' },
  ];

  const mobileLinks: { label: string; route: PageRoute }[] = [
    { label: 'Home', route: 'home' },
    { label: 'About Us', route: 'about' },
    { label: 'Courses Catalogue', route: 'courses' },
    { label: 'Training & Labs', route: 'training' },
    { label: 'Admission Enquiry', route: 'admissions' },
    { label: 'Student Zone', route: 'student-zone' },
    { label: 'Placements & Resume', route: 'placements' },
    { label: 'Branch Registration', route: 'branches' },
    { label: 'Gallery', route: 'gallery' },
    { label: 'Contact Us', route: 'contact' },
    { label: 'Admin & CMS Portal', route: 'admin' },
  ];

  const handleGo = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      {/* Strictly 3 zones separated by gap-8: Brand | 5 concise links | 1 primary CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleGo('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
        >
          <BrandMark className="w-8 h-8 shrink-0" />
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#102A43] whitespace-nowrap shrink-0">
            Ambition Institute
          </span>
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {primaryLinks.map((link) => {
            const active =
              currentRoute === link.route ||
              (link.route === 'courses' && currentRoute === 'course-detail');
            return (
              <button
                key={link.route}
                type="button"
                onClick={() => handleGo(link.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'text-[#102A43] border-[#F97316]'
                    : 'text-slate-600 border-transparent hover:text-[#102A43] hover:border-slate-300'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action (+ Mobile Hamburger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleGo('admissions')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#F97316] hover:bg-[#ea660c] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102A43]"
          >
            Apply Now
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#102A43] hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-1">
            {mobileLinks.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleGo(item.route)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  currentRoute === item.route
                    ? 'bg-[#F4F7FB] text-[#102A43] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer({
  settings,
  onNavigate,
}: {
  settings: SiteSettingsData;
  onNavigate: (route: PageRoute, param?: string) => void;
}) {
  return (
    <footer className="bg-[#102A43] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <BrandMark className="w-8 h-8" />
            <span className="text-base font-bold text-white">Ambition Institute</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed mb-3">
            Ambition Institute of Management &amp; Technology — Practical training in CAD, IT,
            Software Development, Accounting, and Industrial Safety.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">{settings.isoNotice}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'About the Institute', route: 'about' as PageRoute },
              { label: 'Training & Facilities', route: 'training' as PageRoute },
              { label: 'Admission Enquiry', route: 'admissions' as PageRoute },
              { label: 'Placements & Resume', route: 'placements' as PageRoute },
              { label: 'Photo & Video Gallery', route: 'gallery' as PageRoute },
              { label: 'Branch Registration', route: 'branches' as PageRoute },
            ].map((item) => (
              <li key={item.route}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="hover:text-white transition-colors text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Student Zone &amp; Admin</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('student-zone', 'login')}
                className="hover:text-white transition-colors"
              >
                Student Login (Demo)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('student-zone', 'certificate')}
                className="hover:text-white transition-colors"
              >
                Verify Certificate
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('student-zone', 'enrollment')}
                className="hover:text-white transition-colors"
              >
                Verify Enrollment
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('student-zone', 'downloads')}
                className="hover:text-white transition-colors"
              >
                Important Downloads
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="text-[#F97316] hover:text-orange-300 font-medium transition-colors"
              >
                Staff &amp; CMS Admin Console
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Contact Campus</h3>
          <div className="space-y-2.5 text-sm text-slate-300">
            <p>{settings.contactAddress}</p>
            <p className="tabular-nums">{settings.contactPhones.join(' / ')}</p>
            <p>{settings.contactEmail}</p>
            <p className="text-xs text-slate-400">{settings.officeHours}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Ambition Institute of Management &amp; Technology,
            Azamgarh. Client Demonstration Build.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
