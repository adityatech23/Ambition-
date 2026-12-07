import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Printer,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DEMO_STUDENTS } from '../data/seedCatalog';
import {
  submitStudentFeedback,
  verifyDemoCertificate,
  verifyDemoEnrollment,
  verifyDemoResult,
} from '../services/firestoreService';
import {
  CertificateVerificationRecord,
  DownloadItem,
  EnrollmentVerificationRecord,
  NoticeItem,
  StudentRecord,
  StudentResultRecord,
} from '../types';

export type StudentZoneTab =
  | 'login'
  | 'admit-card'
  | 'enrollment'
  | 'certificate'
  | 'result'
  | 'downloads'
  | 'calendar'
  | 'feedback';

interface StudentZonePageProps {
  initialTab?: string;
  notices: NoticeItem[];
  downloads: DownloadItem[];
}

export function StudentZonePage({
  initialTab,
  notices,
  downloads,
}: StudentZonePageProps) {
  const validTabs: StudentZoneTab[] = [
    'login',
    'admit-card',
    'enrollment',
    'certificate',
    'result',
    'downloads',
    'calendar',
    'feedback',
  ];
  const [tab, setTab] = useState<StudentZoneTab>(
    validTabs.includes(initialTab as StudentZoneTab)
      ? (initialTab as StudentZoneTab)
      : 'login'
  );

  // Demo Student Session State
  const [demoStudent, setDemoStudent] = useState<StudentRecord | null>(null);
  const [loginEnroll, setLoginEnroll] = useState('AMB-DEMO-2027-001');
  const [loginDob, setLoginDob] = useState('2003-05-14');
  const [loginError, setLoginError] = useState('');

  // Simple math verification challenge
  const [challengeA] = useState(4);
  const [challengeB] = useState(3);

  // Enrollment Verification
  const [enrollInput, setEnrollInput] = useState('');
  const [enrollDob, setEnrollDob] = useState('');
  const [enrollChallenge, setEnrollChallenge] = useState('');
  const [enrollResult, setEnrollResult] = useState<EnrollmentVerificationRecord | 'not_found' | null>(null);
  const [enrollErr, setEnrollErr] = useState('');

  // Certificate Verification
  const [certInput, setCertInput] = useState('');
  const [certChallenge, setCertChallenge] = useState('');
  const [certResult, setCertResult] = useState<CertificateVerificationRecord | 'not_found' | null>(null);
  const [certErr, setCertErr] = useState('');

  // Result Verification
  const [resEnrollInput, setResEnrollInput] = useState('');
  const [resRecord, setResRecord] = useState<StudentResultRecord | 'not_found' | null>(null);

  // Student Feedback
  const [fbName, setFbName] = useState('');
  const [fbCourse, setFbCourse] = useState('AutoCAD 2D & 3D');
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');
  const [fbSuccess, setFbSuccess] = useState(false);
  const [fbErr, setFbErr] = useState('');

  const handleDemoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const found = DEMO_STUDENTS.find(
      (s) =>
        s.enrollmentNumber.toUpperCase() === loginEnroll.trim().toUpperCase() &&
        s.dateOfBirth === loginDob.trim()
    );
    if (!found) {
      setLoginError(
        'No matching sample demo record found. Try AMB-DEMO-2027-001 (DOB: 2003-05-14).'
      );
      return;
    }
    setDemoStudent(found);
  };

  const handleVerifyEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollErr('');
    setEnrollResult(null);
    if (Number(enrollChallenge) !== challengeA + challengeB) {
      setEnrollErr('Verification challenge answer is incorrect.');
      return;
    }
    const found = await verifyDemoEnrollment(enrollInput, enrollDob);
    setEnrollResult(found || 'not_found');
  };

  const handleVerifyCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCertErr('');
    setCertResult(null);
    if (Number(certChallenge) !== challengeA + challengeB) {
      setCertErr('Verification challenge answer is incorrect.');
      return;
    }
    const found = await verifyDemoCertificate(certInput);
    setCertResult(found || 'not_found');
  };

  const handleVerifyResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = await verifyDemoResult(resEnrollInput);
    setResRecord(found || 'not_found');
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbErr('');
    if (fbName.trim().length < 2 || fbComment.trim().length < 5) {
      setFbErr('Please provide your name and detailed feedback.');
      return;
    }
    try {
      await submitStudentFeedback({
        studentName: fbName,
        course: fbCourse,
        rating: fbRating,
        comments: fbComment,
      });
      setFbSuccess(true);
      setFbName('');
      setFbComment('');
    } catch (err) {
      setFbErr(err instanceof Error ? err.message : 'Unable to submit feedback.');
    }
  };

  const tabs: { id: StudentZoneTab; label: string }[] = [
    { id: 'login', label: 'Student Login' },
    { id: 'admit-card', label: 'Admit Card' },
    { id: 'enrollment', label: 'Verify Enrollment' },
    { id: 'certificate', label: 'Verify Certificate' },
    { id: 'result', label: 'Result Lookup' },
    { id: 'downloads', label: 'Downloads' },
    { id: 'calendar', label: 'Academic Calendar' },
    { id: 'feedback', label: 'Feedback' },
  ];

  return (
    <div className="bg-[#F4F7FB] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Mandatory Demo Isolation Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900">
            <strong className="font-semibold">
              ISOLATED DEMONSTRATION STUDENT ZONE — SAMPLE RECORDS ONLY:
            </strong>{' '}
            This portal demonstrates Student Login, Enrollment Verification, Certificate Lookup, and
            Admit Card workflows using fictional sample records (e.g.,{' '}
            <code className="font-mono">AMB-DEMO-2027-001</code>,{' '}
            <code className="font-mono">CERT-DEMO-2027-101</code>). It is not connected to the live
            legacy student database.
          </div>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#102A43] tracking-tight mb-2">Student Zone</h1>
          <p className="text-sm sm:text-base text-slate-600">
            Modernized student services, verification interfaces, downloads, and feedback portal.
          </p>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-[#102A43] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. Student Login & Dashboard */}
        {tab === 'login' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {!demoStudent ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <form onSubmit={handleDemoLogin} className="lg:col-span-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#102A43] mb-2">
                    <Lock className="w-5 h-5 text-[#2563EB]" />
                    <h2 className="text-xl font-bold">Student Portal Sign In (Demo)</h2>
                  </div>
                  {loginError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                      {loginError}
                    </p>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Enrollment Number
                    </label>
                    <input
                      type="text"
                      value={loginEnroll}
                      onChange={(e) => setLoginEnroll(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Date of Birth (Access Passcode)
                    </label>
                    <input
                      type="date"
                      value={loginDob}
                      onChange={(e) => setLoginDob(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg hover:bg-[#193b5c]"
                    >
                      Open Demo Dashboard
                    </button>
                    <span className="text-xs text-slate-500">
                      Forgot Password? Contact Campus Desk
                    </span>
                  </div>
                </form>

                <div className="lg:col-span-6 bg-[#F4F7FB] border border-slate-200 rounded-xl p-6">
                  <h3 className="text-sm font-bold text-[#102A43] mb-3">
                    Demo Credentials for Presentation
                  </h3>
                  <div className="space-y-3 text-xs text-slate-600 font-mono">
                    <div className="bg-white border border-slate-200 rounded-lg p-3">
                      <p className="font-sans font-semibold text-[#102A43]">Sample Student 1</p>
                      <p>Enrollment: AMB-DEMO-2027-001</p>
                      <p>DOB: 2003-05-14</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-3">
                      <p className="font-sans font-semibold text-[#102A43]">Sample Student 2</p>
                      <p>Enrollment: AMB-DEMO-2027-002</p>
                      <p>DOB: 2002-11-22</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#F97316]">
                      DEMO STUDENT DASHBOARD · NOT A LIVE RECORD
                    </p>
                    <h2 className="text-2xl font-bold text-[#102A43] mt-1">
                      {demoStudent.studentName}
                    </h2>
                    <p className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                      {demoStudent.enrollmentNumber} · {demoStudent.courseTitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDemoStudent(null)}
                    className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg hover:bg-slate-50 self-start"
                  >
                    Sign Out Demo
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="border border-slate-200 rounded-xl p-5 bg-[#F4F7FB]">
                    <p className="text-xs text-slate-500">Registered Course</p>
                    <p className="text-base font-bold text-[#102A43] mt-1">
                      {demoStudent.courseTitle}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Batch: {demoStudent.batchTiming}
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-5 bg-[#F4F7FB]">
                    <p className="text-xs text-slate-500">Admit Card Status</p>
                    <p className="text-base font-bold text-emerald-700 mt-1">
                      {demoStudent.admitCardAvailable ? 'Available (Demo)' : 'Not Released'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('admit-card')}
                      className="text-xs font-semibold text-[#2563EB] hover:underline mt-2"
                    >
                      View &amp; Print Admit Card
                    </button>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-5 bg-[#F4F7FB]">
                    <p className="text-xs text-slate-500">Notices &amp; Downloads</p>
                    <p className="text-base font-bold text-[#102A43] mt-1 tabular-nums">
                      {notices.length} Notices · {downloads.length} Files
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('downloads')}
                      className="text-xs font-semibold text-[#2563EB] hover:underline mt-2"
                    >
                      Open Important Downloads
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. Admit Card Download */}
        {tab === 'admit-card' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#102A43] mb-2">
              Download Admit Card (Demo Preview)
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              {demoStudent
                ? 'Showing sample admit card for your active demo session.'
                : 'Sign in via Student Login (or preview using sample student AMB-DEMO-2027-001 below).'}
            </p>

            {(() => {
              const stu = demoStudent || DEMO_STUDENTS[0];
              return (
                <div className="border border-slate-300 rounded-xl p-6 bg-[#F4F7FB] max-w-2xl">
                  <div className="flex items-center justify-between border-b border-slate-300 pb-4 mb-4">
                    <div>
                      <p className="text-xs font-bold text-[#F97316]">
                        SAMPLE DEMO ADMIT CARD — NOT FOR OFFICIAL EXAM USE
                      </p>
                      <h3 className="text-lg font-bold text-[#102A43] mt-1">
                        Ambition Institute of Management &amp; Technology
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Admit Card
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Student Name</p>
                      <p className="font-semibold text-[#102A43]">{stu.studentName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Enrollment Number</p>
                      <p className="font-mono font-semibold text-[#102A43]">{stu.enrollmentNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Programme</p>
                      <p className="font-semibold text-[#102A43]">{stu.courseTitle}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Exam Date &amp; Center</p>
                      <p className="font-semibold text-[#102A43]">
                        {stu.examDate} · {stu.examCenter}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* 3. Enrollment Verification */}
        {tab === 'enrollment' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl">
            <h2 className="text-xl font-bold text-[#102A43] mb-2">
              Enrollment Verification (Demo)
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Verify sample enrollment status by entering Enrollment Number, Date of Birth, and the
              verification check. Demo IDs: <code className="font-mono">AMB-DEMO-2027-001</code>{' '}
              (DOB <code className="font-mono">2003-05-14</code>).
            </p>
            <form onSubmit={handleVerifyEnrollment} className="space-y-4">
              {enrollErr && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                  {enrollErr}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Enrollment Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollInput}
                    onChange={(e) => setEnrollInput(e.target.value)}
                    placeholder="AMB-DEMO-2027-001"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={enrollDob}
                    onChange={(e) => setEnrollDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="max-w-xs">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Verification Challenge: What is {challengeA} + {challengeB}? *
                </label>
                <input
                  type="number"
                  required
                  value={enrollChallenge}
                  onChange={(e) => setEnrollChallenge(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg"
              >
                Verify Enrollment
              </button>
            </form>

            {enrollResult && (
              <div className="mt-6 border border-slate-200 rounded-xl p-5 bg-[#F4F7FB]">
                {enrollResult === 'not_found' ? (
                  <p className="text-sm font-semibold text-red-700">
                    Enrollment record not found or Date of Birth does not match.
                  </p>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Demo Enrollment Found ({enrollResult.status.toUpperCase()})</span>
                    </div>
                    <p>
                      <strong>Student:</strong> {enrollResult.studentDisplayName}
                    </p>
                    <p>
                      <strong>Course:</strong> {enrollResult.courseTitle}
                    </p>
                    <p>
                      <strong>Session:</strong> {enrollResult.session}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. Certificate Verification */}
        {tab === 'certificate' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl">
            <h2 className="text-xl font-bold text-[#102A43] mb-2">
              Certificate Verification (Demo)
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Minimal-disclosure authenticity lookup. Discloses only certificate status, name,
              course, and issue date—never DOB, phone, or address. Try{' '}
              <code className="font-mono">CERT-DEMO-2027-101</code> (Valid) or{' '}
              <code className="font-mono">CERT-DEMO-2027-999</code> (Revoked).
            </p>

            <form onSubmit={handleVerifyCertificate} className="space-y-4">
              {certErr && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                  {certErr}
                </p>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Certificate Number *
                </label>
                <input
                  type="text"
                  required
                  value={certInput}
                  onChange={(e) => setCertInput(e.target.value)}
                  placeholder="CERT-DEMO-2027-101"
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div className="max-w-xs">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Verification Challenge: What is {challengeA} + {challengeB}? *
                </label>
                <input
                  type="number"
                  required
                  value={certChallenge}
                  onChange={(e) => setCertChallenge(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg"
              >
                Verify Certificate
              </button>
            </form>

            {certResult && (
              <div className="mt-6 border border-slate-200 rounded-xl p-5 bg-[#F4F7FB]">
                {certResult === 'not_found' ? (
                  <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                    <ShieldAlert className="w-5 h-5 text-amber-600" />
                    <span>Certificate Not Found in demonstration registry.</span>
                  </div>
                ) : certResult.verificationStatus === 'revoked' ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-red-700 font-bold">
                      <ShieldAlert className="w-5 h-5" />
                      <span>Certificate Revoked (Demo Record)</span>
                    </div>
                    <p>Certificate Number: {certResult.certificateNumber}</p>
                    <p>Course: {certResult.courseTitle}</p>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold">
                      <ShieldCheck className="w-5 h-5" />
                      <span>Certificate Valid (Sample Demonstration Record)</span>
                    </div>
                    <p>
                      <strong>Certificate No:</strong>{' '}
                      <span className="font-mono">{certResult.certificateNumber}</span>
                    </p>
                    <p>
                      <strong>Holder Name:</strong> {certResult.studentDisplayName}
                    </p>
                    <p>
                      <strong>Course:</strong> {certResult.courseTitle}
                    </p>
                    <p>
                      <strong>Issue Date:</strong> {certResult.issueDate}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. Result Verification */}
        {tab === 'result' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl">
            <h2 className="text-xl font-bold text-[#102A43] mb-2">Result Verification (Demo)</h2>
            <p className="text-sm text-slate-600 mb-6">
              Enter a sample enrollment number such as{' '}
              <code className="font-mono">AMB-DEMO-2027-001</code> or{' '}
              <code className="font-mono">AMB-DEMO-2027-002</code>.
            </p>
            <form onSubmit={handleVerifyResult} className="flex flex-wrap gap-3">
              <input
                type="text"
                required
                value={resEnrollInput}
                onChange={(e) => setResEnrollInput(e.target.value)}
                placeholder="Enter Enrollment Number"
                className="flex-1 min-w-[220px] px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg"
              >
                Lookup Result
              </button>
            </form>

            {resRecord && (
              <div className="mt-6 border border-slate-200 rounded-xl p-5 bg-[#F4F7FB]">
                {resRecord === 'not_found' ? (
                  <p className="text-sm font-semibold text-red-700">
                    No sample examination result found for that enrollment number.
                  </p>
                ) : (
                  <div className="space-y-1.5 text-sm">
                    <p className="text-xs font-semibold text-[#F97316]">SAMPLE DEMO RESULT</p>
                    <p className="text-base font-bold text-[#102A43]">
                      {resRecord.studentDisplayName}
                    </p>
                    <p>Course: {resRecord.courseTitle}</p>
                    <p>
                      Result: <strong>{resRecord.resultStatus}</strong>{' '}
                      {resRecord.grade ? `(${resRecord.grade})` : ''}
                    </p>
                    <p className="text-xs text-slate-500">
                      Exam Date: {resRecord.examinationDate}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 6. Important Downloads */}
        {tab === 'downloads' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#102A43] mb-2">Important Downloads</h2>
            <p className="text-sm text-slate-600 mb-6">
              Prospectus, syllabus outlines, admission checklists, and circulars managed by CMS.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {downloads.map((dl) => (
                <div
                  key={dl.id}
                  className="border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">{dl.category}</p>
                    <h3 className="text-base font-bold text-[#102A43] mt-1">{dl.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {dl.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob(
                        [
                          `${dl.title}\nCategory: ${dl.category}\n\n${dl.description || ''}\n\nAmbition Institute of Management & Technology (Demo Document Summary)`,
                        ],
                        { type: 'text/plain;charset=utf-8' }
                      );
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${dl.id}.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F4F7FB] hover:bg-slate-200 text-[#102A43] text-xs font-semibold rounded-lg shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Summary
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. Academic Calendar */}
        {tab === 'calendar' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-xl font-bold text-[#102A43]">
                Academic Calendar (Sample / Pending Confirmation)
              </h2>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Illustrative intake and assessment windows subject to official confirmation by the
              Academic Office.
            </p>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
              {[
                { month: 'January', event: 'Winter CAD, Python & Tally GST Batch Intake' },
                { month: 'March', event: 'Internal Practical Lab Evaluations & Project Reviews' },
                { month: 'July', event: 'Annual DCA / ADCA / Industrial Safety Session Intake' },
                { month: 'November', event: 'Technical Design Workshop & Seminar Week' },
              ].map((row) => (
                <div key={row.month} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#102A43]">{row.month}</span>
                  <span className="text-sm text-slate-600">{row.event}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. Student Feedback */}
        {tab === 'feedback' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-xl font-bold text-[#102A43]">Student Feedback Submission</h2>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Feedback is reviewed by institute staff in the admin dashboard before any public
              publication.
            </p>
            {fbSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-sm text-emerald-900">
                Thank you! Your feedback has been submitted for administrative review.
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                {fbErr && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                    {fbErr}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fbName}
                    onChange={(e) => setFbName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Course Attended
                    </label>
                    <input
                      type="text"
                      value={fbCourse}
                      onChange={(e) => setFbCourse(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Rating (1–5)
                    </label>
                    <select
                      value={fbRating}
                      onChange={(e) => setFbRating(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Feedback Comments *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={fbComment}
                    onChange={(e) => setFbComment(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg"
                >
                  Submit Feedback
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
