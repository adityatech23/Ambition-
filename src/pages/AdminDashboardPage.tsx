import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CloudUpload,
  Download,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AdminCharts } from '../components/admin/AdminCharts';
import { useAuth } from '../contexts/AuthContext';
import { DEMO_BRANCH_APPLICATIONS, DEMO_ENQUIRIES } from '../data/seedCatalog';
import {
  deleteCourse,
  deleteGalleryItem,
  deleteNotice,
  fetchAdmissionEnquiries,
  fetchAuditLogs,
  fetchBranchApplications,
  fetchCertificatesAdmin,
  fetchEnquiryFollowups,
  fetchFeedback,
  fetchResumes,
  fetchResultsAdmin,
  fetchStudentsAdmin,
  fetchUsersAdmin,
  moderateFeedback,
  saveCategory,
  saveCertificateAdmin,
  saveCourse,
  saveDownload,
  saveFaculty,
  saveGalleryItem,
  saveNotice,
  savePlacement,
  saveResultAdmin,
  saveSiteSettings,
  saveStudentAdmin,
  saveTestimonial,
  syncInitialCatalogueToCloud,
  updateBranchApplication,
  updateEnquiryStatus,
  updateUserRoleAdmin,
} from '../services/firestoreService';
import {
  AdmissionEnquiry,
  AuditLogEntry,
  BranchApplication,
  BranchApplicationStatus,
  BranchRecord,
  CertificateVerificationRecord,
  Course,
  CourseCategory,
  DownloadItem,
  EnquiryFollowup,
  EnquiryStatus,
  FacultyMember,
  GalleryItem,
  NoticeItem,
  PlacementRecord,
  ResumeSubmission,
  SiteSettingsData,
  StudentFeedback,
  StudentRecord,
  StudentResultRecord,
  TestimonialItem,
  UserProfile,
  UserRole,
} from '../types';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'courses'
  | 'categories'
  | 'students'
  | 'verifications'
  | 'faculty'
  | 'notices'
  | 'gallery'
  | 'testimonials'
  | 'placements'
  | 'branches'
  | 'downloads'
  | 'cms'
  | 'users';

