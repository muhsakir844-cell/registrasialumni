export type EducationLevel =
  | 'SMP/MTs'
  | 'SMA/MA'
  | 'Diploma (D1/D2/D3/D4)'
  | 'Sarjana (S1)'
  | 'Magister (S2)'
  | 'Doktor (S3)'
  | 'Lainnya';

export const EDUCATION_LEVELS: EducationLevel[] = [
  'SMP/MTs',
  'SMA/MA',
  'Diploma (D1/D2/D3/D4)',
  'Sarjana (S1)',
  'Magister (S2)',
  'Doktor (S3)',
  'Lainnya',
];

export const HIGHER_EDUCATION_LEVELS: EducationLevel[] = [
  'Diploma (D1/D2/D3/D4)',
  'Sarjana (S1)',
  'Magister (S2)',
  'Doktor (S3)',
];

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export const STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: 'Menunggu',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
};

export interface AlumniPublic {
  id: string;
  alumniCode: string;
  fullName: string;
  graduationYear: number;
  lastEducation: EducationLevel;
  major: string;
  university: string;
  universityEntryYear: number;
  universityGradYear: number;
  currentJob: string;
  photoUrl: string;
  isPublished: boolean;
  dataConsent: boolean;
  verificationStatus: VerificationStatus;
  verificationNote: string;
  dedupHash: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface AlumniPrivate {
  alumniId: string;
  birthDate: string;
  address: string;
  whatsapp: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface EducationHistoryRecord {
  id: string;
  alumniId: string;
  level: EducationLevel;
  institution: string;
  major: string;
  entryYear: number;
  gradYear: number;
  isPublished: boolean;
  verificationStatus: VerificationStatus;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface VerificationRecord {
  alumniId: string;
  status: VerificationStatus;
  note: string;
  reviewerUid: string;
  reviewerEmail: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface GraduationYearStat {
  id: string;
  year: number;
  label: string;
  verifiedCount: number;
  higherEdCount: number;
}

export interface PortalStatsSummary {
  totalRegistered: number;
  totalVerified: number;
  totalHigherEd: number;
  totalUniversities: number;
}

export interface AdminAlumniFull extends AlumniPublic {
  privateData: AlumniPrivate | null;
  verification: VerificationRecord | null;
}

export interface AlumniRegistrationInput {
  fullName: string;
  birthDate: string;
  address: string;
  graduationYear: number;
  lastEducation: EducationLevel;
  major: string;
  university: string;
  universityEntryYear: number;
  universityGradYear: number;
  whatsapp: string;
  currentJob: string;
  photoUrl: string;
  isPublished: boolean;
  dataConsent: boolean;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'register' }
  | { page: 'directory' }
  | { page: 'detail'; id: string }
  | { page: 'admin' };

export const ASSETS = {
  logo: '/src/assets/images/logo_miftahul_ihsan_1798290177142.jpg',
  heroCampus: '/src/assets/images/hero_pesantren_campus_1798290177860.jpg',
  libraryHall: '/src/assets/images/pesantren_library_hall_1798290177982.jpg',
  alumniGathering: '/src/assets/images/alumni_gathering_courtyard_1798290178882.jpg',
} as const;

export const BOOTSTRAP_ADMIN_EMAIL = 'muhsakir844@gmail.com';
export const REGISTRATION_SUCCESS_MESSAGE =
  'Alhamdulillah, data alumni Anda berhasil dikirim. Terima kasih telah menjadi bagian dari keluarga besar Pondok Pesantren Miftahul Ihsan.';
