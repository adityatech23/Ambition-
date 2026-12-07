import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { submitAdmissionEnquiry } from '../services/firestoreService';
import { Course, PageRoute, SiteSettingsData } from '../types';

interface AdmissionsPageProps {
  courses: Course[];
  settings: SiteSettingsData;
  preselectedCourseId?: string;
  onNavigate: (route: PageRoute, param?: string) => void;
}

export function AdmissionsPage({
  courses,
  settings,
  preselectedCourseId,
  onNavigate,
}: AdmissionsPageProps) {
  const initialCourse =
    courses.find((c) => c.id === preselectedCourseId) ||
    courses.find((c) => c.status === 'active') ||
    courses[0];

  const [studentName, setStudentName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [qualification, setQualification] = useState('12th Pass');
  const [passingYear, setPassingYear] = useState('2026');
  const [courseId, setCourseId] = useState(initialCourse?.id || '');
  const [preferredBatch, setPreferredBatch] = useState('Morning (8:00 AM – 10:00 AM)');
  const [trainingMode, setTrainingMode] = useState('Offline Lab (Azamgarh Campus)');
  const [city, setCity] = useState('Azamgarh');
  const [stateName, setStateName] = useState('Uttar Pradesh');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiryNo, setSubmittedEnquiryNo] = useState<string | null>(null);

  const selectedCourse = courses.find((c) => c.id === courseId) || initialCourse;

  const validate = (): string | null => {
    if (studentName.trim().length < 2) return 'Please enter the student full name.';
    if (!/^[0-9+\-\s]{8,16}$/.test(mobile.trim())) return 'Please enter a valid 10-digit mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email address.';
    if (!qualification.trim()) return 'Please select or enter highest qualification.';
    if (!selectedCourse) return 'Please choose an interested course.';
    if (!city.trim() || !stateName.trim()) return 'Please provide your city and state.';
    if (!consentAccepted) return 'Please accept the privacy consent before submitting.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    setSubmitting(true);
    try {
      const enquiryNumber = await submitAdmissionEnquiry(
        {
          studentName,
          mobile,
          whatsapp,
          email,
          dob,
          gender,
          qualification,
          passingYear,
          courseId: selectedCourse.id,
          courseTitle: selectedCourse.title,
          preferredBatch,
          trainingMode,
          city,
          state: stateName,
          message,
          consentAccepted: true,
        },
        settings.academicSessionYear || '2027'
      );
      setSubmittedEnquiryNo(enquiryNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppEnquiry = () => {
    const text = encodeURIComponent(
      `Hello Ambition Institute, I am interested in ${selectedCourse?.title || 'a training programme'}. Name: ${studentName || 'Prospective Student'}, City: ${city}, Mobile: ${mobile}.`
    );
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-[#F4F7FB] min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            Session {settings.academicSessionYear} Admissions Desk
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-3">
            Admission Enquiry Form
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            Submit your course preferences and educational details. Our Azamgarh counselling desk
            tracks every enquiry in the administrative dashboard with a unique reference number.
          </p>
        </div>

        {submittedEnquiryNo ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
            <div className="flex items-center gap-3 text-emerald-700 mb-4">
              <CheckCircle2 className="w-7 h-7" />
              <h2 className="text-2xl font-bold text-[#102A43]">
                Admission Enquiry Submitted
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Your enquiry has been recorded in the database for{' '}
              <strong className="text-[#102A43]">{selectedCourse?.title}</strong>. Please save your
              reference ID for follow-up communication:
            </p>
            <div className="bg-[#F4F7FB] border border-slate-200 rounded-lg p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Enquiry Reference ID</p>
                <p className="text-xl font-mono font-bold text-[#102A43] tabular-nums mt-0.5">
                  {submittedEnquiryNo}
                </p>
              </div>
              <div className="text-xs text-slate-600">
                <p>Student: {studentName}</p>
                <p>Status: New · Counselling Desk Notified</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmittedEnquiryNo(null);
                  setStudentName('');
                  setMobile('');
                  setEmail('');
                  setMessage('');
                  setConsentAccepted(false);
                }}
                className="px-5 py-2.5 bg-[#102A43] text-white text-sm font-medium rounded-lg"
              >
                Submit Another Enquiry
              </button>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="px-5 py-2.5 border border-slate-300 text-[#102A43] text-sm font-medium rounded-lg"
              >
                Browse Courses
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg p-4">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as mobile if applicable"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Date of Birth (Optional)
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Gender (Optional)
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Highest Qualification *
                </label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="10th Pass">10th Pass</option>
                  <option value="12th Pass">12th Pass</option>
                  <option value="ITI">ITI</option>
                  <option value="Polytechnic / Diploma">Polytechnic / Diploma</option>
                  <option value="Graduate (B.A / B.Sc / B.Com)">Graduate (B.A / B.Sc / B.Com)</option>
                  <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                  <option value="Post Graduate">Post Graduate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Passing Year
                </label>
                <input
                  type="text"
                  value={passingYear}
                  onChange={(e) => setPassingYear(e.target.value)}
                  placeholder="e.g., 2025"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Interested Course *
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {courses
                    .filter((c) => c.status !== 'archived')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.courseCode}) —{' '}
                        {c.status === 'active' ? 'Verified Active' : 'Pending Confirmation'}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Batch
                </label>
                <select
                  value={preferredBatch}
                  onChange={(e) => setPreferredBatch(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="Morning (8:00 AM – 10:00 AM)">Morning (8:00 AM – 10:00 AM)</option>
                  <option value="Mid-Day (11:00 AM – 1:00 PM)">Mid-Day (11:00 AM – 1:00 PM)</option>
                  <option value="Afternoon (2:00 PM – 4:00 PM)">Afternoon (2:00 PM – 4:00 PM)</option>
                  <option value="Evening (4:30 PM – 6:30 PM)">Evening (4:30 PM – 6:30 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Training Mode
                </label>
                <select
                  value={trainingMode}
                  onChange={(e) => setTrainingMode(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="Offline Lab (Azamgarh Campus)">Offline Lab (Azamgarh Campus)</option>
                  <option value="Hybrid Theory + Campus Lab">Hybrid Theory + Campus Lab</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">State *</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Questions / Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share any questions regarding batch timings, prerequisites, or lab sessions..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-[#102A43]"
                />
                <span>
                  I consent to Ambition Institute of Management &amp; Technology storing my enquiry
                  details solely for admission counselling and academic follow-up.
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#102A43] hover:bg-[#1a3e61] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
              <button
                type="button"
                onClick={handleWhatsAppEnquiry}
                className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp Enquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
