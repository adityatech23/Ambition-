import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEMO_CERTIFICATES,
  DEMO_ENROLLMENT_VERIFICATIONS,
  DEMO_RESULTS,
  DEMO_STUDENTS,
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
} from '../data/seedCatalog';
import { OperationType, auth, db, handleFirestoreError } from '../lib/firebase';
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
  EnrollmentVerificationRecord,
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

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export async function logAuditEvent(
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = makeSafeId('audit');
  const path = `audit_logs/${id}`;
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      userId: user.uid,
      userEmail: user.email || 'staff@ambitioncad.org',
      action: action.slice(0, 120),
      entityType: entityType.slice(0, 80),
      entityId: entityId.slice(0, 128),
      summary: summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }
}

// --- Public Site Content Fetchers (merge Firestore with initial catalog) ---

export async function fetchSiteSettings(): Promise<SiteSettingsData> {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'institute_config'));
    if (snap.exists()) {
      const payload = snap.data()?.data as Partial<SiteSettingsData> | undefined;
      if (payload) {
        return { ...DEFAULT_SITE_SETTINGS, ...payload };
      }
    }
    return DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(data: SiteSettingsData): Promise<void> {
  const path = 'site_settings/institute_config';
  try {
    await setDoc(doc(db, 'site_settings', 'institute_config'), {
      settingKey: 'institute_config',
      data,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('UPDATE_SITE_SETTINGS', 'site_settings', 'institute_config', 'Updated institute CMS settings');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchCategories(): Promise<CourseCategory[]> {
  try {
    const q = query(collection(db, 'course_categories'), orderBy('sortOrder', 'asc'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_CATEGORIES;
    return snap.docs.map((d) => d.data() as CourseCategory);
  } catch {
    return INITIAL_CATEGORIES;
  }
}

export async function fetchCourses(includeArchived = false): Promise<Course[]> {
  try {
    const q = includeArchived
      ? query(collection(db, 'courses'), limit(200))
      : query(
          collection(db, 'courses'),
          where('status', 'in', ['active', 'pending_confirmation']),
          limit(200)
        );
    const snap = await getDocs(q);
    if (snap.empty) {
      return includeArchived
        ? INITIAL_COURSES
        : INITIAL_COURSES.filter((c) => c.status !== 'archived');
    }
    return snap.docs.map((d) => d.data() as Course);
  } catch {
    return includeArchived
      ? INITIAL_COURSES
      : INITIAL_COURSES.filter((c) => c.status !== 'archived');
  }
}

export async function saveCourse(course: Course): Promise<void> {
  const path = `courses/${course.id}`;
  try {
    await setDoc(doc(db, 'courses', course.id), {
      ...course,
      syllabus: (course.syllabus || []).slice(0, 25),
      skills: (course.skills || []).slice(0, 20),
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('SAVE_COURSE', 'courses', course.id, `Saved course ${course.title}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCourse(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
    await logAuditEvent('DELETE_COURSE', 'courses', courseId, `Deleted course ${courseId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCategory(cat: CourseCategory): Promise<void> {
  const path = `course_categories/${cat.id}`;
  try {
    await setDoc(doc(db, 'course_categories', cat.id), {
      ...cat,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('SAVE_CATEGORY', 'course_categories', cat.id, `Saved category ${cat.name}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchNotices(adminMode = false): Promise<NoticeItem[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'notices'), limit(100))
      : query(collection(db, 'notices'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_NOTICES;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NoticeItem, 'id'>) }));
  } catch {
    return INITIAL_NOTICES;
  }
}

export async function saveNotice(notice: NoticeItem): Promise<void> {
  const path = `notices/${notice.id}`;
  try {
    const { id, ...rest } = notice;
    await setDoc(doc(db, 'notices', id), rest);
    await logAuditEvent('SAVE_NOTICE', 'notices', id, `Saved notice ${notice.title}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteNotice(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notices', id));
    await logAuditEvent('DELETE_NOTICE', 'notices', id, `Deleted notice ${id}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `notices/${id}`);
  }
}

export async function fetchFaculty(adminMode = false): Promise<FacultyMember[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'faculty'), limit(50))
      : query(collection(db, 'faculty'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_FACULTY;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FacultyMember, 'id'>) }));
  } catch {
    return INITIAL_FACULTY;
  }
}

export async function saveFaculty(member: FacultyMember): Promise<void> {
  const { id, ...rest } = member;
  try {
    await setDoc(doc(db, 'faculty', id), rest);
    await logAuditEvent('SAVE_FACULTY', 'faculty', id, `Saved faculty ${member.name}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `faculty/${id}`);
  }
}

export async function fetchGallery(adminMode = false): Promise<GalleryItem[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'gallery'), limit(100))
      : query(collection(db, 'gallery'), where('status', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_GALLERY;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
  } catch {
    return INITIAL_GALLERY;
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<void> {
  const { id, ...rest } = item;
  try {
    await setDoc(doc(db, 'gallery', id), rest);
    await logAuditEvent('SAVE_GALLERY', 'gallery', id, `Saved gallery item ${item.title}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `gallery/${id}`);
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
    await logAuditEvent('DELETE_GALLERY', 'gallery', id, `Deleted gallery item ${id}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `gallery/${id}`);
  }
}

export async function fetchTestimonials(adminMode = false): Promise<TestimonialItem[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'testimonials'), limit(50))
      : query(collection(db, 'testimonials'), where('approvalStatus', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_TESTIMONIALS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }));
  } catch {
    return INITIAL_TESTIMONIALS;
  }
}

export async function saveTestimonial(item: TestimonialItem): Promise<void> {
  const { id, ...rest } = item;
  try {
    await setDoc(doc(db, 'testimonials', id), rest);
    await logAuditEvent('SAVE_TESTIMONIAL', 'testimonials', id, `Updated testimonial ${item.studentName}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function fetchPlacements(adminMode = false): Promise<PlacementRecord[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'placements'), limit(50))
      : query(collection(db, 'placements'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_PLACEMENTS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PlacementRecord, 'id'>) }));
  } catch {
    return INITIAL_PLACEMENTS;
  }
}

export async function savePlacement(item: PlacementRecord): Promise<void> {
  const { id, ...rest } = item;
  try {
    await setDoc(doc(db, 'placements', id), rest);
    await logAuditEvent('SAVE_PLACEMENT', 'placements', id, `Updated placement ${item.studentName}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `placements/${id}`);
  }
}

export async function fetchDownloads(adminMode = false): Promise<DownloadItem[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'downloads'), limit(50))
      : query(collection(db, 'downloads'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_DOWNLOADS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DownloadItem, 'id'>) }));
  } catch {
    return INITIAL_DOWNLOADS;
  }
}

export async function saveDownload(item: DownloadItem): Promise<void> {
  const { id, ...rest } = item;
  try {
    await setDoc(doc(db, 'downloads', id), rest);
    await logAuditEvent('SAVE_DOWNLOAD', 'downloads', id, `Saved download ${item.title}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `downloads/${id}`);
  }
}

export async function fetchBranches(adminMode = false): Promise<BranchRecord[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'branches'), limit(50))
      : query(collection(db, 'branches'), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_BRANCHES;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BranchRecord, 'id'>) }));
  } catch {
    return INITIAL_BRANCHES;
  }
}

// --- Public Submissions (Write-Only for Public, Admin Managed) ---

export async function submitAdmissionEnquiry(
  input: Omit<AdmissionEnquiry, 'id' | 'enquiryNumber' | 'status' | 'createdAt'>,
  sessionYear: string
): Promise<string> {
  const id = makeSafeId('enq');
  const seq = String(Math.floor(1000 + Math.random() * 9000));
  const enquiryNumber = `AMB-${sessionYear}-${seq}`;
  const path = `admission_enquiries/${id}`;

  const payload: Record<string, unknown> = {
    enquiryNumber,
    studentName: input.studentName.trim().slice(0, 120),
    mobile: input.mobile.trim().slice(0, 20),
    email: input.email.trim().slice(0, 160),
    qualification: input.qualification.trim().slice(0, 100),
    courseId: input.courseId.slice(0, 100),
    courseTitle: input.courseTitle.slice(0, 160),
    city: input.city.trim().slice(0, 80),
    state: input.state.trim().slice(0, 80),
    consentAccepted: true,
    status: 'New',
    createdAt: serverTimestamp(),
  };

  if (input.whatsapp?.trim()) payload.whatsapp = input.whatsapp.trim().slice(0, 20);
  if (input.dob?.trim()) payload.dob = input.dob.trim().slice(0, 20);
  if (input.gender?.trim()) payload.gender = input.gender.trim().slice(0, 30);
  if (input.passingYear?.trim()) payload.passingYear = input.passingYear.trim().slice(0, 10);
  if (input.preferredBatch?.trim()) payload.preferredBatch = input.preferredBatch.trim().slice(0, 60);
  if (input.trainingMode?.trim()) payload.trainingMode = input.trainingMode.trim().slice(0, 40);
  if (input.message?.trim()) payload.message = input.message.trim().slice(0, 1500);

  try {
    await setDoc(doc(db, 'admission_enquiries', id), payload);
    return enquiryNumber;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchAdmissionEnquiries(): Promise<AdmissionEnquiry[]> {
  const path = 'admission_enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdmissionEnquiry, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus,
  assignedTo: string,
  followupDate: string,
  note?: string
): Promise<void> {
  const path = `admission_enquiries/${enquiryId}`;
  try {
    const updatePayload: Record<string, unknown> = { status };
    if (assignedTo.trim()) updatePayload.assignedTo = assignedTo.trim().slice(0, 120);
    if (followupDate.trim()) updatePayload.followupDate = followupDate.trim().slice(0, 30);
    await updateDoc(doc(db, 'admission_enquiries', enquiryId), updatePayload);

    if (note && note.trim()) {
      const fid = makeSafeId('fu');
      await setDoc(doc(db, 'admission_enquiries', enquiryId, 'followups', fid), {
        enquiryId,
        counsellorEmail: auth.currentUser?.email || 'admin@ambitioncad.org',
        note: note.trim().slice(0, 1000),
        followupDate: followupDate.trim().slice(0, 30),
        status,
        createdAt: serverTimestamp(),
      });
    }
    await logAuditEvent('UPDATE_ENQUIRY', 'admission_enquiries', enquiryId, `Status -> ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchEnquiryFollowups(enquiryId: string): Promise<EnquiryFollowup[]> {
  const path = `admission_enquiries/${enquiryId}/followups`;
  try {
    const q = query(collection(db, 'admission_enquiries', enquiryId, 'followups'), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryFollowup, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitBranchApplication(
  input: Omit<BranchApplication, 'id' | 'applicationNumber' | 'applicationStatus' | 'createdAt'>,
  sessionYear: string
): Promise<string> {
  const id = makeSafeId('brapp');
  const seq = String(Math.floor(100 + Math.random() * 900));
  const applicationNumber = `BR-${sessionYear}-${seq}`;
  const path = `branch_applications/${id}`;

  const payload: Record<string, unknown> = {
    applicationNumber,
    branchName: input.branchName.trim().slice(0, 160),
    directorName: input.directorName.trim().slice(0, 120),
    contactNumber: input.contactNumber.trim().slice(0, 20),
    email: input.email.trim().slice(0, 160),
    city: input.city.trim().slice(0, 80),
    state: input.state.trim().slice(0, 80),
    applicationStatus: 'New Application',
    createdAt: serverTimestamp(),
  };

  if (input.address?.trim()) payload.address = input.address.trim().slice(0, 300);
  if (input.proposedCourses?.trim()) payload.proposedCourses = input.proposedCourses.trim().slice(0, 600);
  if (input.infrastructureDetails?.trim()) payload.infrastructureDetails = input.infrastructureDetails.trim().slice(0, 1000);
  if (input.message?.trim()) payload.message = input.message.trim().slice(0, 1000);
  if (input.supportingDocName?.trim()) payload.supportingDocName = input.supportingDocName.trim().slice(0, 200);

  try {
    await setDoc(doc(db, 'branch_applications', id), payload);
    return applicationNumber;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchBranchApplications(): Promise<BranchApplication[]> {
  const path = 'branch_applications';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BranchApplication, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateBranchApplication(
  app: BranchApplication,
  status: BranchApplicationStatus,
  assignedBranchCode: string
): Promise<void> {
  if (!app.id) return;
  const path = `branch_applications/${app.id}`;
  try {
    const updatePayload: Record<string, unknown> = { applicationStatus: status };
    if (assignedBranchCode.trim()) {
      updatePayload.assignedBranchCode = assignedBranchCode.trim().slice(0, 40);
    }
    await updateDoc(doc(db, 'branch_applications', app.id), updatePayload);

    if (status === 'Approved' && assignedBranchCode.trim()) {
      const branchId = assignedBranchCode.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
      await setDoc(doc(db, 'branches', branchId), {
        branchCode: assignedBranchCode.trim().slice(0, 40),
        branchName: app.branchName.slice(0, 160),
        directorName: app.directorName.slice(0, 120),
        email: app.email.slice(0, 160),
        phone: app.contactNumber.slice(0, 30),
        address: (app.address || '').slice(0, 300),
        city: app.city.slice(0, 80),
        state: app.state.slice(0, 80),
        status: 'approved',
      });
    }
    await logAuditEvent('UPDATE_BRANCH_APP', 'branch_applications', app.id, `Branch ${app.applicationNumber} -> ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function submitResume(
  input: Omit<ResumeSubmission, 'id' | 'createdAt'>
): Promise<string> {
  const id = makeSafeId('res');
  const path = `resumes/${id}`;
  const payload: Record<string, unknown> = {
    applicantName: input.applicantName.trim().slice(0, 120),
    email: input.email.trim().slice(0, 160),
    phone: input.phone.trim().slice(0, 20),
    course: input.course.trim().slice(0, 140),
    skills: input.skills.trim().slice(0, 500),
    resumeFileName: input.resumeFileName.trim().slice(0, 200),
    consentAccepted: true,
    createdAt: serverTimestamp(),
  };
  if (input.qualification?.trim()) payload.qualification = input.qualification.trim().slice(0, 120);

  try {
    await setDoc(doc(db, 'resumes', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchResumes(): Promise<ResumeSubmission[]> {
  try {
    const q = query(collection(db, 'resumes'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ResumeSubmission, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'resumes');
  }
}

export async function submitStudentFeedback(
  input: Omit<StudentFeedback, 'id' | 'approvalStatus' | 'createdAt'>
): Promise<string> {
  const id = makeSafeId('fb');
  const path = `student_feedback/${id}`;
  try {
    await setDoc(doc(db, 'student_feedback', id), {
      studentName: input.studentName.trim().slice(0, 120),
      course: input.course.trim().slice(0, 140),
      rating: Math.min(5, Math.max(1, Number(input.rating) || 5)),
      comments: input.comments.trim().slice(0, 1000),
      approvalStatus: 'pending',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchFeedback(adminMode = false): Promise<StudentFeedback[]> {
  try {
    const q = adminMode
      ? query(collection(db, 'student_feedback'), orderBy('createdAt', 'desc'), limit(50))
      : query(collection(db, 'student_feedback'), where('approvalStatus', '==', 'approved'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentFeedback, 'id'>) }));
  } catch {
    return [];
  }
}

export async function moderateFeedback(id: string, approvalStatus: 'approved' | 'rejected'): Promise<void> {
  try {
    await updateDoc(doc(db, 'student_feedback', id), { approvalStatus });
    await logAuditEvent('MODERATE_FEEDBACK', 'student_feedback', id, `Feedback -> ${approvalStatus}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `student_feedback/${id}`);
  }
}

// --- Student Zone Verifications (Exact-ID Get Only, Isolated Demo Fallback) ---

export async function verifyDemoCertificate(certNumber: string): Promise<CertificateVerificationRecord | null> {
  const cleanId = certNumber.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]+$/.test(cleanId)) return null;
  try {
    const snap = await getDoc(doc(db, 'certificate_verifications', cleanId));
    if (snap.exists()) {
      return snap.data() as CertificateVerificationRecord;
    }
  } catch {
    // fallback to isolated demo records
  }
  return DEMO_CERTIFICATES.find((c) => c.certificateNumber === cleanId) || null;
}

export async function verifyDemoEnrollment(
  enrollmentNumber: string,
  dob: string
): Promise<EnrollmentVerificationRecord | null> {
  const cleanId = enrollmentNumber.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]+$/.test(cleanId)) return null;
  let rec: EnrollmentVerificationRecord | null = null;
  try {
    const snap = await getDoc(doc(db, 'enrollment_verifications', cleanId));
    if (snap.exists()) {
      rec = snap.data() as EnrollmentVerificationRecord;
    }
  } catch {
    // fallback
  }
  if (!rec) {
    rec = DEMO_ENROLLMENT_VERIFICATIONS.find((e) => e.enrollmentNumber === cleanId) || null;
  }
  if (!rec || rec.dateOfBirth !== dob.trim()) return null;
  return rec;
}

export async function verifyDemoResult(enrollmentNumber: string): Promise<StudentResultRecord | null> {
  const cleanId = enrollmentNumber.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]+$/.test(cleanId)) return null;
  try {
    const snap = await getDoc(doc(db, 'student_results', cleanId));
    if (snap.exists()) {
      return snap.data() as StudentResultRecord;
    }
  } catch {
    // fallback
  }
  return DEMO_RESULTS.find((r) => r.enrollmentNumber === cleanId) || null;
}

// --- Admin Student / Verification / Users / Audit Management ---

export async function fetchStudentsAdmin(): Promise<StudentRecord[]> {
  try {
    const q = query(collection(db, 'students'), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return DEMO_STUDENTS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentRecord, 'id'>) }));
  } catch {
    return DEMO_STUDENTS;
  }
}

export async function saveStudentAdmin(student: StudentRecord): Promise<void> {
  const id = student.enrollmentNumber.trim().toUpperCase();
  try {
    await setDoc(doc(db, 'students', id), {
      ...student,
      enrollmentNumber: id,
      isDemoRecord: true,
    });
    await setDoc(doc(db, 'enrollment_verifications', id), {
      enrollmentNumber: id,
      dateOfBirth: student.dateOfBirth,
      studentDisplayName: student.studentName,
      courseTitle: student.courseTitle,
      session: '2026–2027 (Demo)',
      status: student.status,
      isDemoRecord: true,
    });
    await logAuditEvent('SAVE_STUDENT', 'students', id, `Updated demo student ${student.studentName}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `students/${id}`);
  }
}

export async function fetchCertificatesAdmin(): Promise<CertificateVerificationRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'certificate_verifications'), limit(100)));
    if (snap.empty) return DEMO_CERTIFICATES;
    return snap.docs.map((d) => d.data() as CertificateVerificationRecord);
  } catch {
    return DEMO_CERTIFICATES;
  }
}

export async function saveCertificateAdmin(cert: CertificateVerificationRecord): Promise<void> {
  const id = cert.certificateNumber.trim().toUpperCase();
  try {
    await setDoc(doc(db, 'certificate_verifications', id), {
      ...cert,
      certificateNumber: id,
      isDemoRecord: true,
    });
    await logAuditEvent('SAVE_CERTIFICATE', 'certificate_verifications', id, `Certificate ${id} -> ${cert.verificationStatus}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `certificate_verifications/${id}`);
  }
}

export async function fetchResultsAdmin(): Promise<StudentResultRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'student_results'), limit(100)));
    if (snap.empty) return DEMO_RESULTS;
    return snap.docs.map((d) => d.data() as StudentResultRecord);
  } catch {
    return DEMO_RESULTS;
  }
}

export async function saveResultAdmin(resRecord: StudentResultRecord): Promise<void> {
  const id = resRecord.enrollmentNumber.trim().toUpperCase();
  try {
    await setDoc(doc(db, 'student_results', id), {
      ...resRecord,
      enrollmentNumber: id,
      isDemoRecord: true,
    });
    await logAuditEvent('SAVE_RESULT', 'student_results', id, `Saved result for ${id}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `student_results/${id}`);
  }
}

export async function fetchUsersAdmin(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleAdmin(uid: string, role: UserRole, fullName: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), { role, fullName });
    await logAuditEvent('UPDATE_USER_ROLE', 'users', uid, `Assigned role ${role} to ${fullName}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(50)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogEntry, 'id'>) }));
  } catch {
    return [];
  }
}

