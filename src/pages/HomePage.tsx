import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedCatalog';
import {
  Course,
  CourseCategory,
  NoticeItem,
  PageRoute,
  PlacementRecord,
  SiteSettingsData,
  TestimonialItem,
} from '../types';
import { SafeImage } from '../components/ui/SitePrimitives';

interface HomePageProps {
  settings: SiteSettingsData;
  categories: CourseCategory[];
  courses: Course[];
  notices: NoticeItem[];
  testimonials: TestimonialItem[];
  placements: PlacementRecord[];
  onNavigate: (route: PageRoute, param?: string) => void;
}

export function HomePage({
  settings,
  categories,
  courses,
  notices,
  testimonials,
  placements,
  onNavigate,
}: HomePageProps) {
  const [slideIdx, setSlideIdx] = useState(0);

  const featuredCourses = courses
    .filter((c) => c.featured && c.status === 'active')
    .slice(0, 6);

  const activeTestimonials = testimonials.filter((t) => t.approvalStatus === 'published');
  const currentTestimonial = activeTestimonials[slideIdx % Math.max(1, activeTestimonials.length)];

  const strengths = [
    {
      num: '01',
      title: 'Practical Skill Development',
      desc: 'Hands-on workstation practice emphasizing real-world drafting, software execution, and workshop confidence.',
    },
    {
      num: '02',
      title: 'Technical Training Focus',
      desc: 'Structured programmes spanning AutoCAD, BIM, mechanical CAD, IT applications, and industrial safety.',
    },
    {
      num: '03',
      title: 'Industry-Oriented Learning',
      desc: 'Curriculum shaped around corporate drafting standards, GST workflows, and technical trade practices.',
    },
    {
      num: '04',
      title: 'Structured Guidance',
      desc: 'Down-to-up instructional methodology helping learners from varied academic backgrounds master core tools.',
    },
    {
      num: '05',
      title: 'Career Readiness',
      desc: 'Resume guidance, portfolio project support, and placement assistance without unrealistic claims.',
    },
    {
      num: '06',
      title: 'Transparent Student Services',
      desc: 'Dedicated Student Zone interfaces for enrollment tracking, certificate lookup, and academic notices.',
    },
  ];

  const facilities = [
    {
      title: 'CAD & Engineering Design Lab',
      desc: 'Workstation setup for AutoCAD 2D & 3D, Civil, Mechanical, Revit Architecture, 3Ds Max, and SolidWorks.',
      image: ASSET_IMAGES.cadDrafting,
    },
    {
      title: 'Computer & Software Laboratory',
      desc: 'Dedicated systems for DCA, ADCA, MS Office, Python Programming, Java, Web Design, and Tally GST.',
      image: ASSET_IMAGES.programmingIt,
    },
    {
      title: 'Industrial & HVAC Workshops',
      desc: 'Practical tool benches for HVAC servicing, electrical controls, fire safety demonstrations, and hardware repair.',
      image: ASSET_IMAGES.industrialSafety,
    },
    {
      title: 'Technical Seminars & Workshops',
      desc: 'Focused sessions on engineering documentation, career preparation, and student project reviews.',
      image: ASSET_IMAGES.seminarWorkshop,
    },
  ];

  return (
    <div className="bg-white text-[#1E293B]">
      {/* 1. Hero Section (2-column items-stretch split + 4-column strip below) */}
      <section className="bg-[#F4F7FB] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#2563EB] tracking-wide mb-3">
                Azamgarh Technical &amp; Professional Skill Institute
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#102A43] tracking-tight leading-[1.12] mb-5"
                style={{ textWrap: 'balance' }}
              >
                {settings.heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                {settings.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#102A43] hover:bg-[#193b5c] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Our Courses
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-[#102A43] border border-slate-300 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Enquire Now
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                <SafeImage
                  src={ASSET_IMAGES.heroLab}
                  alt="Ambition Institute CAD and Computer Training Laboratory"
                  className="w-full h-full object-cover"
                  fallbackTitle="CAD & Computer Engineering Lab"
                />
              </div>
            </div>
          </div>

          {/* 4-column institutional info strip below hero split */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Training Scope</p>
              <p className="text-base font-bold text-[#102A43] mt-1 tabular-nums">
                {categories.length} Academic Domains
              </p>
              <p className="text-xs text-slate-600 mt-0.5">CAD, IT, Programming, Safety &amp; Trades</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Course Catalogue</p>
              <p className="text-base font-bold text-[#102A43] mt-1 tabular-nums">
                {courses.length} Listed Programmes
              </p>
              <p className="text-xs text-slate-600 mt-0.5">Verified &amp; legacy inventory tracked</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Campus Location</p>
              <p className="text-base font-bold text-[#102A43] mt-1">Sidhari, Azamgarh</p>
              <p className="text-xs text-slate-600 mt-0.5">Near Vishal Cinema, UP – 276001</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Student Services</p>
              <button
                type="button"
                onClick={() => onNavigate('student-zone', 'certificate')}
                className="text-base font-bold text-[#2563EB] hover:underline mt-1 text-left"
              >
                Verify Enrollment &amp; Certificates
              </button>
              <p className="text-xs text-slate-600 mt-0.5">Sample Demo Portal Active</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Welcome & Director's Message */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#F97316] mb-2">
              {settings.positioningTagline}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight mb-4">
              Welcome to Ambition Institute of Management &amp; Technology
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              {settings.aboutIntro}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102A43] text-white text-sm font-medium rounded-lg hover:bg-[#193b5c] transition-colors"
              >
                Read More About Us
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('student-zone', 'login')}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-[#102A43] text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Student Login (Demo)
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F4F7FB] border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-200 shrink-0">
                <SafeImage
                  src={ASSET_IMAGES.directorPortrait}
                  alt={settings.directorName}
                  className="w-full h-full object-cover"
                  fallbackTitle="Director"
                />
              </div>
              <div>
                <p className="text-xs text-slate-500">Director&apos;s Desk</p>
                <h3 className="text-lg font-bold text-[#102A43]">{settings.directorName}</h3>
                <p className="text-xs text-slate-600">{settings.directorRole}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              &ldquo;{settings.directorMessage}&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* 3. Course Categories */}
      <section className="bg-[#F4F7FB] border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
                Training Categories
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                Organized into seven specialized divisions covering CAD drafting, computer
                applications, software programming, accounting, engineering trades, and safety.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Browse Full Catalogue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat, idx) => {
              const count = courses.filter((c) => c.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate('courses', cat.id)}
                  className={`text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-[#2563EB] transition-colors flex flex-col justify-between ${
                    idx === 0 ? 'md:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-3 tabular-nums">
                      <span>0{idx + 1}.</span>
                      <span>{count} Courses</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#102A43] mb-2">{cat.name}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{cat.description}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                    View Category
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Popular & Verified Active Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
              Featured Training Programmes
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Core active courses ready for enquiry. Unverified legacy entries remain clearly marked
              pending confirmation in the full catalogue.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="text-sm font-semibold text-[#102A43] hover:text-[#2563EB] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            All {courses.length} Courses
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={course.imageUrl}
                    alt={course.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={course.title}
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 tabular-nums">
                    <span className="font-mono">{course.courseCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.duration}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#102A43] mb-2">{course.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {course.shortIntro}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onNavigate('course-detail', course.id)}
                  className="text-sm font-semibold text-[#2563EB] hover:underline"
                >
                  Syllabus &amp; Details
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admissions', course.id)}
                  className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-[#F4F7FB] text-[#102A43] hover:bg-slate-200 transition-colors"
                >
                  Enquire
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Why Choose Ambition */}
      <section className="bg-[#102A43] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Why Learners Choose Ambition Institute
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Designed for practical capability in engineering drafting, software, and technical
              trades—with transparent verification and counselling workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {strengths.map((item) => (
              <div
                key={item.num}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <p className="text-xs font-mono text-[#F97316] mb-2 tabular-nums">{item.num}.</p>
                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Training & Facilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
              Training &amp; Laboratory Infrastructure
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Illustrative showcase of CAD drafting stations, IT classrooms, and safety workshops.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
          >
            Open Photo Gallery
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {facilities.map((fac) => (
            <div
              key={fac.title}
              className="border border-slate-200 rounded-xl overflow-hidden bg-white grid grid-cols-1 sm:grid-cols-12 items-stretch"
            >
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-slate-100">
                <SafeImage
                  src={fac.image}
                  alt={fac.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={fac.title}
                />
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-center">
                <h3 className="text-base font-bold text-[#102A43] mb-2">{fac.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{fac.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Placement Support & Demo Student Achievements + Sample Testimonials */}
      <section className="bg-[#F4F7FB] border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Placement & Demo Achievements */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Career Guidance · Demo Records Only
                </p>
                <h2 className="text-2xl font-bold text-[#102A43] mt-1">
                  Placement Support &amp; Sample Outcomes
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('placements')}
                className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
              >
                Submit Resume
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              The institute provides career guidance, resume collection, and interview readiness
              support. No guaranteed placement promises are made; records below are clearly labeled
              demonstration samples awaiting verified alumni approval.
            </p>

            <div className="space-y-3">
              {placements.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-[#102A43]">{item.studentName}</p>
                    <p className="text-xs text-slate-600">
                      {item.jobRole} · {item.companyName}
                    </p>
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {item.course} · {item.year} {item.isDemoRecord ? '· DEMO' : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sample Testimonial Slider */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium text-slate-500">
                  Student Voices · Sample Content
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() =>
                      setSlideIdx(
                        (i) => (i - 1 + activeTestimonials.length) % Math.max(1, activeTestimonials.length)
                      )
                    }
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() =>
                      setSlideIdx((i) => (i + 1) % Math.max(1, activeTestimonials.length))
                    }
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {currentTestimonial ? (
                <>
                  <p className="text-base text-[#1E293B] leading-relaxed mb-6">
                    &ldquo;{currentTestimonial.testimonial}&rdquo;
                  </p>
                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-sm font-bold text-[#102A43]">
                      {currentTestimonial.studentName}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {currentTestimonial.course} ·{' '}
                      {currentTestimonial.isSample ? 'Sample Demo Entry' : 'Approved'}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-500">No testimonials published yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. News & Announcements + Quick Student Zone Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold text-[#102A43] mb-6">
              News &amp; Announcements
            </h2>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
              {notices.slice(0, 4).map((notice) => (
                <div key={notice.id} className="p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5 tabular-nums">
                    <span className="font-semibold text-[#2563EB]">{notice.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{notice.publicationDate}</span>
                    {notice.isArchiveReview && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-medium">
                          Archive / Review Required
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#102A43] mb-1">{notice.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{notice.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold text-[#102A43] mb-6">
              Quick Student &amp; Branch Services
            </h2>
            <div className="space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Verify Certificate (Demo)',
                  desc: 'Instant verification interface using sample certificate codes.',
                  action: () => onNavigate('student-zone', 'certificate'),
                },
                {
                  icon: FileCheck2,
                  title: 'Verify Enrollment & Admit Card',
                  desc: 'Check sample student enrollment status, results, and exam admit cards.',
                  action: () => onNavigate('student-zone', 'enrollment'),
                },
                {
                  icon: Compass,
                  title: 'Authorized Branch Registration',
                  desc: 'Submit a new training center application for administrative review.',
                  action: () => onNavigate('branches'),
                },
              ].map((svc) => (
                <button
                  key={svc.title}
                  type="button"
                  onClick={svc.action}
                  className="w-full text-left border border-slate-200 rounded-xl p-5 hover:border-[#2563EB] transition-colors flex items-start gap-4 bg-white"
                >
                  <svc.icon className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43]">{svc.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{svc.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Admission Enquiry CTA + Verified Campus Contact */}
      <section className="bg-[#F4F7FB] border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 bg-[#102A43] text-white rounded-xl p-8 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Start Your Learning Journey Today.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 max-w-xl">
              Speak with our Azamgarh campus counsellors regarding batch schedules, course modules,
              and lab training opportunities.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#F97316] hover:bg-[#ea660c] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Submit Your Admission Enquiry
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-8">
            <h3 className="text-lg font-bold text-[#102A43] mb-4">Azamgarh Campus Office</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-1" />
                <span>{settings.contactAddress}</span>
              </div>
              <div className="flex items-start gap-3 tabular-nums">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
                <span>{settings.contactPhones.join(' · ')}</span>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                {settings.officeHours} · {settings.contactEmail}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-sm font-semibold text-[#2563EB] hover:underline pt-1 inline-block"
              >
                View Map &amp; Contact Details
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
