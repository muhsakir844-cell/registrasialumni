import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  orderBy,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  HIGHER_EDUCATION_LEVELS,
  type AdminAlumniFull,
  type AlumniPrivate,
  type AlumniPublic,
  type AlumniRegistrationInput,
  type EducationHistoryRecord,
  type GraduationYearStat,
  type PortalStatsSummary,
  type VerificationRecord,
  type VerificationStatus,
} from '../types/alumni';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  alumniRegistrationSchema,
  computeDedupHash,
  generateAlumniCode,
  generateSafeDocId,
} from './validation';

const COLS = {
  admins: 'admins',
  alumniPublic: 'alumni_public',
  alumniPrivate: 'alumni_private',
  educationHistory: 'education_history',
  graduationYears: 'graduation_years',
  verifications: 'verifications',
  submissionGuards: 'submission_guards',
  portalStats: 'portal_stats',
} as const;

export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === BOOTSTRAP_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, COLS.admins, uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureBootstrapAdminDoc(): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.email !== BOOTSTRAP_ADMIN_EMAIL) return;
  try {
    const ref = doc(db, COLS.admins, user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Administrator Miftahul Ihsan',
        role: 'super_admin',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Admin bootstrap note:', error);
  }
}

export async function submitAlumniRegistration(
  rawInput: AlumniRegistrationInput,
): Promise<{ alumniId: string; alumniCode: string }> {
  const parsed = alumniRegistrationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Data formulir belum lengkap atau tidak valid.');
  }
  const input = parsed.data;

  const dedupHash = await computeDedupHash(input.fullName, input.graduationYear, input.birthDate);
  const alumniId = generateSafeDocId('alu');
  const eduId = generateSafeDocId('edu');
  const alumniCode = generateAlumniCode(input.graduationYear);

  try {
    const batch = writeBatch(db);

    // 1. Public alumni profile (strictly zero PII)
    batch.set(doc(db, COLS.alumniPublic, alumniId), {
      alumniCode,
      fullName: input.fullName,
      graduationYear: input.graduationYear,
      lastEducation: input.lastEducation,
      major: input.major,
      university: input.university,
      universityEntryYear: input.universityEntryYear,
      universityGradYear: input.universityGradYear,
      currentJob: input.currentJob,
      photoUrl: input.photoUrl,
      isPublished: input.isPublished,
      dataConsent: input.dataConsent,
      verificationStatus: 'pending',
      verificationNote: '',
      dedupHash,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 2. Private PII document (strictly admin read/write)
    batch.set(doc(db, COLS.alumniPrivate, alumniId), {
      alumniId,
      birthDate: input.birthDate,
      address: input.address,
      whatsapp: input.whatsapp,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 3. Linked education history record
    batch.set(doc(db, COLS.educationHistory, eduId), {
      alumniId,
      level: input.lastEducation,
      institution: input.university,
      major: input.major,
      entryYear: input.universityEntryYear,
      gradYear: input.universityGradYear,
      isPublished: input.isPublished,
      verificationStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 4. Verification tracking record
    batch.set(doc(db, COLS.verifications, alumniId), {
      alumniId,
      status: 'pending',
      note: '',
      reviewerUid: '',
      reviewerEmail: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 5. Anti-duplicate submission guard
    batch.set(doc(db, COLS.submissionGuards, dedupHash), {
      dedupHash,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return { alumniId, alumniCode };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('permission-denied') || message.includes('already-exists')) {
      throw new Error(
        'Data alumni dengan nama, tahun kelulusan, dan tanggal lahir yang sama kemungkinan sudah pernah terdaftar. Hubungi pengurus jika perlu memperbarui data.',
      );
    }
    handleFirestoreError(error, OperationType.WRITE, COLS.alumniPublic);
  }
}

export async function fetchPublicDirectory(): Promise<AlumniPublic[]> {
  try {
    const q = query(
      collection(db, COLS.alumniPublic),
      where('isPublished', '==', true),
      where('verificationStatus', '==', 'verified'),
      limit(300),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AlumniPublic, 'id'>) }))
      .sort((a, b) => b.graduationYear - a.graduationYear || a.fullName.localeCompare(b.fullName));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLS.alumniPublic);
  }
}

export async function fetchPublicAlumniDetail(id: string): Promise<{
  profile: AlumniPublic | null;
  educations: EducationHistoryRecord[];
}> {
  try {
    const profileSnap = await getDoc(doc(db, COLS.alumniPublic, id));
    if (!profileSnap.exists()) {
      return { profile: null, educations: [] };
    }
    const profile = { id: profileSnap.id, ...(profileSnap.data() as Omit<AlumniPublic, 'id'>) };

    const eduQ = query(
      collection(db, COLS.educationHistory),
      where('alumniId', '==', id),
      where('isPublished', '==', true),
      where('verificationStatus', '==', 'verified'),
      limit(20),
    );
    const eduSnap = await getDocs(eduQ);
    const educations = eduSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<EducationHistoryRecord, 'id'>),
    }));

    return { profile, educations };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${COLS.alumniPublic}/${id}`);
  }
}

export async function fetchPublicStatsAndYears(): Promise<{
  summary: PortalStatsSummary;
  years: GraduationYearStat[];
  verifiedAlumni: AlumniPublic[];
}> {
  try {
    const [statsSnap, yearsSnap, verifiedAlumni] = await Promise.all([
      getDoc(doc(db, COLS.portalStats, 'summary')),
      getDocs(query(collection(db, COLS.graduationYears), orderBy('year', 'asc'), limit(60))),
      fetchPublicDirectory(),
    ]);

    const years: GraduationYearStat[] = yearsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<GraduationYearStat, 'id'>),
    }));

    let summary: PortalStatsSummary;
    if (statsSnap.exists()) {
      const data = statsSnap.data() as PortalStatsSummary;
      summary = {
        totalRegistered: data.totalRegistered ?? verifiedAlumni.length,
        totalVerified: data.totalVerified ?? verifiedAlumni.length,
        totalHigherEd: data.totalHigherEd ?? 0,
        totalUniversities: data.totalUniversities ?? 0,
      };
    } else {
      const uniSet = new Set(
        verifiedAlumni
          .map((a) => a.university.trim().toLowerCase())
          .filter((u) => u.length > 0),
      );
      summary = {
        totalRegistered: verifiedAlumni.length,
        totalVerified: verifiedAlumni.length,
        totalHigherEd: verifiedAlumni.filter((a) =>
          HIGHER_EDUCATION_LEVELS.includes(a.lastEducation),
        ).length,
        totalUniversities: uniSet.size,
      };
    }

    // If graduation_years docs haven't been synced yet, derive from verifiedAlumni
    const effectiveYears: GraduationYearStat[] =
      years.length > 0
        ? years
        : Object.values(
            verifiedAlumni.reduce<Record<number, GraduationYearStat>>((acc, item) => {
              if (!acc[item.graduationYear]) {
                acc[item.graduationYear] = {
                  id: String(item.graduationYear),
                  year: item.graduationYear,
                  label: `Angkatan ${item.graduationYear}`,
                  verifiedCount: 0,
                  higherEdCount: 0,
                };
              }
              acc[item.graduationYear].verifiedCount += 1;
              if (HIGHER_EDUCATION_LEVELS.includes(item.lastEducation)) {
                acc[item.graduationYear].higherEdCount += 1;
              }
              return acc;
            }, {}),
          ).sort((a, b) => a.year - b.year);

    return { summary, years: effectiveYears, verifiedAlumni };
  } catch (error) {
    console.error('Could not load stats:', error);
    return {
      summary: {
        totalRegistered: 0,
        totalVerified: 0,
        totalHigherEd: 0,
        totalUniversities: 0,
      },
      years: [],
      verifiedAlumni: [],
    };
  }
}

// ----------------- ADMIN FUNCTIONS -----------------

export async function fetchAllAlumniForAdmin(): Promise<AdminAlumniFull[]> {
  try {
    const [pubSnap, privSnap, verSnap] = await Promise.all([
      getDocs(query(collection(db, COLS.alumniPublic), limit(500))),
      getDocs(query(collection(db, COLS.alumniPrivate), limit(500))),
      getDocs(query(collection(db, COLS.verifications), limit(500))),
    ]);

    const privMap = new Map<string, AlumniPrivate>();
    privSnap.docs.forEach((d) => {
      privMap.set(d.id, d.data() as AlumniPrivate);
    });

    const verMap = new Map<string, VerificationRecord>();
    verSnap.docs.forEach((d) => {
      verMap.set(d.id, d.data() as VerificationRecord);
    });

    return pubSnap.docs
      .map((d) => {
        const pub = { id: d.id, ...(d.data() as Omit<AlumniPublic, 'id'>) };
        return {
          ...pub,
          privateData: privMap.get(d.id) ?? null,
          verification: verMap.get(d.id) ?? null,
        };
      })
      .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLS.alumniPublic);
  }
}

export async function syncPortalStatsAndYears(allAlumni: AdminAlumniFull[]): Promise<void> {
  try {
    const verified = allAlumni.filter((a) => a.verificationStatus === 'verified');
    const higherEd = verified.filter((a) => HIGHER_EDUCATION_LEVELS.includes(a.lastEducation));
    const uniSet = new Set(
      verified
        .map((a) => a.university.trim().toLowerCase())
        .filter((u) => u.length > 0),
    );

    const existingYearsSnap = await getDocs(query(collection(db, COLS.graduationYears), limit(100)));
    const batch = writeBatch(db);

    batch.set(doc(db, COLS.portalStats, 'summary'), {
      totalRegistered: allAlumni.length,
      totalVerified: verified.length,
      totalHigherEd: higherEd.length,
      totalUniversities: uniSet.size,
      updatedAt: serverTimestamp(),
    });

    const yearAgg = new Map<number, { verifiedCount: number; higherEdCount: number }>();
    verified.forEach((a) => {
      const current = yearAgg.get(a.graduationYear) ?? { verifiedCount: 0, higherEdCount: 0 };
      current.verifiedCount += 1;
      if (HIGHER_EDUCATION_LEVELS.includes(a.lastEducation)) {
        current.higherEdCount += 1;
      }
      yearAgg.set(a.graduationYear, current);
    });

    // Clear stale graduation year docs
    existingYearsSnap.docs.forEach((d) => {
      const y = Number(d.id);
      if (!yearAgg.has(y)) {
        batch.delete(d.ref);
      }
    });

    yearAgg.forEach((val, year) => {
      batch.set(doc(db, COLS.graduationYears, String(year)), {
        year,
        label: `Angkatan ${year}`,
        verifiedCount: val.verifiedCount,
        higherEdCount: val.higherEdCount,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COLS.portalStats);
  }
}

export async function adminUpdateVerificationStatus(
  alumniId: string,
  status: VerificationStatus,
  note: string,
  allAlumniSnapshot: AdminAlumniFull[],
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sesi admin tidak ditemukan.');

  const safeNote = note.trim().slice(0, 300);

  try {
    const eduSnap = await getDocs(
      query(collection(db, COLS.educationHistory), where('alumniId', '==', alumniId), limit(20)),
    );

    const batch = writeBatch(db);
    batch.update(doc(db, COLS.alumniPublic, alumniId), {
      verificationStatus: status,
      verificationNote: safeNote,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, COLS.verifications, alumniId), {
      status,
      note: safeNote,
      reviewerUid: user.uid,
      reviewerEmail: user.email || '',
      updatedAt: serverTimestamp(),
    });

    eduSnap.docs.forEach((d) => {
      batch.update(d.ref, {
        verificationStatus: status,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();

    const updated = allAlumniSnapshot.map((item) =>
      item.id === alumniId
        ? { ...item, verificationStatus: status, verificationNote: safeNote }
        : item,
    );
    await syncPortalStatsAndYears(updated);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLS.alumniPublic}/${alumniId}`);
  }
}

