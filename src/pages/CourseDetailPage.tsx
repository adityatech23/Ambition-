import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { Course, PageRoute } from '../types';
import { SafeImage } from '../components/ui/SitePrimitives';

interface CourseDetailPageProps {
  course: Course | undefined;
  relatedCourses: Course[];
  onNavigate: (route: PageRoute, param?: string) => void;
}

export function CourseDetailPage({
  course,
  relatedCourses,
  onNavigate,
}: CourseDetailPageProps) {
  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#102A43] mb-3">Course Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">
          The requested course entry could not be located in the active catalogue.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('courses')}
          className="px-5 py-2.5 bg-[#102A43] text-white text-sm font-medium rounded-lg"
        >
          Return to Course Catalogue
        </button>
      </div>
    );
  }

  const isPending = course.status !== 'active';

  const defaultFaqs = course.faqs?.length
    ? course.faqs
    : [
        {
          q: 'How do I confirm batch timings and fee details?',
          a: 'Submit an admission enquiry online or visit the Sidhari, Azamgarh campus office between 7:00 AM and 7:00 PM for current batch schedules.',
        },
        {
          q: 'Is practical workstation training included?',
          a: 'Practical sessions are scheduled alongside classroom instruction depending on the selected programme.',
        },
      ];

  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <div className="bg-[#F4F7FB] border-b border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#102A43] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Courses
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-3 tabular-nums">
                <span className="font-semibold text-[#2563EB]">
                  {course.categoryName || course.categoryId}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{course.courseCode}</span>
                <span aria-hidden="true">·</span>
                <span className={isPending ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                  {isPending ? 'Pending Institute Confirmation' : 'Verified Active Programme'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-4">
                {course.title}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mb-6">
                {course.shortIntro || 'Content Required — awaiting official course summary.'}
              </p>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-200 mb-6">
                <div>
                  <p className="text-xs text-slate-500">Course Duration</p>
                  <p className="text-sm font-bold text-[#102A43] mt-0.5">{course.duration}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Eligibility</p>
                  <p className="text-sm font-bold text-[#102A43] mt-0.5">{course.eligibility}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('admissions', course.id)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#F97316] hover:bg-[#ea660c] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Enquire for This Course
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="px-5 py-3 bg-white border border-slate-300 text-[#102A43] text-sm font-semibold rounded-lg hover:bg-slate-50"
                >
                  Contact Admissions Desk
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={course.imageUrl}
                  alt={course.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={course.title}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {isPending && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900">
                <p className="font-semibold">Pending Institute Confirmation</p>
                <p className="mt-1 text-amber-800 leading-relaxed">
                  This programme was preserved from the legacy institute catalogue. Exact syllabus
                  modules, batch dates, and certification rules are marked &ldquo;Information
                  Awaited&rdquo; until confirmed by institute management in the CMS.
                </p>
              </div>
            </div>
          )}

          <section>
            <h2 className="text-xl font-bold text-[#102A43] mb-3">Course Overview</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {course.overview ||
                'Information Awaited — Complete programme overview will be published once verified by the Academic Department.'}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#102A43] mb-4">Syllabus &amp; Modules</h2>
            {course.syllabus && course.syllabus.length > 0 ? (
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
                {course.syllabus.map((mod, idx) => (
                  <div key={idx} className="p-4 flex items-start gap-3">
                    <span className="text-xs font-mono text-[#2563EB] mt-0.5 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="text-sm text-slate-700">{mod}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl p-5 bg-[#F4F7FB] text-sm text-slate-600">
                Information Awaited — Detailed module breakdown pending institute confirmation.
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-[#102A43] mb-3">Skills You Will Practice</h3>
              {course.skills && course.skills.length > 0 ? (
                <ul className="space-y-2">
                  {course.skills.map((skill, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                      {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">Information Awaited</p>
              )}
            </div>

            <div className="border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-[#102A43] mb-3">Practical Training</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {course.practicalInfo || 'Information Awaited — Lab schedule confirmed on enquiry.'}
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-[#102A43] mb-2">Career Pathways</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {course.careerOpportunities || 'Information Awaited'}
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-[#102A43] mb-2">Certification Note</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {course.certificationInfo ||
                  'Institute completion certificate details subject to verified programme terms.'}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#102A43] mb-4">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {defaultFaqs.map((faq, i) => (
                <div key={i} className="border border-slate-200 rounded-xl p-5">
                  <h3 className="text-sm font-bold text-[#102A43] mb-1.5">{faq.q}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-slate-200 rounded-xl p-6 bg-[#F4F7FB]">
            <h3 className="text-base font-bold text-[#102A43] mb-3">Admission Process</h3>
            <ol className="space-y-3 text-sm text-slate-600">
              <li>01. Submit the online admission enquiry or visit Sidhari campus.</li>
              <li>02. Meet a trainer/counsellor to confirm eligibility and batch timing.</li>
              <li>03. Complete registration documents and begin scheduled lab sessions.</li>
            </ol>
            <button
              type="button"
              onClick={() => onNavigate('admissions', course.id)}
              className="mt-6 w-full py-2.5 bg-[#102A43] hover:bg-[#1b3d5e] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Apply / Enquire Now
            </button>
          </div>

          {relatedCourses.length > 0 && (
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <h3 className="text-base font-bold text-[#102A43] mb-4">Related Programmes</h3>
              <div className="space-y-3">
                {relatedCourses.slice(0, 4).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onNavigate('course-detail', rel.id)}
                    className="w-full text-left p-3 rounded-lg border border-slate-100 hover:border-[#2563EB] transition-colors"
                  >
                    <p className="text-sm font-semibold text-[#102A43]">{rel.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{rel.duration}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
