# Security Specification & Threat Model — S.K. Construction CMS

## 1. Data Invariants
1. **CMS Content Integrity**: Only verified administrators (`a.sarkar.1176@gmail.com` with `email_verified == true` or UIDs explicitly registered in `/admins/{uid}`) may create, update, or delete `siteConfig`, `services`, `projects`, `posts`, `testimonials`, or `media`.
2. **Draft Isolation**: Blog posts with `status == 'draft'` are unreadable by public or non-admin users; `allow list` on `/posts` enforces `resource.data.status == 'published' || isAdmin()`.
3. **Enquiry PII Isolation**: Customer enquiries (`/enquiries/{enquiryId}`) contain PII (`email`, `phone`, `message`). Public visitors may only `create` with `status == 'new'` and server `request.time`; `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
4. **Admin Escalation Prevention**: Users cannot self-assign admin privileges in `/admins/{uid}`; only existing verified admins may manage `/admins/{uid}`.
5. **Bounded Payloads & Path Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, and every array is bounded.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps on Firestore writes must equal `request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Shadow Admin Self-Creation**: Unauthenticated or non-admin user attempts `setDoc(doc(db, 'admins', uid), { role: 'admin' })` -> `PERMISSION_DENIED`.
2. **Email Spoof Without Verification**: User with `email == 'a.sarkar.1176@gmail.com'` and `email_verified == false` attempts CMS write -> `PERMISSION_DENIED`.
3. **Enquiry PII Scraping**: Non-admin signed-in user runs `getDocs(collection(db, 'enquiries'))` -> `PERMISSION_DENIED`.
4. **Enquiry Status Tampering on Create**: Visitor submits enquiry with `status: 'quoted'` instead of `'new'` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on SiteConfig**: Admin or attacker sends extra unknown field `isSuperAdmin: true` to `siteConfig/main` -> `PERMISSION_DENIED`.
6. **Draft Blog Scraping**: Public user runs `getDocs(collection(db, 'posts'))` without `where('status', '==', 'published')` -> `PERMISSION_DENIED`.
7. **Unbounded String Poisoning**: Visitor submits enquiry with 500KB `message` string -> `PERMISSION_DENIED`.
8. **ID Path Poisoning**: Attacker writes to `/projects/` with a 300-character or special-character document ID -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Client sends `createdAt: new Date('2020-01-01')` on enquiry creation -> `PERMISSION_DENIED`.
10. **Immutable CreatedAt Overwrite**: Admin update on enquiry attempts to alter `createdAt` -> `PERMISSION_DENIED`.
11. **Unbounded Array Exhaustion**: Admin payload attempts to store 50 items in `services.deliverables` -> `PERMISSION_DENIED`.
12. **Blanket Delete Attempt**: Non-admin user attempts `deleteDoc(doc(db, 'projects', 'p1'))` -> `PERMISSION_DENIED`.
