import React, { useState } from 'react';
import { Briefcase, CheckCircle2, FileUp } from 'lucide-react';
import { submitResume } from '../services/firestoreService';
import { Course, PlacementRecord } from '../types';

interface PlacementsPageProps {
  placements: PlacementRecord[];
  courses: Course[];
}

export function PlacementsPage({ placements, courses }: PlacementsPageProps) {
  const [tab, setTab] = useState<'support' | 'guidance' | 'achievements' | 'resume' | 'industry'>(
    'support'
  );

  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState(courses[0]?.title || 'AutoCAD 2D & 3D');
  const [qualification, setQualification] = useState('');
  const [skills, setSkills] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleResumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!applicantName.trim() || !email.trim() || !phone.trim() || !skills.trim()) {
      setError('Please complete all required candidate fields.');
      return;
    }
    if (!resumeFileName.trim()) {
      setError('Please attach a PDF resume filename or document.');
      return;
    }
    if (!consentAccepted) {
      setError('Please accept the data consent checkbox.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitResume({
        applicantName,
        email,
        phone,
        course,
        qualification,
        skills,
        resumeFileName,
        consentAccepted: true,
      });
      setSubmittedId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit resume.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-[#F4F7FB] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            Career Readiness &amp; Placement Cell
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-3">
            Placement Support &amp; Career Services
          </h1>
          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            Practical interview preparation, technical portfolio guidance, and resume sharing for
            institute learners. No unrealistic or guaranteed job placement claims are made.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { id: 'support', label: 'Placement Support' },
              { id: 'guidance', label: 'Career Guidance' },
              { id: 'achievements', label: 'Student Achievements (Demo)' },
              { id: 'resume', label: 'Submit Resume' },
              { id: 'industry', label: 'Industry Training' },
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
        {tab === 'support' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: '01. Skill Portfolio Readiness',
                desc: 'Learners compile CAD drawing sheets, Revit models, Tally GST ledgers, or Python code projects during lab sessions.',
              },
              {
                title: '02. Resume & Interview Coaching',
                desc: 'Support structuring technical CVs and preparing for CAD drafting tests and practical operator interviews.',
              },
              {
                title: '03. Employer Opportunity Sharing',
                desc: 'Circulating verified local and regional job openings to registered candidates without guaranteeing employment.',
              },
            ].map((card) => (
              <div key={card.title} className="border border-slate-200 rounded-xl p-6 bg-white">
                <h2 className="text-base font-bold text-[#102A43] mb-2">{card.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'guidance' && (
          <div className="max-w-3xl space-y-4">
            <h2 className="text-2xl font-bold text-[#102A43]">Career Guidance Tracks</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Counsellors assist students in pairing complementary skills—for instance combining
              AutoCAD Civil with Revit Architecture for construction documentation roles, or pairing
              ADCA with Tally &amp; GST for office accounting positions.
            </p>
          </div>
        )}

        {tab === 'achievements' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#102A43]">
                Sample Placement &amp; Achievement Records (DEMO)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Placeholder demonstration records shown until institute management uploads verified
                alumni placement confirmations.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {placements.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-xl p-6 bg-white">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2 tabular-nums">
                    <span>{p.year}</span>
                    {p.isDemoRecord && (
                      <span className="text-amber-700 font-semibold">DEMO RECORD</span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#102A43]">{p.studentName}</h3>
                  <p className="text-sm text-[#2563EB] font-medium mt-0.5">{p.jobRole}</p>
                  <p className="text-xs text-slate-600 mt-1">{p.companyName}</p>
                  <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
                    Programme: {p.course}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'resume' && (
          <div className="max-w-3xl bg-[#F4F7FB] border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-xl font-bold text-[#102A43]">Submit Candidate Resume</h2>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Submitted resumes are stored securely and restricted strictly to authorized placement
              and administrative staff.
            </p>

            {submittedId ? (
              <div className="bg-white border border-emerald-200 rounded-xl p-6">
                <div className="flex items-center gap-2 text-emerald-700 font-bold mb-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Resume Submitted Successfully</span>
                </div>
                <p className="text-sm text-slate-600">
                  Reference ID: <span className="font-mono">{submittedId}</span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleResumeSubmit} className="space-y-4">
                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                    {error}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Course Completed *
                    </label>
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      {courses.slice(0, 30).map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g., Polytechnic Mechanical / B.Com / 12th"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Technical Skills *
                  </label>
                  <input
                    type="text"
                    required
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g., AutoCAD 2D/3D, Revit, MS Excel, Tally GST"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Resume PDF File *
                  </label>
                  <label className="flex items-center gap-3 px-4 py-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#2563EB]">
                    <FileUp className="w-4 h-4 text-[#2563EB]" />
                    <span className="text-xs text-slate-600">
                      {resumeFileName || 'Select PDF file (metadata recorded for demo review)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => setResumeFileName(e.target.files?.[0]?.name || '')}
                    />
                  </label>
                </div>
                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <span>
                    I consent to sharing my resume details with the Ambition Institute placement
                    coordination desk.
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#102A43] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Resume'}
                </button>
              </form>
            )}
          </div>
        )}

        {tab === 'industry' && (
          <div className="max-w-3xl space-y-4">
            <h2 className="text-2xl font-bold text-[#102A43]">Industry Training Orientation</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Corporate-style drafting exercises, safety audit simulations, and workshop maintenance
              drills introduce learners to workplace documentation standards before entering field or
              studio positions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
