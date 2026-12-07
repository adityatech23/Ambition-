export type UserRole =
  | 'super_admin'
  | 'admission_manager'
  | 'content_editor'
  | 'branch_manager'
  | 'student_services'
  | 'student';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  enrollmentNumber?: string;
  createdAt?: unknown;
}

export interface CourseCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export type CourseStatus = 'active' | 'pending_confirmation' | 'archived';
export type VerificationBadgeStatus = 'verified' | 'pending_confirmation' | 'content_required';

export interface Course {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  courseCode: string;
  duration: string;
  eligibility: string;
  shortIntro?: string;
  overview?: string;
  syllabus?: string[];
  skills?: string[];
  practicalInfo?: string;
  careerOpportunities?: string;
  certificationInfo?: string;
  imageUrl?: string;
  status: CourseStatus;
  verificationStatus: VerificationBadgeStatus;
  featured: boolean;
  faqs?: { q: string; a: string }[];
}

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Follow-up Required'
  | 'Application Submitted'
  | 'Admission Confirmed'
  | 'Not Interested';

export interface AdmissionEnquiry {
  id?: string;
  enquiryNumber: string;
  studentName: string;
  mobile: string;
  whatsapp?: string;
  email: string;
  dob?: string;
  gender?: string;
  qualification: string;
  passingYear?: string;
  courseId: string;
  courseTitle: string;
  preferredBatch?: string;
  trainingMode?: string;
  city: string;
  state: string;
  message?: string;
  consentAccepted: boolean;
  status: EnquiryStatus;
  assignedTo?: string;
  followupDate?: string;
  createdAt?: unknown;
  isDemo?: boolean;
}

export interface EnquiryFollowup {
  id?: string;
  enquiryId: string;
  counsellorEmail: string;
  note: string;
  followupDate?: string;
  status: EnquiryStatus;
  createdAt?: unknown;
}

export interface StudentRecord {
  id?: string;
  studentName: string;
  enrollmentNumber: string;
  dateOfBirth: string;
  courseId?: string;
  courseTitle: string;
  admissionDate: string;
  batchTiming?: string;
  status: 'active' | 'completed' | 'suspended';
  admitCardAvailable?: boolean;
  examCenter?: string;
  examDate?: string;
  isDemoRecord: boolean;
  ownerUid?: string;
}

export interface CertificateVerificationRecord {
  certificateNumber: string;
  studentDisplayName: string;
  courseTitle: string;
  issueDate: string;
  verificationStatus: 'valid' | 'revoked';
  isDemoRecord: boolean;
}

export interface EnrollmentVerificationRecord {
  enrollmentNumber: string;
  dateOfBirth: string;
  studentDisplayName: string;
  courseTitle: string;
  session: string;
  status: 'active' | 'completed' | 'suspended';
  isDemoRecord: boolean;
}

export interface StudentResultRecord {
  enrollmentNumber: string;
  studentDisplayName: string;
  courseTitle: string;
  resultStatus: 'Pass' | 'Distinction' | 'Pending' | 'Fail';
  grade?: string;
  examinationDate: string;
  isDemoRecord: boolean;
}

export interface NoticeItem {
  id: string;
  title: string;
  category: string;
  description: string;
  documentUrl?: string;
  publicationDate: string;
  status: 'published' | 'draft' | 'archived';
  isArchiveReview?: boolean;
}

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  qualification?: string;
  department: string;
  experience?: string;
  photograph?: string;
  biography?: string;
  status: 'published' | 'draft';
  isVerified?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  mediaType: 'photo' | 'video';
  category: string;
  caption?: string;
  status: 'published' | 'draft';
}

export interface TestimonialItem {
  id: string;
  studentName: string;
  course: string;
  testimonial: string;
  photograph?: string;
  approvalStatus: 'published' | 'pending' | 'archived';
  isSample: boolean;
}

export interface PlacementRecord {
  id: string;
  studentName: string;
  course: string;
  companyName: string;
  jobRole: string;
  year: string;
  status: 'published' | 'draft';
  isDemoRecord: boolean;
}

export interface BranchRecord {
  id: string;
  branchCode: string;
  branchName: string;
  directorName: string;
  email?: string;
  phone?: string;
  address?: string;
  city: string;
  state: string;
  status: 'approved' | 'inactive';
}

export type BranchApplicationStatus =
  | 'New Application'
  | 'Under Review'
  | 'Documents Required'
  | 'Approved'
  | 'Rejected';

export interface BranchApplication {
  id?: string;
  applicationNumber: string;
  branchName: string;
  directorName: string;
  contactNumber: string;
  email: string;
  address?: string;
  city: string;
  state: string;
  proposedCourses?: string;
  infrastructureDetails?: string;
  message?: string;
  supportingDocName?: string;
  assignedBranchCode?: string;
  applicationStatus: BranchApplicationStatus;
  createdAt?: unknown;
}

export interface ResumeSubmission {
  id?: string;
  applicantName: string;
  email: string;
  phone: string;
  course: string;
  qualification?: string;
  skills: string;
  resumeFileName: string;
  consentAccepted: boolean;
  createdAt?: unknown;
}

export interface DownloadItem {
  id: string;
  title: string;
  category: string;
  description?: string;
  fileUrl?: string;
  status: 'published' | 'draft';
}

export interface StudentFeedback {
  id?: string;
  studentName: string;
  course: string;
  rating: number;
  comments: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
}

export interface SiteSettingsData {
  heroHeadline: string;
  heroSubheadline: string;
  positioningTagline: string;
  aboutIntro: string;
  directorName: string;
  directorRole: string;
  directorMessage: string;
  vision: string;
  mission: string;
  objectives: string[];
  academicSessionYear: string;
  contactAddress: string;
  contactPhones: string[];
  contactEmail: string;
  officeHours: string;
  whatsappNumber: string;
  isoNotice: string;
}

export interface AuditLogEntry {
  id?: string;
  userId: string;
  userEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary?: string;
  createdAt?: unknown;
}

export type PageRoute =
  | 'home'
  | 'about'
  | 'courses'
  | 'course-detail'
  | 'training'
  | 'admissions'
  | 'student-zone'
  | 'placements'
  | 'branches'
  | 'gallery'
  | 'contact'
  | 'admin'
  | 'privacy'
  | 'terms';
