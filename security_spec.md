# Security Specification — Portal Alumni Pondok Pesantren Miftahul Ihsan

## 1. Data Invariants
1. **Strict PII Isolation**: Tanggal lahir (`birthDate`), alamat lengkap (`address`), dan nomor WhatsApp (`whatsapp`) HANYA disimpan di `/alumni_private/{alumniId}` dan tidak pernah dapat dibaca oleh pengunjung umum.
2. **Public Visibility Gate**: Dokumen `/alumni_public/{alumniId}` dan `/education_history/{eduId}` hanya dapat dibaca atau di-query oleh publik jika `isPublished == true && verificationStatus == 'verified'`.
3. **Zero Self-Verification**: Pengunjung yang mendaftar tidak dapat menyetel `verificationStatus` selain `'pending'`. Hanya Admin terverifikasi (`email_verified == true`) yang dapat mengubah status menjadi `'verified'` atau `'rejected'`.
4. **Atomic Registration**: Pendaftaran publik wajib membuat dokumen `/alumni_public/{alumniId}`, `/alumni_private/{alumniId}`, `/verifications/{alumniId}`, dan `/submission_guards/{dedupHash}` secara atomik dalam satu batch (`existsAfter`).
5. **Immutable Audit Fields**: `createdAt`, `alumniCode`, dan `dedupHash` tidak dapat diubah setelah dokumen dibuat.
6. **Admin RBAC**: Koleksi `/admins/{adminId}` hanya dapat dibaca/ditulis oleh pemilik akun admin terverifikasi atau email admin utama (`muhsakir844@gmail.com` dengan `email_verified == true`).
7. **Consent Gate**: Pendaftaran ditolak di level aturan jika `dataConsent != true`.
8. **Size & Type Hardening**: Seluruh field string memiliki batas panjang maksimum, ID dokumen divalidasi dengan regex `^[a-zA-Z0-9_\-]+$`, dan tidak ada shadow field yang diizinkan (`hasOnly`).

## 2. Adversarial Payloads ("Dirty Dozen")
1. **PII Leak Attempt**: Unauthenticated `GET /alumni_private/alu_123` -> `PERMISSION_DENIED`.
2. **Self-Verification Spoof**: Public `CREATE /alumni_public/alu_1` with `verificationStatus: "verified"` -> `PERMISSION_DENIED`.
3. **Ghost/Shadow Field Injection**: Public `CREATE /alumni_public/alu_1` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Orphaned Public Profile**: Public `CREATE /alumni_public/alu_1` without batched `alumni_private/alu_1` -> `PERMISSION_DENIED`.
5. **Duplicate Registration**: Public `CREATE /submission_guards/{existingHash}` -> `PERMISSION_DENIED` (no overwrite/update allowed).
6. **Consent Bypass**: Public `CREATE /alumni_public/alu_2` with `dataConsent: false` -> `PERMISSION_DENIED`.
7. **Unverified Admin Email Spoof**: Auth user with `email: "muhsakir844@gmail.com"` and `email_verified: false` reading `/alumni_private` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Public `CREATE /alumni_public/${'a'.repeat(200)}` -> `PERMISSION_DENIED`.
9. **Value Poisoning**: Public `CREATE /alumni_public/alu_3` with `fullName` length 500 -> `PERMISSION_DENIED`.
10. **Unpublished Profile Scraping**: Public `LIST /alumni_public` without `where('isPublished', '==', true)` and `where('verificationStatus', '==', 'verified')` -> `PERMISSION_DENIED`.
11. **Public Stats Tampering**: Unauthenticated `UPDATE /portal_stats/summary` -> `PERMISSION_DENIED`.
12. **Privilege Escalation**: Non-admin authenticated user `CREATE /admins/{uid}` -> `PERMISSION_DENIED`.

## 3. Red Team Audit Matrix
| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning | PII Protection |
| --- | --- | --- | --- | --- |
| `admins` | Blocked (`email_verified == true` + `isAdmin()`) | N/A | Blocked (`isValidId` + size limits) | Admin only |
| `alumni_public` | Blocked (no self-admin fields) | Blocked (`pending` on create) | Blocked (strict `size()` + `hasOnly`) | Zero PII stored |
| `alumni_private` | Blocked | N/A | Blocked (strict `size()` + `hasOnly`) | Admin read/write only |
| `education_history` | Blocked | Blocked (`pending` on create) | Blocked (strict `size()` + `hasOnly`) | Only published & verified public |
| `verifications` | Blocked (`reviewerUid == ''` on create) | Blocked (`pending` on create) | Blocked (strict `size()` + `hasOnly`) | Admin read/write only |
| `graduation_years` | Blocked | N/A | Blocked | Public aggregate counts only |
| `portal_stats` | Blocked | N/A | Blocked | Public aggregate counts only |
| `submission_guards` | Blocked | N/A | Blocked (64-hex SHA-256 ID) | Hash only, read denied |