export async function adminUpdateAlumni(
  alumniId: string,
  updates: AlumniRegistrationInput & {
    verificationStatus: VerificationStatus;
    verificationNote: string;
  },
  allAlumniSnapshot: AdminAlumniFull[],
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sesi admin tidak ditemukan.');

  const parsed = alumniRegistrationSchema.safeParse(updates);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Input pembaruan tidak valid.');
  }
  const clean = parsed.data;
  const safeNote = updates.verificationNote.trim().slice(0, 300);

  try {
    const eduSnap = await getDocs(
      query(collection(db, COLS.educationHistory), where('alumniId', '==', alumniId), limit(5)),
    );

    const batch = writeBatch(db);
    batch.update(doc(db, COLS.alumniPublic, alumniId), {
      fullName: clean.fullName,
      graduationYear: clean.graduationYear,
      lastEducation: clean.lastEducation,
      major: clean.major,
      university: clean.university,
      universityEntryYear: clean.universityEntryYear,
      universityGradYear: clean.universityGradYear,
      currentJob: clean.currentJob,
      photoUrl: clean.photoUrl,
      isPublished: clean.isPublished,
      dataConsent: clean.dataConsent,
      verificationStatus: updates.verificationStatus,
      verificationNote: safeNote,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, COLS.alumniPrivate, alumniId), {
      birthDate: clean.birthDate,
      address: clean.address,
      whatsapp: clean.whatsapp,
      updatedAt: serverTimestamp(),
    });

    if (eduSnap.docs.length > 0) {
      batch.update(eduSnap.docs[0].ref, {
        level: clean.lastEducation,
        institution: clean.university,
        major: clean.major,
        entryYear: clean.universityEntryYear,
        gradYear: clean.universityGradYear,
        isPublished: clean.isPublished,
        verificationStatus: updates.verificationStatus,
        updatedAt: serverTimestamp(),
      });
    }

    batch.update(doc(db, COLS.verifications, alumniId), {
      status: updates.verificationStatus,
      note: safeNote,
      reviewerUid: user.uid,
      reviewerEmail: user.email || '',
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    const updated = allAlumniSnapshot.map((item) =>
      item.id === alumniId
        ? {
            ...item,
            ...clean,
            verificationStatus: updates.verificationStatus,
            verificationNote: safeNote,
          }
        : item,
    );
    await syncPortalStatsAndYears(updated);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLS.alumniPublic}/${alumniId}`);
  }
}

export async function adminDeleteAlumni(
  alumni: AdminAlumniFull,
  allAlumniSnapshot: AdminAlumniFull[],
): Promise<void> {
  try {
    const eduSnap = await getDocs(
      query(collection(db, COLS.educationHistory), where('alumniId', '==', alumni.id), limit(20)),
    );

    const batch = writeBatch(db);
    batch.delete(doc(db, COLS.alumniPublic, alumni.id));
    batch.delete(doc(db, COLS.alumniPrivate, alumni.id));
    batch.delete(doc(db, COLS.verifications, alumni.id));
    if (alumni.dedupHash) {
      batch.delete(doc(db, COLS.submissionGuards, alumni.dedupHash));
    }
    eduSnap.docs.forEach((d) => batch.delete(d.ref));

    await batch.commit();

    const remaining = allAlumniSnapshot.filter((a) => a.id !== alumni.id);
    await syncPortalStatsAndYears(remaining);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLS.alumniPublic}/${alumni.id}`);
  }
}

export async function adminExportDatabaseBackupJson(allAlumni: AdminAlumniFull[]): Promise<void> {
  const backup = {
    institution: 'Pondok Pesantren Miftahul Ihsan',
    exportedAt: new Date().toISOString(),
    totalRecords: allAlumni.length,
    records: allAlumni.map((item) => ({
      id: item.id,
      alumniCode: item.alumniCode,
      fullName: item.fullName,
      graduationYear: item.graduationYear,
      lastEducation: item.lastEducation,
      major: item.major,
      university: item.university,
      universityEntryYear: item.universityEntryYear,
      universityGradYear: item.universityGradYear,
      currentJob: item.currentJob,
      isPublished: item.isPublished,
      dataConsent: item.dataConsent,
      verificationStatus: item.verificationStatus,
      verificationNote: item.verificationNote,
      birthDate: item.privateData?.birthDate || '',
      address: item.privateData?.address || '',
      whatsapp: item.privateData?.whatsapp || '',
    })),
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-alumni-miftahul-ihsan-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
