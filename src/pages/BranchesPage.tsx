import React, { useState } from 'react';
import { Building2, CheckCircle2, MapPin } from 'lucide-react';
import { submitBranchApplication } from '../services/firestoreService';
import { BranchRecord, SiteSettingsData } from '../types';

interface BranchesPageProps {
  branches: BranchRecord[];
  settings: SiteSettingsData;
}

export function BranchesPage({ branches, settings }: BranchesPageProps) {
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [directorName, setDirectorName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Uttar Pradesh');
  const [proposedCourses, setProposedCourses] = useState('');
  const [infrastructureDetails, setInfrastructureDetails] = useState('');
  const [supportingDocName, setSupportingDocName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [appNumber, setAppNumber] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!branchName.trim() || !directorName.trim() || !contactNumber.trim() || !email.trim()) {
      setError('Please fill in all required branch and director details.');
      return;
    }

    setSubmitting(true);
    try {
      const num = await submitBranchApplication(
        {
          branchName,
          address,
          directorName,
          contactNumber,
          email,
          city,
          state: stateName,
          proposedCourses,
          infrastructureDetails,
          supportingDocName,
          message,
        },
        settings.academicSessionYear || '2027'
      );
      setAppNumber(num);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit branch application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] mb-2">
            Training Center Network &amp; Expansion
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#102A43] tracking-tight mb-3">
            Authorized Branches &amp; Registration
          </h1>
          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            View approved campuses or submit an institutional partnership application. Note: No
            financial deposits or bank credentials are collected through this public form.
          </p>
        </div>

        {/* Approved Branches */}
        <section>
          <h2 className="text-xl font-bold text-[#102A43] mb-4">Approved Centers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {branches.map((br) => (
              <div key={br.id} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="font-mono text-[#2563EB] font-semibold">{br.branchCode}</span>
                  <span className="text-emerald-700 font-semibold">Approved</span>
                </div>
                <h3 className="text-base font-bold text-[#102A43] mb-1">{br.branchName}</h3>
                <p className="text-xs text-slate-600 mb-3">Center Head: {br.directorName}</p>
                <div className="flex items-start gap-2 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-[#F97316] shrink-0 mt-0.5" />
                  <span>
                    {br.address ? `${br.address}, ` : ''}
                    {br.city}, {br.state}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Branch Registration Form */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-4xl">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-xl font-bold text-[#102A43]">New Branch Registration Application</h2>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Applications are reviewed by the Branch Management team in the admin console.
          </p>

          {appNumber ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
              <div className="flex items-center gap-2 text-emerald-800 font-bold mb-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Branch Application Received</span>
              </div>
              <p className="text-sm text-emerald-900">
                Application Reference: <strong className="font-mono">{appNumber}</strong> (Status:
                New Application)
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {error}
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Proposed Branch Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Branch Director Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={directorName}
                    onChange={(e) => setDirectorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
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
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Branch Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Proposed Courses
                </label>
                <input
                  type="text"
                  value={proposedCourses}
                  onChange={(e) => setProposedCourses(e.target.value)}
                  placeholder="e.g., AutoCAD, DCA, ADCA, Tally & GST"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Infrastructure Details (Workstations, Classroom Area)
                </label>
                <textarea
                  rows={2}
                  value={infrastructureDetails}
                  onChange={(e) => setInfrastructureDetails(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Supporting Document (Optional)
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.png"
                  onChange={(e) => setSupportingDocName(e.target.files?.[0]?.name || '')}
                  className="text-xs text-slate-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Additional Message
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#102A43] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Branch Application'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
