import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { computeDedupHash, generateAlumniCode, generateSafeDocId } from './validation';
import { fetchAllAlumniForAdmin, syncPortalStatsAndYears } from './alumniService';
import type { AlumniRegistrationInput, VerificationStatus } from '../types/alumni';

interface SeedItem extends AlumniRegistrationInput {
  status: VerificationStatus;
}

const SAMPLE_ALUMNI: SeedItem[] = [
  {
    fullName: 'Ahmad Fauzi Rahman',
    birthDate: '1999-03-14',
    address: 'Jl. Pesantren No. 18, Kab. Bandung, Jawa Barat',
    graduationYear: 2017,
    lastEducation: 'Sarjana (S1)',
    major: 'Pendidikan Agama Islam',
    university: 'UIN Sunan Gunung Djati Bandung',
    universityEntryYear: 2017,
    universityGradYear: 2021,
    whatsapp: '081234567801',
    currentJob: 'Guru Pendidikan Agama Islam',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Siti Nurhaliza Zahra',
    birthDate: '2000-08-22',
    address: 'Jl. Melati Indah No. 7, Yogyakarta',
    graduationYear: 2018,
    lastEducation: 'Sarjana (S1)',
    major: 'Ilmu Al-Quran dan Tafsir',
    university: 'UIN Sunan Kalijaga Yogyakarta',
    universityEntryYear: 2018,
    universityGradYear: 2022,
    whatsapp: '081234567802',
    currentJob: 'Peneliti & Pengajar Tahfidz',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Muhammad Rifqi Hidayat',
    birthDate: '1997-11-05',
    address: 'Jl. Diponegoro No. 45, Surabaya, Jawa Timur',
    graduationYear: 2015,
    lastEducation: 'Magister (S2)',
    major: 'Hukum Ekonomi Syariah',
    university: 'Universitas Airlangga',
    universityEntryYear: 2020,
    universityGradYear: 2022,
    whatsapp: '081234567803',
    currentJob: 'Analis Perbankan Syariah',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Fatimah Az-Zahra',
    birthDate: '2001-01-19',
    address: 'Jl. Ahmad Yani No. 112, Depok, Jawa Barat',
    graduationYear: 2019,
    lastEducation: 'Sarjana (S1)',
    major: 'Kedokteran',
    university: 'Universitas Indonesia',
    universityEntryYear: 2019,
    universityGradYear: 2024,
    whatsapp: '081234567804',
    currentJob: 'Dokter Muda (Co-Ass)',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Zainal Abidin Malik',
    birthDate: '2002-06-30',
    address: 'Jl. Soekarno-Hatta No. 9, Malang, Jawa Timur',
    graduationYear: 2020,
    lastEducation: 'Sarjana (S1)',
    major: 'Teknik Informatika',
    university: 'Universitas Brawijaya',
    universityEntryYear: 2020,
    universityGradYear: 2024,
    whatsapp: '081234567805',
    currentJob: 'Software Engineer',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Nadia Khairunnisa',
    birthDate: '2003-04-12',
    address: 'Jl. Cempaka Putih No. 23, Semarang, Jawa Tengah',
    graduationYear: 2021,
    lastEducation: 'Diploma (D1/D2/D3/D4)',
    major: 'Akuntansi Syariah',
    university: 'Politeknik Negeri Semarang',
    universityEntryYear: 2021,
    universityGradYear: 2024,
    whatsapp: '081234567806',
    currentJob: 'Staf Keuangan Lembaga Zakat',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Hafiz Al-Mubarok',
    birthDate: '2004-09-25',
    address: 'Jl. Sudirman No. 88, Bogor, Jawa Barat',
    graduationYear: 2022,
    lastEducation: 'Sarjana (S1)',
    major: 'Agribisnis',
    university: 'IPB University',
    universityEntryYear: 2022,
    universityGradYear: 0,
    whatsapp: '081234567807',
    currentJob: 'Mahasiswa Aktif',
    photoUrl: '',
    isPublished: true,
    dataConsent: true,
    status: 'verified',
  },
  {
    fullName: 'Aisyah Rahmawati',
    birthDate: '2005-12-03',
    address: 'Jl. Merdeka No. 14, Tasikmalaya, Jawa Barat',
    graduationYear: 2023,
    lastEducation: 'SMA/MA',
    major: '',
    university: '',
    universityEntryYear: 0,
    universityGradYear: 0,
    whatsapp: '081234567808',
    currentJob: 'Pengajar Madrasah Diniyah',
    photoUrl: '',
    isPublished: false,
    dataConsent: true,
    status: 'pending',
  },
];

export async function seedSampleAlumniForAdmin(): Promise<number> {
  const user = auth.currentUser;
  if (!user) throw new Error('Login sebagai admin terlebih dahulu.');

  try {
    const batch = writeBatch(db);
    for (const item of SAMPLE_ALUMNI) {
      const alumniId = generateSafeDocId('seed');
      const eduId = generateSafeDocId('sedu');
      const dedupHash = await computeDedupHash(item.fullName, item.graduationYear, item.birthDate);
      const alumniCode = generateAlumniCode(item.graduationYear);

      batch.set(doc(db, 'alumni_public', alumniId), {
        alumniCode,
        fullName: item.fullName,
        graduationYear: item.graduationYear,
        lastEducation: item.lastEducation,
        major: item.major,
        university: item.university,
        universityEntryYear: item.universityEntryYear,
        universityGradYear: item.universityGradYear,
        currentJob: item.currentJob,
        photoUrl: item.photoUrl,
        isPublished: item.isPublished,
        dataConsent: item.dataConsent,
        verificationStatus: item.status,
        verificationNote: item.status === 'verified' ? 'Data contoh terverifikasi.' : '',
        dedupHash,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'alumni_private', alumniId), {
        alumniId,
        birthDate: item.birthDate,
        address: item.address,
        whatsapp: item.whatsapp,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'education_history', eduId), {
        alumniId,
        level: item.lastEducation,
        institution: item.university,
        major: item.major,
        entryYear: item.universityEntryYear,
        gradYear: item.universityGradYear,
        isPublished: item.isPublished,
        verificationStatus: item.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'verifications', alumniId), {
        alumniId,
        status: item.status,
        note: item.status === 'verified' ? 'Data contoh terverifikasi.' : '',
        reviewerUid: item.status === 'verified' ? user.uid : '',
        reviewerEmail: item.status === 'verified' ? user.email || '' : '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'submission_guards', dedupHash), {
        dedupHash,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    const all = await fetchAllAlumniForAdmin();
    await syncPortalStatsAndYears(all);
    return SAMPLE_ALUMNI.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'alumni_public');
  }
}