interface AdminDashboardPageProps {
  courses: Course[];
  categories: CourseCategory[];
  notices: NoticeItem[];
  faculty: FacultyMember[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  placements: PlacementRecord[];
  branches: BranchRecord[];
  downloads: DownloadItem[];
  settings: SiteSettingsData;
  onRefreshPublicData: () => Promise<void>;
}

export function AdminDashboardPage({
  courses,
  categories,
  notices,
  faculty,
  gallery,
  testimonials,
  placements,
  downloads,
  settings,
  onRefreshPublicData,
}: AdminDashboardPageProps) {
  const { firebaseUser, profile, authReady, isStaff, isSuperAdmin, signInWithGoogle, signOut } =
    useAuth();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [syncing, setSyncing] = useState(false);

  // Live Admin Datasets
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>(DEMO_ENQUIRIES);
  const [isUsingDemoEnquiries, setIsUsingDemoEnquiries] = useState(true);
  const [branchApps, setBranchApps] = useState<BranchApplication[]>(DEMO_BRANCH_APPLICATIONS);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateVerificationRecord[]>([]);
  const [results, setResults] = useState<StudentResultRecord[]>([]);
  const [resumes, setResumes] = useState<ResumeSubmission[]>([]);
  const [feedbackList, setFeedbackList] = useState<StudentFeedback[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Enquiry Inspector State
  const [enqSearch, setEnqSearch] = useState('');
  const [enqStatusFilter, setEnqStatusFilter] = useState('all');
  const [selectedEnq, setSelectedEnq] = useState<AdmissionEnquiry | null>(null);
  const [followups, setFollowups] = useState<EnquiryFollowup[]>([]);
  const [newEnqStatus, setNewEnqStatus] = useState<EnquiryStatus>('Contacted');
  const [newAssignedTo, setNewAssignedTo] = useState('');
  const [newFollowupDate, setNewFollowupDate] = useState('');
  const [newFollowupNote, setNewFollowupNote] = useState('');

  // Course Editor State
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Category Editor State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Notice Editor State
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('Admissions');
  const [noticeDesc, setNoticeDesc] = useState('');
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().slice(0, 10));

  // Gallery Editor State
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState('Institute Campus');
  const [galUrl, setGalUrl] = useState('');
  const [galCaption, setGalCaption] = useState('');

  // Faculty Editor State
  const [facName, setFacName] = useState('');
  const [facDesig, setFacDesig] = useState('');
  const [facDept, setFacDept] = useState('CAD & Engineering Design');

  // Student & Certificate Quick Forms
  const [stuName, setStuName] = useState('');
  const [stuEnroll, setStuEnroll] = useState('');
  const [stuDob, setStuDob] = useState('2003-01-01');
  const [stuCourse, setStuCourse] = useState('AutoCAD 2D & 3D');
  const [certNo, setCertNo] = useState('');
  const [certStudent, setCertStudent] = useState('');
  const [certCourse, setCertCourse] = useState('AutoCAD 2D & 3D');
  const [certStatus, setCertStatus] = useState<'valid' | 'revoked'>('valid');

  // CMS Settings Draft
  const [cmsDraft, setCmsDraft] = useState<SiteSettingsData>(settings);

  useEffect(() => {
    setCmsDraft(settings);
  }, [settings]);

  const loadAdminData = async () => {
    if (!isStaff || !profile) return;
    const role = profile.role;
    try {
      if (role === 'super_admin' || role === 'admission_manager') {
        const liveEnq = await fetchAdmissionEnquiries();
        if (liveEnq.length > 0) {
          setEnquiries(liveEnq);
          setIsUsingDemoEnquiries(false);
        }
        setResumes(await fetchResumes());
      }
      if (role === 'super_admin' || role === 'branch_manager') {
        const apps = await fetchBranchApplications();
        if (apps.length > 0) setBranchApps(apps);
      }
      if (role === 'super_admin' || role === 'student_services') {
        setStudents(await fetchStudentsAdmin());
        setCertificates(await fetchCertificatesAdmin());
        setResults(await fetchResultsAdmin());
      }
      if (role === 'super_admin' || role === 'content_editor' || role === 'student_services') {
        setFeedbackList(await fetchFeedback(true));
      }
      if (role === 'super_admin') {
        setUsersList(await fetchUsersAdmin());
      }
      setAuditLogs(await fetchAuditLogs());
    } catch (err) {
      console.error('Admin load error:', err);
    }
  };

  useEffect(() => {
    if (authReady && isStaff) {
      loadAdminData();
    }
  }, [authReady, isStaff, profile?.role]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">Checking staff authentication...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <Shield className="w-10 h-10 text-[#102A43] mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#102A43] mb-2">
            Staff &amp; CMS Admin Console
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Sign in with your authorized institute Google account to manage enquiries, courses,
            CMS content, student verification records, and branch applications.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full py-3 bg-[#102A43] hover:bg-[#193d60] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-xl font-bold text-[#102A43] mb-2">Staff Role Required</h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            Signed in as <strong>{firebaseUser.email}</strong> (Role:{' '}
            <span className="font-mono">{profile?.role || 'student'}</span>). Only authorized
            staff roles can access the Administrative Console.
          </p>
          <button
            type="button"
            onClick={() => signOut()}
            className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const role = profile!.role;
  const canAccess = (allowed: UserRole[]) => role === 'super_admin' || allowed.includes(role);

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; roles: UserRole[] }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3, roles: ['super_admin', 'admission_manager', 'content_editor', 'branch_manager', 'student_services'] },
    { id: 'enquiries', label: 'Admission Enquiries', icon: MessageSquare, roles: ['super_admin', 'admission_manager'] },
    { id: 'courses', label: 'Courses', icon: BookOpen, roles: ['super_admin', 'content_editor'] },
    { id: 'categories', label: 'Course Categories', icon: Layers, roles: ['super_admin', 'content_editor'] },
    { id: 'students', label: 'Students (Demo)', icon: Users, roles: ['super_admin', 'student_services'] },
    { id: 'verifications', label: 'Certificates & Results', icon: Award, roles: ['super_admin', 'student_services'] },
    { id: 'faculty', label: 'Faculty', icon: Users, roles: ['super_admin', 'content_editor'] },
    { id: 'notices', label: 'News & Notices', icon: FileText, roles: ['super_admin', 'content_editor'] },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon, roles: ['super_admin', 'content_editor'] },
    { id: 'testimonials', label: 'Testimonials & Feedback', icon: MessageSquare, roles: ['super_admin', 'content_editor', 'student_services'] },
    { id: 'placements', label: 'Placements & Resumes', icon: Briefcase, roles: ['super_admin', 'content_editor', 'admission_manager'] },
    { id: 'branches', label: 'Branch Management', icon: Building2, roles: ['super_admin', 'branch_manager'] },
    { id: 'downloads', label: 'Downloads', icon: FolderOpen, roles: ['super_admin', 'content_editor', 'student_services'] },
    { id: 'cms', label: 'Website CMS & Settings', icon: Settings, roles: ['super_admin', 'content_editor'] },
    { id: 'users', label: 'Users, Roles & Audit', icon: Shield, roles: ['super_admin'] },
  ];

  const handleSyncCloud = async () => {
    setSyncing(true);
    try {
      const count = await syncInitialCatalogueToCloud();
      await onRefreshPublicData();
      await loadAdminData();
      setStatusBanner(`Synced ${count} initial records into Firestore.`);
    } catch (err) {
      setStatusBanner(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleExportEnquiriesCSV = () => {
    const headers = [
      'EnquiryNumber',
      'StudentName',
      'Mobile',
      'Email',
      'Course',
      'Qualification',
      'City',
      'State',
      'Status',
      'AssignedTo',
    ];
    const rows = enquiries.map((e) =>
      [
        e.enquiryNumber,
        e.studentName,
        e.mobile,
        e.email,
        e.courseTitle,
        e.qualification,
        e.city,
        e.state,
        e.status,
        e.assignedTo || '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ambition-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openEnquiryInspector = async (enq: AdmissionEnquiry) => {
    setSelectedEnq(enq);
    setNewEnqStatus(enq.status);
    setNewAssignedTo(enq.assignedTo || '');
    setNewFollowupDate(enq.followupDate || '');
    setNewFollowupNote('');
    if (enq.id && !enq.isDemo) {
      try {
        setFollowups(await fetchEnquiryFollowups(enq.id));
      } catch {
        setFollowups([]);
      }
    } else {
      setFollowups([]);
    }
  };

  const saveEnquiryUpdate = async () => {
    if (!selectedEnq || !selectedEnq.id || selectedEnq.isDemo) {
      setStatusBanner('Demo baseline rows are read-only. Submit a live enquiry to test CRM updates.');
      return;
    }
    await updateEnquiryStatus(
      selectedEnq.id,
      newEnqStatus,
      newAssignedTo,
      newFollowupDate,
      newFollowupNote
    );
    await loadAdminData();
    setSelectedEnq(null);
    setStatusBanner(`Updated enquiry ${selectedEnq.enquiryNumber}.`);
  };

  const activeCoursesCount = courses.filter((c) => c.status === 'active').length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const contactedCount = enquiries.filter((e) => e.status === 'Contacted').length;
  const confirmedCount = enquiries.filter((e) => e.status === 'Admission Confirmed').length;

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex">
      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#102A43] text-slate-200 flex flex-col transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-white">Ambition Admin</p>
            <p className="text-[11px] text-slate-400 font-mono">{role}</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems
            .filter((item) => canAccess(item.roles))
            .map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                  tab === item.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs">
          <p className="text-slate-300 truncate font-medium">{firebaseUser.email}</p>
          <button
            type="button"
            onClick={() => signOut()}
            className="mt-2 inline-flex items-center gap-1.5 text-slate-400 hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-sm font-semibold text-[#102A43] truncate">
              Admin Console / {navItems.find((i) => i.id === tab)?.label}
            </p>
          </div>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleSyncCloud}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#102A43] hover:bg-[#193b5c] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              {syncing ? 'Syncing...' : 'Sync Catalogue to Cloud'}
            </button>
          )}
        </header>

        <main className="p-4 sm:p-6 space-y-6">
          {statusBanner && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm rounded-lg px-4 py-3 flex items-center justify-between">
              <span>{statusBanner}</span>
              <button
                type="button"
                onClick={() => setStatusBanner('')}
                className="text-emerald-700 font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-bold text-[#102A43]">Executive Overview</h1>
                <span className="text-xs font-mono text-slate-500">
                  {isUsingDemoEnquiries
                    ? 'DEMO DATA PREVIEW (Submit live enquiry or Sync Cloud)'
                    : 'LIVE FIRESTORE DATA'}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Courses', val: courses.length },
                  { label: 'Active Courses', val: activeCoursesCount },
                  { label: 'Total Enquiries', val: enquiries.length },
                  { label: 'New Enquiries', val: newEnquiriesCount },
                  { label: 'Contacted Students', val: contactedCount },
                  { label: 'Confirmed Admissions', val: confirmedCount },
                  { label: 'Total Students (Demo)', val: students.length || 2 },
                  { label: 'Branch Applications', val: branchApps.length },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p className="text-2xl font-bold text-[#102A43] mt-1 font-mono tabular-nums">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <AdminCharts enquiries={enquiries} />
            </div>
          )}

          {/* ADMISSION ENQUIRIES */}
          {tab === 'enquiries' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-bold text-[#102A43]">Admission Enquiries</h1>
                <button
                  type="button"
                  onClick={handleExportEnquiriesCSV}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 text-xs font-semibold text-[#102A43] rounded-lg hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3">
                <input
                  type="text"
                  value={enqSearch}
                  onChange={(e) => setEnqSearch(e.target.value)}
                  placeholder="Search student, ID, or mobile..."
                  className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={enqStatusFilter}
                  onChange={(e) => setEnqStatusFilter(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">All Statuses</option>
                  {[
                    'New',
                    'Contacted',
                    'Interested',
                    'Follow-up Required',
                    'Application Submitted',
                    'Admission Confirmed',
                    'Not Interested',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F4F7FB] text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Enquiry ID</th>
                      <th className="py-3 px-4 font-semibold">Student</th>
                      <th className="py-3 px-4 font-semibold">Course</th>
                      <th className="py-3 px-4 font-semibold">Mobile</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries
                      .filter((e) => {
                        if (enqStatusFilter !== 'all' && e.status !== enqStatusFilter) return false;
                        const q = enqSearch.trim().toLowerCase();
                        if (
                          q &&
                          !e.studentName.toLowerCase().includes(q) &&
                          !e.enquiryNumber.toLowerCase().includes(q) &&
                          !e.mobile.includes(q)
                        ) {
                          return false;
                        }
                        return true;
                      })
                      .map((e) => (
                        <tr key={e.id || e.enquiryNumber} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono tabular-nums text-xs">
                            {e.enquiryNumber}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#102A43]">
                            {e.studentName}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{e.courseTitle}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                            {e.mobile}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#2563EB]">{e.status}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openEnquiryInspector(e)}
                              className="text-xs font-semibold text-[#102A43] hover:underline"
                            >
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {selectedEnq && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#102A43]">
                      Manage {selectedEnq.enquiryNumber} — {selectedEnq.studentName}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSelectedEnq(null)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Status
                      </label>
                      <select
                        value={newEnqStatus}
                        onChange={(e) => setNewEnqStatus(e.target.value as EnquiryStatus)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                      >
                        {[
                          'New',
                          'Contacted',
                          'Interested',
                          'Follow-up Required',
                          'Application Submitted',
                          'Admission Confirmed',
                          'Not Interested',
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Assign Counsellor
                      </label>
                      <input
                        type="text"
                        value={newAssignedTo}
                        onChange={(e) => setNewAssignedTo(e.target.value)}
                        placeholder="Counsellor name"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Next Follow-up Date
                      </label>
                      <input
                        type="date"
                        value={newFollowupDate}
                        onChange={(e) => setNewFollowupDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Add Follow-up Note
                    </label>
                    <textarea
                      rows={2}
                      value={newFollowupNote}
                      onChange={(e) => setNewFollowupNote(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={saveEnquiryUpdate}
                    className="px-5 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                  >
                    Save Follow-Up Update
                  </button>

                  {followups.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 space-y-2">
                      <p className="text-xs font-semibold text-slate-600">Follow-up History</p>
                      {followups.map((f) => (
                        <div key={f.id} className="text-xs bg-[#F4F7FB] p-3 rounded-lg">
                          <span className="font-semibold">{f.status}</span> · {f.counsellorEmail} —{' '}
                          {f.note}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* COURSES MANAGEMENT */}
          {tab === 'courses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-[#102A43]">Courses ({courses.length})</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingCourse({
                      id: `course-${Date.now()}`,
                      title: '',
                      slug: '',
                      categoryId: categories[0]?.id || 'cad-designing',
                      categoryName: categories[0]?.name || 'CAD & Designing',
                      courseCode: 'AIMT-NEW-101',
                      duration: '3 Months',
                      eligibility: '12th Pass',
                      shortIntro: '',
                      overview: '',
                      syllabus: [],
                      skills: [],
                      status: 'active',
                      verificationStatus: 'verified',
                      featured: false,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Course
                </button>
              </div>

              {editingCourse && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const cat = categories.find((c) => c.id === editingCourse.categoryId);
                    await saveCourse({
                      ...editingCourse,
                      slug: editingCourse.slug || editingCourse.id,
                      categoryName: cat?.name || editingCourse.categoryName,
                    });
                    await onRefreshPublicData();
                    setEditingCourse(null);
                    setStatusBanner(`Saved course "${editingCourse.title}".`);
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <h2 className="text-base font-bold text-[#102A43]">Course Editor</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <input
                      type="text"
                      required
                      placeholder="Course Title"
                      value={editingCourse.title}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, title: e.target.value })
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Course Code"
                      value={editingCourse.courseCode}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, courseCode: e.target.value })
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
                    />
                    <select
                      value={editingCourse.categoryId}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, categoryId: e.target.value })
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Duration"
                      value={editingCourse.duration}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, duration: e.target.value })
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Eligibility"
                      value={editingCourse.eligibility}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, eligibility: e.target.value })
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg"
                    />
                    <select
                      value={editingCourse.status}
                      onChange={(e) =>
                        setEditingCourse({
                          ...editingCourse,
                          status: e.target.value as Course['status'],
                          verificationStatus:
                            e.target.value === 'active' ? 'verified' : 'pending_confirmation',
                        })
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="active">Verified Active</option>
                      <option value="pending_confirmation">Pending Institute Confirmation</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Short introduction..."
                    value={editingCourse.shortIntro || ''}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, shortIntro: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <textarea
                    rows={3}
                    placeholder="Syllabus modules (one per line)"
                    value={(editingCourse.syllabus || []).join('\n')}
                    onChange={(e) =>
                      setEditingCourse({
                        ...editingCourse,
                        syllabus: e.target.value.split('\n').filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingCourse.featured}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, featured: e.target.checked })
                      }
                    />
                    Feature on Homepage
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                    >
                      Save Course
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCourse(null)}
                      className="px-4 py-2 border border-slate-300 text-xs rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F4F7FB] text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Code</th>
                      <th className="py-3 px-4 font-semibold">Title</th>
                      <th className="py-3 px-4 font-semibold">Category</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {courses.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-mono text-xs">{c.courseCode}</td>
                        <td className="py-2.5 px-4 font-medium text-[#102A43]">{c.title}</td>
                        <td className="py-2.5 px-4 text-slate-600">{c.categoryName}</td>
                        <td className="py-2.5 px-4 text-xs">
                          {c.status === 'active' ? 'Active' : c.status}
                          {c.featured ? ' · Featured' : ''}
                        </td>
                        <td className="py-2.5 px-4 text-right space-x-3">
                          <button
                            type="button"
                            onClick={() => setEditingCourse(c)}
                            className="text-xs font-semibold text-[#2563EB] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteCourse(c.id);
                              await onRefreshPublicData();
                              setStatusBanner(`Deleted course ${c.title}.`);
                            }}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COURSE CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-5 max-w-3xl">
              <h1 className="text-xl font-bold text-[#102A43]">Course Categories</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const slug = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                  await saveCategory({
                    id: slug,
                    name: newCatName,
                    slug,
                    description: newCatDesc,
                    sortOrder: categories.length + 1,
                  });
                  setNewCatName('');
                  setNewCatDesc('');
                  await onRefreshPublicData();
                  setStatusBanner('Category saved.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Short Description"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                >
                  Save Category
                </button>
              </form>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {categories.map((cat) => (
                  <div key={cat.id} className="p-4">
                    <p className="text-sm font-bold text-[#102A43]">{cat.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{cat.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DEMO STUDENTS */}
          {tab === 'students' && (
            <div className="space-y-5">
              <h1 className="text-xl font-bold text-[#102A43]">
                Student Records (Isolated Demo Registry)
              </h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveStudentAdmin({
                    studentName: stuName,
                    enrollmentNumber: stuEnroll.toUpperCase(),
                    dateOfBirth: stuDob,
                    courseTitle: stuCourse,
                    admissionDate: new Date().toISOString().slice(0, 10),
                    status: 'active',
                    admitCardAvailable: true,
                    isDemoRecord: true,
                  });
                  setStuName('');
                  setStuEnroll('');
                  await loadAdminData();
                  setStatusBanner('Saved demo student record.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Student Name (Demo)"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="AMB-DEMO-2027-003"
                  value={stuEnroll}
                  onChange={(e) => setStuEnroll(e.target.value)}
                  className="px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
                <input
                  type="date"
                  required
                  value={stuDob}
                  onChange={(e) => setStuDob(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                >
                  Add Demo Student
                </button>
              </form>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {students.map((s) => (
                  <div key={s.enrollmentNumber} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-bold text-[#102A43]">{s.studentName}</p>
                      <p className="text-xs text-slate-500 font-mono">
                        {s.enrollmentNumber} · {s.courseTitle}
                      </p>
                    </div>
                    <span className="text-xs text-emerald-700 font-semibold">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CERTIFICATES & RESULTS */}
          {tab === 'verifications' && (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-[#102A43]">
                Certificate &amp; Result Verification Registry (Demo)
              </h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveCertificateAdmin({
                    certificateNumber: certNo.toUpperCase(),
                    studentDisplayName: certStudent,
                    courseTitle: certCourse,
                    issueDate: new Date().toISOString().slice(0, 10),
                    verificationStatus: certStatus,
                    isDemoRecord: true,
                  });
                  await saveResultAdmin({
                    enrollmentNumber: certNo.toUpperCase(),
                    studentDisplayName: certStudent,
                    courseTitle: certCourse,
                    resultStatus: 'Pass',
                    grade: 'A',
                    examinationDate: new Date().toISOString().slice(0, 10),
                    isDemoRecord: true,
                  });
                  setCertNo('');
                  setCertStudent('');
                  await loadAdminData();
                  setStatusBanner('Saved demo certificate & result record.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="CERT-DEMO-2027-200"
                  value={certNo}
                  onChange={(e) => setCertNo(e.target.value)}
                  className="px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Student Name"
                  value={certStudent}
                  onChange={(e) => setCertStudent(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={certCourse}
                  onChange={(e) => setCertCourse(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={certStatus}
                  onChange={(e) => setCertStatus(e.target.value as 'valid' | 'revoked')}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="valid">Valid</option>
                  <option value="revoked">Revoked</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                >
                  Save Certificate
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {certificates.map((c) => (
                  <div key={c.certificateNumber} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-mono font-bold text-[#102A43]">{c.certificateNumber}</p>
                      <p className="text-xs text-slate-600">
                        {c.studentDisplayName} · {c.courseTitle}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        c.verificationStatus === 'valid' ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {c.verificationStatus.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
              {results.length > 0 && (
                <p className="text-xs text-slate-500">
                  {results.length} demo examination result entries active in registry.
                </p>
              )}
            </div>
          )}

          {/* FACULTY */}
          {tab === 'faculty' && (
            <div className="space-y-5 max-w-3xl">
              <h1 className="text-xl font-bold text-[#102A43]">Faculty Profiles</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveFaculty({
                    id: `fac-${Date.now()}`,
                    name: facName,
                    designation: facDesig,
                    department: facDept,
                    status: 'published',
                    isVerified: true,
                  });
                  setFacName('');
                  setFacDesig('');
                  await onRefreshPublicData();
                  setStatusBanner('Faculty profile added.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Faculty Name"
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Designation"
                  value={facDesig}
                  onChange={(e) => setFacDesig(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                >
                  Add Faculty
                </button>
              </form>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {faculty.map((f) => (
                  <div key={f.id} className="p-4">
                    <p className="text-sm font-bold text-[#102A43]">{f.name}</p>
                    <p className="text-xs text-slate-600">
                      {f.designation} · {f.department}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTICES */}
          {tab === 'notices' && (
            <div className="space-y-5 max-w-3xl">
              <h1 className="text-xl font-bold text-[#102A43]">News &amp; Notices</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveNotice({
                    id: `notice-${Date.now()}`,
                    title: noticeTitle,
                    category: noticeCategory,
                    description: noticeDesc,
                    publicationDate: noticeDate,
                    status: 'published',
                    isArchiveReview: false,
                  });
                  setNoticeTitle('');
                  setNoticeDesc('');
                  await onRefreshPublicData();
                  setStatusBanner('Notice published.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Notice Title"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={noticeCategory}
                    onChange={(e) => setNoticeCategory(e.target.value)}
                    placeholder="Category (Admissions, Workshops)"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    type="date"
                    value={noticeDate}
                    onChange={(e) => setNoticeDate(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Announcement details..."
                  value={noticeDesc}
                  onChange={(e) => setNoticeDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                >
                  Publish Notice
                </button>
              </form>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {notices.map((n) => (
                  <div key={n.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#102A43]">{n.title}</p>
                      <p className="text-xs text-slate-500">
                        {n.category} · {n.publicationDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteNotice(n.id);
                        await onRefreshPublicData();
                        setStatusBanner('Notice removed.');
                      }}
                      className="text-red-600 hover:text-red-800"
                      aria-label="Delete notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY */}
          {tab === 'gallery' && (
            <div className="space-y-5 max-w-4xl">
              <h1 className="text-xl font-bold text-[#102A43]">Gallery Management</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveGalleryItem({
                    id: `gal-${Date.now()}`,
                    title: galTitle,
                    category: galCategory,
                    imageUrl: galUrl,
                    mediaType: 'photo',
                    caption: galCaption,
                    status: 'published',
                  });
                  setGalTitle('');
                  setGalUrl('');
                  setGalCaption('');
                  await onRefreshPublicData();
                  setStatusBanner('Gallery item published.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Photo Title"
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={galCategory}
                  onChange={(e) => setGalCategory(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {[
                    'Institute Campus',
                    'Classrooms',
                    'Computer Laboratory',
                    'CAD Training',
                    'Practical Workshops',
                    'Events',
                    'Seminars',
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Image Path or Approved URL"
                  value={galUrl}
                  onChange={(e) => setGalUrl(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Caption"
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-5 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg justify-self-start"
                >
                  Add Gallery Photo
                </button>
              </form>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {gallery.map((g) => (
                  <div key={g.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#102A43]">{g.title}</p>
                      <p className="text-xs text-slate-500">{g.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteGalleryItem(g.id);
                        await onRefreshPublicData();
                      }}
                      className="text-xs text-red-600 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS & FEEDBACK MODERATION */}
          {tab === 'testimonials' && (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-[#102A43]">
                Testimonials &amp; Student Feedback Moderation
              </h1>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {feedbackList.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No student feedback submissions yet.</p>
                ) : (
                  feedbackList.map((fb) => (
                    <div key={fb.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#102A43]">
                          {fb.studentName} · {fb.course} ({fb.rating}/5)
                        </p>
                        <p className="text-xs text-slate-600 mt-1">{fb.comments}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono">{fb.approvalStatus}</span>
                        {fb.id && fb.approvalStatus === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await moderateFeedback(fb.id!, 'approved');
                                await saveTestimonial({
                                  id: `fb-${fb.id}`,
                                  studentName: fb.studentName,
                                  course: fb.course,
                                  testimonial: fb.comments,
                                  approvalStatus: 'published',
                                  isSample: false,
                                });
                                await loadAdminData();
                                await onRefreshPublicData();
                              }}
                              className="px-3 py-1 bg-emerald-700 text-white text-xs rounded-lg"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await moderateFeedback(fb.id!, 'rejected');
                                await loadAdminData();
                              }}
                              className="px-3 py-1 border border-slate-300 text-xs rounded-lg"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {testimonials.map((t) => (
                  <div key={t.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#102A43]">{t.studentName}</p>
                      <p className="text-xs text-slate-600">{t.testimonial}</p>
                    </div>
                    <span className="text-xs text-slate-500">
                      {t.isSample ? 'Sample' : 'Approved'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PLACEMENTS & RESUMES */}
          {tab === 'placements' && (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-[#102A43]">
                Placements &amp; Submitted Resumes
              </h1>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F4F7FB] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Applicant</th>
                      <th className="py-3 px-4 font-semibold">Course</th>
                      <th className="py-3 px-4 font-semibold">Skills</th>
                      <th className="py-3 px-4 font-semibold">Resume File</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {resumes.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-5 text-slate-500 text-center">
                          No candidate resumes submitted yet.
                        </td>
                      </tr>
                    ) : (
                      resumes.map((r) => (
                        <tr key={r.id}>
                          <td className="py-3 px-4 font-medium text-[#102A43]">
                            {r.applicantName}
                            <div className="text-xs text-slate-500">{r.email}</div>
                          </td>
                          <td className="py-3 px-4">{r.course}</td>
                          <td className="py-3 px-4 text-xs text-slate-600">{r.skills}</td>
                          <td className="py-3 px-4 font-mono text-xs">{r.resumeFileName}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {placements.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#102A43]">{p.studentName}</p>
                      <p className="text-xs text-slate-600">
                        {p.jobRole} · {p.companyName} ({p.year})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await savePlacement({
                          ...p,
                          status: p.status === 'published' ? 'draft' : 'published',
                        });
                        await onRefreshPublicData();
                      }}
                      className="text-xs font-semibold text-[#2563EB]"
                    >
                      {p.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BRANCH MANAGEMENT */}
          {tab === 'branches' && (
            <div className="space-y-5">
              <h1 className="text-xl font-bold text-[#102A43]">Branch Applications</h1>
              <div className="space-y-4">
                {branchApps.map((app) => (
                  <div
                    key={app.id || app.applicationNumber}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-mono text-[#2563EB]">{app.applicationNumber}</p>
                      <h2 className="text-base font-bold text-[#102A43]">{app.branchName}</h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Director: {app.directorName} · {app.city}, {app.state} · {app.contactNumber}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Status: <strong>{app.applicationStatus}</strong>
                        {app.assignedBranchCode ? ` · Code: ${app.assignedBranchCode}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {(
                        [
                          'Under Review',
                          'Documents Required',
                          'Approved',
                          'Rejected',
                        ] as BranchApplicationStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={async () => {
                            if (!app.id || app.id.startsWith('demo-')) {
                              setStatusBanner('Submit a live branch application to test status transitions.');
                              return;
                            }
                            const code =
                              st === 'Approved'
                                ? app.assignedBranchCode || `AIMT-BR-${Math.floor(10 + Math.random() * 89)}`
                                : app.assignedBranchCode || '';
                            await updateBranchApplication(app, st, code);
                            await loadAdminData();
                            await onRefreshPublicData();
                            setStatusBanner(`Branch ${app.applicationNumber} -> ${st}`);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                            app.applicationStatus === st
                              ? 'bg-[#102A43] text-white border-[#102A43]'
                              : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DOWNLOADS */}
          {tab === 'downloads' && (
            <div className="space-y-4 max-w-3xl">
              <h1 className="text-xl font-bold text-[#102A43]">Downloads Management</h1>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {downloads.map((d) => (
                  <div key={d.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#102A43]">{d.title}</p>
                      <p className="text-xs text-slate-500">{d.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await saveDownload({
                          ...d,
                          status: d.status === 'published' ? 'draft' : 'published',
                        });
                        await onRefreshPublicData();
                      }}
                      className="text-xs font-semibold text-[#2563EB]"
                    >
                      {d.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEBSITE CMS & SETTINGS */}
          {tab === 'cms' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveSiteSettings(cmsDraft);
                await onRefreshPublicData();
                setStatusBanner('Website CMS & Academic Session settings saved.');
              }}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-4xl"
            >
              <h1 className="text-xl font-bold text-[#102A43]">Website CMS &amp; Settings</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.heroHeadline}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hero Supporting Text
                  </label>
                  <textarea
                    rows={2}
                    value={cmsDraft.heroSubheadline}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    About Institute Intro
                  </label>
                  <textarea
                    rows={3}
                    value={cmsDraft.aboutIntro}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, aboutIntro: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Director Name
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.directorName}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, directorName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Configurable Academic Session Year (used in Enquiry IDs)
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.academicSessionYear}
                    onChange={(e) =>
                      setCmsDraft({ ...cmsDraft, academicSessionYear: e.target.value })
                    }
                    className="w-full px-3 py-2 font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Campus Address
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.contactAddress}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, contactAddress: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg"
              >
                <Check className="w-4 h-4" />
                Publish CMS Changes
              </button>
            </form>
          )}

          {/* USERS, ROLES & AUDIT LOGS */}
          {tab === 'users' && (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-[#102A43]">Users, RBAC Roles &amp; Audit Logs</h1>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F4F7FB] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Email</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersList.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-3 px-4 font-medium">{u.fullName}</td>
                        <td className="py-3 px-4 text-slate-600">{u.email}</td>
                        <td className="py-3 px-4">
                          <select
                            value={u.role}
                            onChange={async (e) => {
                              await updateUserRoleAdmin(
                                u.uid,
                                e.target.value as UserRole,
                                u.fullName
                              );
                              await loadAdminData();
                              setStatusBanner(`Updated role for ${u.email}.`);
                            }}
                            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-mono"
                          >
                            {[
                              'super_admin',
                              'admission_manager',
                              'content_editor',
                              'branch_manager',
                              'student_services',
                              'student',
                            ].map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h2 className="text-sm font-bold text-[#102A43] mb-3">Recent Audit Trail</h2>
                <div className="space-y-2 text-xs">
                  {auditLogs.length === 0 ? (
                    <p className="text-slate-500">No audit entries logged yet.</p>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between py-1.5 border-b border-slate-100">
                        <span>
                          <strong className="font-mono">{log.action}</strong> — {log.summary}
                        </span>
                        <span className="text-slate-500">{log.userEmail}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
