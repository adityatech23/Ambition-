import React, { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer, Navbar } from './components/ui/SitePrimitives';
import { AuthProvider } from './contexts/AuthContext';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_BRANCHES,
  INITIAL_CATEGORIES,
  INITIAL_COURSES,
  INITIAL_DOWNLOADS,
  INITIAL_FACULTY,
  INITIAL_GALLERY,
  INITIAL_NOTICES,
  INITIAL_PLACEMENTS,
  INITIAL_TESTIMONIALS,
} from './data/seedCatalog';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { BranchesPage } from './pages/BranchesPage';
import { ContactPage, LegalPage } from './pages/ContactPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { PlacementsPage } from './pages/PlacementsPage';
import { StudentZonePage } from './pages/StudentZonePage';
import {
  fetchBranches,
  fetchCategories,
  fetchCourses,
  fetchDownloads,
  fetchFaculty,
  fetchGallery,
  fetchNotices,
  fetchPlacements,
  fetchSiteSettings,
  fetchTestimonials,
} from './services/firestoreService';
import {
  BranchRecord,
  Course,
  CourseCategory,
  DownloadItem,
  FacultyMember,
  GalleryItem,
  NoticeItem,
  PageRoute,
  PlacementRecord,
  SiteSettingsData,
  TestimonialItem,
} from './types';

function AppShell() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [routeParam, setRouteParam] = useState<string | undefined>(undefined);

  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [categories, setCategories] = useState<CourseCategory[]>(INITIAL_CATEGORIES);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICES);
  const [faculty, setFaculty] = useState<FacultyMember[]>(INITIAL_FACULTY);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(INITIAL_TESTIMONIALS);
  const [placements, setPlacements] = useState<PlacementRecord[]>(INITIAL_PLACEMENTS);
  const [branches, setBranches] = useState<BranchRecord[]>(INITIAL_BRANCHES);
  const [downloads, setDownloads] = useState<DownloadItem[]>(INITIAL_DOWNLOADS);

  const loadPublicData = useCallback(async () => {
    try {
      const [s, cats, crs, nots, fac, gal, test, plc, br, dl] = await Promise.all([
        fetchSiteSettings(),
        fetchCategories(),
        fetchCourses(false),
        fetchNotices(false),
        fetchFaculty(false),
        fetchGallery(false),
        fetchTestimonials(false),
        fetchPlacements(false),
        fetchBranches(false),
        fetchDownloads(false),
      ]);
      setSettings(s);
      setCategories(cats);
      setCourses(crs);
      setNotices(nots);
      setFaculty(fac);
      setGallery(gal);
      setTestimonials(test);
      setPlacements(plc);
      setBranches(br);
      setDownloads(dl);
    } catch {
      // Fallback already populated from INITIAL_* catalog
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  // Dynamic SEO Title per route
  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: 'Ambition Institute of Management & Technology – CAD, IT & Skill Training',
      about: 'About Us & Director Message – Ambition Institute, Azamgarh',
      courses: 'Course Catalogue – CAD, IT, Python, Tally & Safety | Ambition Institute',
      'course-detail': `${courses.find((c) => c.id === routeParam)?.title || 'Course Details'} – Ambition Institute`,
      training: 'Training Approach & Labs – Ambition Institute',
      admissions: 'Admission Enquiry Form – Ambition Institute of Management & Technology',
      'student-zone': 'Student Zone & Verification Portal (Demo) – Ambition Institute',
      placements: 'Placements & Career Guidance – Ambition Institute',
      branches: 'Branches & Registration – Ambition Institute',
      gallery: 'Campus & Lab Photo Gallery – Ambition Institute',
      contact: 'Contact Us – Sidhari, Azamgarh | Ambition Institute',
      admin: 'Admin & CMS Console – Ambition Institute',
      privacy: 'Privacy Policy – Ambition Institute',
      terms: 'Terms & Conditions – Ambition Institute',
    };
    document.title = titles[route];
  }, [route, routeParam, courses]);

  const navigate = (nextRoute: PageRoute, param?: string) => {
    setRoute(nextRoute);
    setRouteParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route === 'admin') {
    return (
      <div>
        <div className="bg-[#102A43] text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
          <span>Ambition Institute Administrative Console</span>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-white hover:underline font-medium"
          >
            &larr; Return to Public Website
          </button>
        </div>
        <AdminDashboardPage
          courses={courses}
          categories={categories}
          notices={notices}
          faculty={faculty}
          gallery={gallery}
          testimonials={testimonials}
          placements={placements}
          branches={branches}
          downloads={downloads}
          settings={settings}
          onRefreshPublicData={loadPublicData}
        />
      </div>
    );
  }

  const activeCourse = courses.find((c) => c.id === routeParam || c.slug === routeParam);
  const relatedCourses = activeCourse
    ? courses.filter((c) => c.categoryId === activeCourse.categoryId && c.id !== activeCourse.id)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar currentRoute={route} onNavigate={navigate} />
      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            settings={settings}
            categories={categories}
            courses={courses}
            notices={notices}
            testimonials={testimonials}
            placements={placements}
            onNavigate={navigate}
          />
        )}
        {(route === 'about' || route === 'training') && (
          <AboutPage
            settings={settings}
            faculty={faculty}
            initialTab={route === 'training' ? 'training' : 'about'}
            onNavigate={navigate}
          />
        )}
        {route === 'courses' && (
          <CoursesPage
            categories={categories}
            courses={courses}
            initialCategoryId={routeParam}
            onNavigate={navigate}
          />
        )}
        {route === 'course-detail' && (
          <CourseDetailPage
            course={activeCourse}
            relatedCourses={relatedCourses}
            onNavigate={navigate}
          />
        )}
        {route === 'admissions' && (
          <AdmissionsPage
            courses={courses}
            settings={settings}
            preselectedCourseId={routeParam}
            onNavigate={navigate}
          />
        )}
        {route === 'student-zone' && (
          <StudentZonePage
            initialTab={routeParam}
            notices={notices}
            downloads={downloads}
          />
        )}
        {route === 'placements' && (
          <PlacementsPage placements={placements} courses={courses} />
        )}
        {route === 'branches' && <BranchesPage branches={branches} settings={settings} />}
        {route === 'gallery' && <GalleryPage items={gallery} />}
        {route === 'contact' && <ContactPage settings={settings} onNavigate={navigate} />}
        {(route === 'privacy' || route === 'terms') && <LegalPage type={route} />}
      </main>
      <Footer settings={settings} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