// --- Explicit Admin One-Time Cloud Sync (Never Runs Automatically on Mount) ---

export async function syncInitialCatalogueToCloud(): Promise<number> {
  let count = 0;
  try {
    const batch1 = writeBatch(db);
    INITIAL_CATEGORIES.forEach((cat) => {
      batch1.set(doc(db, 'course_categories', cat.id), { ...cat, updatedAt: serverTimestamp() });
      count++;
    });
    INITIAL_NOTICES.forEach((n) => {
      const { id, ...rest } = n;
      batch1.set(doc(db, 'notices', id), rest);
      count++;
    });
    INITIAL_FACULTY.forEach((f) => {
      const { id, ...rest } = f;
      batch1.set(doc(db, 'faculty', id), rest);
      count++;
    });
    INITIAL_GALLERY.forEach((g) => {
      const { id, ...rest } = g;
      batch1.set(doc(db, 'gallery', id), rest);
      count++;
    });
    INITIAL_TESTIMONIALS.forEach((t) => {
      const { id, ...rest } = t;
      batch1.set(doc(db, 'testimonials', id), rest);
      count++;
    });
    INITIAL_PLACEMENTS.forEach((p) => {
      const { id, ...rest } = p;
      batch1.set(doc(db, 'placements', id), rest);
      count++;
    });
    INITIAL_BRANCHES.forEach((b) => {
      const { id, ...rest } = b;
      batch1.set(doc(db, 'branches', id), rest);
      count++;
    });
    INITIAL_DOWNLOADS.forEach((d) => {
      const { id, ...rest } = d;
      batch1.set(doc(db, 'downloads', id), rest);
      count++;
    });
    DEMO_STUDENTS.forEach((s) => {
      batch1.set(doc(db, 'students', s.enrollmentNumber), s);
      count++;
    });
    DEMO_CERTIFICATES.forEach((c) => {
      batch1.set(doc(db, 'certificate_verifications', c.certificateNumber), c);
      count++;
    });
    DEMO_ENROLLMENT_VERIFICATIONS.forEach((e) => {
      batch1.set(doc(db, 'enrollment_verifications', e.enrollmentNumber), e);
      count++;
    });
    DEMO_RESULTS.forEach((r) => {
      batch1.set(doc(db, 'student_results', r.enrollmentNumber), r);
      count++;
    });
    batch1.set(doc(db, 'site_settings', 'institute_config'), {
      settingKey: 'institute_config',
      data: DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch1.commit();

    // Courses in chunks of 40
    for (let i = 0; i < INITIAL_COURSES.length; i += 40) {
      const chunk = INITIAL_COURSES.slice(i, i + 40);
      const b = writeBatch(db);
      chunk.forEach((course) => {
        b.set(doc(db, 'courses', course.id), { ...course, updatedAt: serverTimestamp() });
        count++;
      });
      await b.commit();
    }

    await logAuditEvent('SYNC_INITIAL_CATALOGUE', 'system', 'seed', `Synced ${count} records to Firestore`);
    return count;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
  }
}
