import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedCatalog';
import { FacultyMember, PageRoute, SiteSettingsData } from '../types';
import { SafeImage } from '../components/ui/SitePrimitives';

interface AboutPageProps {
  settings: SiteSettingsData;
  faculty: FacultyMember[];
  initialTab?: 'about' | 'training';
  onNavigate: (route: PageRoute, param?: string) => void;
}

export function AboutPage({
  settings,
  faculty,
  initialTab = 'about',
  onNavigate,
}: AboutPageProps) {
  const [tab, setTab] = useState<'overview' | 'director' | 'vision' | 'approach' | 'faculty'>(
    initialTab === 'training' ? 'approach' : 'overview'
  );

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-[#F4F7FB] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            Institutional Profile &amp; Training Philosophy
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-4">
            About Ambition Institute of Management &amp; Technology
          </h1>
          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            Dedicated technical, CAD/CAM, IT, and vocational training institution in Sidhari,
            Azamgarh, Uttar Pradesh.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Institute Profile' },
              { id: 'director', label: "Director's Message" },
              { id: 'vision', label: 'Vision, Mission & Objectives' },
              { id: 'approach', label: 'Training Approach & Facilities' },
              { id: 'faculty', label: 'Faculty Directory' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.id
                    ? 'bg-[#102A43] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="text-2xl font-bold text-[#102A43]">About the Institute</h2>
              <p className="text-base text-slate-600 leading-relaxed">{settings.aboutIntro}</p>
              <div className="bg-[#F4F7FB] border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-bold text-[#102A43] mb-3">
                  Accreditation &amp; Verification Transparency Note
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{settings.isoNotice}</p>
                <p className="text-xs text-slate-500 mt-3">
                  Note: Specific institutional registrations, government affiliations, and batch
                  fee structures are intentionally withheld pending verified documentation from
                  institute management.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5 border border-slate-200 rounded-xl overflow-hidden">
              <div className="aspect-[4/3] bg-slate-100">
                <SafeImage
                  src={ASSET_IMAGES.heroLab}
                  alt="Training lab environment"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-[#102A43] mb-2">Azamgarh Campus</h3>
                <p className="text-sm text-slate-600 mb-4">{settings.contactAddress}</p>
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:underline"
                >
                  Schedule a Counselling Visit
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'director' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center max-w-5xl">
            <div className="lg:col-span-4">
              <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={ASSET_IMAGES.directorPortrait}
                  alt={settings.directorName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold text-[#F97316]">Leadership Message</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
                {settings.directorName}
              </h2>
              <p className="text-sm font-medium text-slate-500">{settings.directorRole}</p>
              <p className="text-base text-slate-600 leading-relaxed pt-2">
                {settings.directorMessage}
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Our goal at Ambition Institute is to ensure every learner—whether starting from
                basic computer literacy or advancing into specialized CAD/CAM and industrial
                systems—receives patient, structured practical training suited for real project
                work.
              </p>
            </div>
          </div>
        )}

        {tab === 'vision' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-slate-200 rounded-xl p-8 bg-[#F4F7FB]">
              <h2 className="text-xl font-bold text-[#102A43] mb-3">Our Vision</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {settings.vision}
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-8 bg-[#F4F7FB]">
              <h2 className="text-xl font-bold text-[#102A43] mb-3">Our Mission</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {settings.mission}
              </p>
            </div>
            <div className="md:col-span-2 border border-slate-200 rounded-xl p-8 bg-white">
              <h2 className="text-xl font-bold text-[#102A43] mb-5">Institute Objectives</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {settings.objectives.map((obj, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-700 leading-relaxed">{obj}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'approach' && (
          <div className="space-y-10">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold text-[#102A43] mb-3">
                Down-to-Up Practical Training Approach
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Rather than rushing into complex software commands, instructors guide learners from
                fundamental concepts to supervised lab execution across six core training pillars:
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: 'CAD Training',
                  text: 'Structured 2D drafting, orthographic standards, BIM modeling, and mechanical assemblies.',
                  img: ASSET_IMAGES.cadDrafting,
                },
                {
                  title: 'Computer Laboratory',
                  text: 'Individual workstation practice for office productivity, spreadsheets, and GST billing.',
                  img: ASSET_IMAGES.programmingIt,
                },
                {
                  title: 'Practical Workshops',
                  text: 'Hands-on HVAC, electrical safety, and industrial inspection instrument familiarity.',
                  img: ASSET_IMAGES.industrialSafety,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                >
                  <div className="aspect-[4/3] bg-slate-100">
                    <SafeImage
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-base font-bold text-[#102A43] mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'faculty' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-[#102A43] mb-2">Faculty &amp; Trainers</h2>
              <p className="text-sm text-slate-600">
                Verified leadership and department slots editable via the Admin CMS once faculty
                rosters are finalized.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {faculty.map((member) => (
                <div
                  key={member.id}
                  className="border border-slate-200 rounded-xl p-6 bg-white flex flex-col justify-between"
                >
                  <div>
                    <div className="w-20 h-20 rounded-full overflow-hidden border border-slate-200 mb-4 bg-slate-100">
                      <SafeImage
                        src={member.photograph}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        fallbackTitle={member.name}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mb-1">
                      {member.department} ·{' '}
                      {member.isVerified ? 'Verified Profile' : 'Pending Institute Confirmation'}
                    </p>
                    <h3 className="text-lg font-bold text-[#102A43]">{member.name}</h3>
                    <p className="text-sm font-medium text-[#2563EB] mt-0.5">
                      {member.designation}
                    </p>
                    {member.experience && (
                      <p className="text-xs text-slate-500 mt-1">{member.experience}</p>
                    )}
                    {member.biography && (
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                        {member.biography}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
