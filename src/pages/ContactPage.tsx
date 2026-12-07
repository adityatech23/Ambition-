import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { PageRoute, SiteSettingsData } from '../types';

export function ContactPage({
  settings,
  onNavigate,
}: {
  settings: SiteSettingsData;
  onNavigate: (route: PageRoute) => void;
}) {
  return (
    <div className="bg-[#F4F7FB] min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] mb-2">Campus Directory</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-3">
            Contact Ambition Institute
          </h1>
          <p className="text-base text-slate-600 max-w-2xl">
            Verified corporate office address, telephone numbers, and counselling hours for
            prospective students and branch inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-8 space-y-6">
            <h2 className="text-xl font-bold text-[#102A43]">Campus Contact Details</h2>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102A43]">Corporate &amp; Main Campus</p>
                  <p className="mt-0.5">{settings.contactAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102A43]">Phone Numbers</p>
                  <p className="mt-0.5 tabular-nums">{settings.contactPhones.join(' · ')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102A43]">Email</p>
                  <p className="mt-0.5">{settings.contactEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#102A43]">Office Hours</p>
                  <p className="mt-0.5">{settings.officeHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="px-5 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg"
              >
                Submit Admission Enquiry
              </button>
              <a
                href="https://maps.google.com/?q=Sidhari+Azamgarh+Uttar+Pradesh+276001"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-300 text-[#102A43] text-sm font-semibold rounded-lg hover:bg-slate-50"
              >
                Open Google Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#102A43] mb-3">Location Guide</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Situated near Vishal Cinema / Hydel Chauraha in Sidhari, Azamgarh (PIN 276001),
                accessible from Azamgarh railway station and regional roadways.
              </p>
              <div className="rounded-xl border border-slate-200 bg-[#F4F7FB] p-6">
                <p className="text-xs font-mono text-slate-500 mb-2">
                  26.0585° N, 83.1844° E · Sidhari, Azamgarh
                </p>
                <p className="text-sm font-semibold text-[#102A43]">
                  Ambition Institute of Management &amp; Technology
                </p>
                <p className="text-xs text-slate-600 mt-1">{settings.contactAddress}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-6">{settings.isoNotice}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  return (
    <div className="bg-white min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5">
        <h1 className="text-3xl font-bold text-[#102A43]">
          {type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        {type === 'privacy' ? (
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              Ambition Institute of Management &amp; Technology collects admission enquiry, resume,
              and branch application details strictly for counselling, academic administration, and
              authorised institutional communication.
            </p>
            <p>
              Student records are restricted to authenticated staff roles. Public certificate and
              enrollment verification interfaces disclose only minimum verification fields and never
              expose phone numbers, addresses, or private documents.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              This platform is a demonstration build for Ambition Institute of Management &amp;
              Technology. Courses marked &ldquo;Pending Institute Confirmation&rdquo; and records
              labeled &ldquo;DEMO&rdquo; await official sign-off prior to production release.
            </p>
            <p>
              Placement assistance and career guidance services support student preparation and do
              not constitute guaranteed employment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
