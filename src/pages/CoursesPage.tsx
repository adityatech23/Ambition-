import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, SlidersHorizontal } from 'lucide-react';
import { Course, CourseCategory, PageRoute } from '../types';

interface CoursesPageProps {
  categories: CourseCategory[];
  courses: Course[];
  initialCategoryId?: string;
  onNavigate: (route: PageRoute, param?: string) => void;
}

export function CoursesPage({
  categories,
  courses,
  initialCategoryId,
  onNavigate,
}: CoursesPageProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryId || 'all');
  const [durationFilter, setDurationFilter] = useState<string>('all');
  const [eligibilityFilter, setEligibilityFilter] = useState<string>('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [onlyActiveVerified, setOnlyActiveVerified] = useState(false);

  const durations = useMemo(() => {
    const set = new Set<string>();
    courses.forEach((c) => {
      if (c.duration) set.add(c.duration);
    });
    return Array.from(set);
  }, [courses]);

  const eligibilities = useMemo(() => {
    const set = new Set<string>();
    courses.forEach((c) => {
      if (c.eligibility) set.add(c.eligibility);
    });
    return Array.from(set);
  }, [courses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (c.status === 'archived') return false;
      if (selectedCategory !== 'all' && c.categoryId !== selectedCategory) return false;
      if (durationFilter !== 'all' && c.duration !== durationFilter) return false;
      if (eligibilityFilter !== 'all' && c.eligibility !== eligibilityFilter) return false;
      if (onlyFeatured && !c.featured) return false;
      if (onlyActiveVerified && c.status !== 'active') return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.courseCode.toLowerCase().includes(q) &&
        !(c.categoryName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    courses,
    search,
    selectedCategory,
    durationFilter,
    eligibilityFilter,
    onlyFeatured,
    onlyActiveVerified,
  ]);

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-[#F4F7FB] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            Complete Course Catalogue · {courses.filter((c) => c.status !== 'archived').length}{' '}
            Programmes
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-3">
            Technical, CAD, IT &amp; Vocational Courses
          </h1>
          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            Explore verified active programmes alongside preserved legacy catalogue entries clearly
            labeled Pending Institute Confirmation until finalized by administration.
          </p>

          {/* Search & Filters */}
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by course name or code (e.g., AutoCAD, Python, DCA)..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter by category"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={durationFilter}
                  onChange={(e) => setDurationFilter(e.target.value)}
                  aria-label="Filter by duration"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="all">Any Duration</option>
                  {durations.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={eligibilityFilter}
                  onChange={(e) => setEligibilityFilter(e.target.value)}
                  aria-label="Filter by eligibility"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="all">Any Eligibility</option>
                  {eligibilities.map((el) => (
                    <option key={el} value={el}>
                      {el}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={onlyActiveVerified}
                    onChange={(e) => setOnlyActiveVerified(e.target.checked)}
                    className="rounded border-slate-300 text-[#102A43]"
                  />
                  Verified Active Courses Only
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={onlyFeatured}
                    onChange={(e) => setOnlyFeatured(e.target.checked)}
                    className="rounded border-slate-300 text-[#102A43]"
                  />
                  Featured Programmes
                </label>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Showing {filtered.length} programmes</span>
                {(search ||
                  selectedCategory !== 'all' ||
                  durationFilter !== 'all' ||
                  eligibilityFilter !== 'all' ||
                  onlyFeatured ||
                  onlyActiveVerified) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setSelectedCategory('all');
                      setDurationFilter('all');
                      setEligibilityFilter('all');
                      setOnlyFeatured(false);
                      setOnlyActiveVerified(false);
                    }}
                    className="text-[#2563EB] font-semibold hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Quick Tabs */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#102A43] text-white'
                : 'bg-[#F4F7FB] text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#102A43] text-white'
                  : 'bg-[#F4F7FB] text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Course Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {filtered.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-12 text-center bg-[#F4F7FB]">
            <h2 className="text-lg font-bold text-[#102A43] mb-2">No matching courses found</h2>
            <p className="text-sm text-slate-600 mb-4">
              Try clearing your search term or switching category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setOnlyActiveVerified(false);
                setOnlyFeatured(false);
              }}
              className="px-4 py-2 bg-[#102A43] text-white text-sm font-medium rounded-lg"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => {
              const isVerified = course.status === 'active';
              return (
                <div
                  key={course.id}
                  className="border border-slate-200 rounded-xl p-6 bg-white flex flex-col justify-between hover:border-[#2563EB] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3 tabular-nums">
                      <span className="font-mono">{course.courseCode}</span>
                      <span
                        className={
                          isVerified ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-medium'
                        }
                      >
                        {isVerified ? 'Verified Active' : 'Pending Institute Confirmation'}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#102A43] mb-1.5">{course.title}</h2>
                    <p className="text-xs text-[#2563EB] font-medium mb-3">
                      {course.categoryName || course.categoryId}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {course.shortIntro || 'Content Required — awaiting verified course overview.'}
                    </p>

                    <div className="text-xs text-slate-500 space-y-1 pt-3 border-t border-slate-100">
                      <p>
                        <strong className="text-slate-700">Duration:</strong> {course.duration}
                      </p>
                      <p>
                        <strong className="text-slate-700">Eligibility:</strong>{' '}
                        {course.eligibility}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('course-detail', course.id)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102A43] hover:text-[#2563EB]"
                    >
                      View Course Details
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('admissions', course.id)}
                      className="px-3.5 py-1.5 bg-[#F97316] hover:bg-[#ea660c] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Enquire Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
