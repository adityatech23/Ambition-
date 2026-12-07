# Security Specification & Payload-First Verification

## 1. Data Invariants
1. **Role Integrity**: No user may self-assign `super_admin`, `admission_manager`, `content_editor`, `branch_manager`, or `student_services` during profile creation or profile self-update. Only a verified `super_admin` (or the bootstrapped owner email with verified email) can assign staff roles.
2. **PII Isolation**: Public callers may submit `admission_enquiries`, `branch_applications`, `resumes`, and `student_feedback`, but can never `get`, `list`, `update`, or `delete` those submissions.
3. **Minimal Verification Disclosure**: Public lookups on `/certificate_verifications/{certNumber}` and `/enrollment_verifications/{enrollmentNumber}` support `get` by exact ID only (`allow list: if false`) so automated scraping is blocked.
4. **Immutable Audit Trail & Creation Timestamps**: `audit_logs` are append-only for admins (`allow update, delete: if false`). Server timestamps (`request.time`) are enforced on public and admin creations.
5. **Strict Input Bounds & Key Allowlists**: Every document creation and update enforces `keys().hasAll(...)` / `keys().hasOnly(...)`, strict string length limits, and ID regex hardening (`^[a-zA-Z0-9_\-]+$`).

## 2. Adversarial Test Matrix (Dirty Dozen Payloads)
1. **Privilege Escalation on User Create**: Unprivileged user creates `/users/{uid}` with `role: "super_admin"`. -> `PERMISSION_DENIED`.
2. **Role Tampering on Self-Update**: Authenticated student updates `/users/{uid}` changing `role` to `"admission_manager"`. -> `PERMISSION_DENIED`.
3. **Public Scraping of Admission Enquiries**: Unauthenticated or student user calls `list` on `/admission_enquiries`. -> `PERMISSION_DENIED`.
4. **Public Scraping of Resumes**: Unauthenticated or non-admin user calls `get` or `list` on `/resumes`. -> `PERMISSION_DENIED`.
5. **Certificate Table Enumeration**: Public user calls `list` on `/certificate_verifications`. -> `PERMISSION_DENIED`.
6. **State Shortcutting on Admission Enquiry**: Public user submits an enquiry with `status: "Admission Confirmed"` instead of `"New"`. -> `PERMISSION_DENIED`.
7. **Shadow / Ghost Field Injection**: User submits `admission_enquiries` with extra unapproved field `isVerified: true`. -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Caller attempts to write to `/courses/{1.5KB_junk_id}` failing `isValidId()`. -> `PERMISSION_DENIED`.
9. **Spoofed Unverified Email Admin**: Caller has admin email in token but `email_verified: false`. -> `PERMISSION_DENIED`.
10. **Draft Notice Scraping**: Public user calls `list` on `/notices` without filtering `status == 'published'` (or reads a draft notice). -> `PERMISSION_DENIED`.
11. **Audit Log Tampering**: Even a `super_admin` attempts to `update` or `delete` an `/audit_logs/{logId}` entry. -> `PERMISSION_DENIED`.
12. **Timestamp Forgery**: Caller submits `createdAt` in the past or future instead of `request.time`. -> `PERMISSION_DENIED`.
