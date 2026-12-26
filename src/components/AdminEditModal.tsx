import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  EDUCATION_LEVELS,
  STATUS_LABELS,
  type AdminAlumniFull,
  type AlumniRegistrationInput,
  type EducationLevel,
  type VerificationStatus,
} from '../types/alumni';
import { formatIndonesianDate, formatTimestamp } from '../lib/validation';

interface AdminEditModalProps {
  alumni: AdminAlumniFull;
  mode: 'view' | 'edit';
  onClose: () => void;
  onSave: (
    alumniId: string,
    payload: AlumniRegistrationInput & {
      verificationStatus: VerificationStatus;
      verificationNote: string;
    },
  ) => Promise<void>;
}

export function AdminEditModal({ alumni, mode, onClose, onSave }: AdminEditModalProps) {
  const [fullName, setFullName] = useState(alumni.fullName);
  const [birthDate, setBirthDate] = useState(alumni.privateData?.birthDate || '');
  const [address, setAddress] = useState(alumni.privateData?.address || '');
  const [graduationYear, setGraduationYear] = useState(String(alumni.graduationYear));
  const [lastEducation, setLastEducation] = useState<EducationLevel>(alumni.lastEducation);
  const [major, setMajor] = useState(alumni.major);
  const [university, setUniversity] = useState(alumni.university);
  const [universityEntryYear, setUniversityEntryYear] = useState(
    alumni.universityEntryYear ? String(alumni.universityEntryYear) : '',
  );
  const [universityGradYear, setUniversityGradYear] = useState(
    alumni.universityGradYear ? String(alumni.universityGradYear) : '',
  );
  const [whatsapp, setWhatsapp] = useState(alumni.privateData?.whatsapp || '');
  const [currentJob, setCurrentJob] = useState(alumni.currentJob);
  const [isPublished, setIsPublished] = useState(alumni.isPublished);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
    alumni.verificationStatus,
  );
  const [verificationNote, setVerificationNote] = useState(alumni.verificationNote || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    try {
      await onSave(alumni.id, {
        fullName,
        birthDate,
        address,
        graduationYear: Number(graduationYear),
        lastEducation,
        major,
        university,
        universityEntryYear: universityEntryYear.trim() ? Number(universityEntryYear) : 0,
        universityGradYear: universityGradYear.trim() ? Number(universityGradYear) : 0,
        whatsapp,
        currentJob,
        photoUrl: alumni.photoUrl,
        isPublished,
        dataConsent: alumni.dataConsent,
        verificationStatus,
        verificationNote,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-stone-200 rounded-2xl shadow-xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0B3D2E] text-white flex items-center justify-between">
          <div>
            <p className="text-[11px] font-mono text-[#DFC06B] tabular-nums">{alumni.alumniCode}</p>
            <h2 className="font-display text-2xl font-semibold">
              {mode === 'view' ? 'Detail Lengkap Alumni' : 'Edit Data Alumni'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 text-stone-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'view' ? (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-sm">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <div>
                <dt className="text-xs text-stone-500">Nama Lengkap</dt>
                <dd className="font-semibold text-[#0B3D2E] mt-0.5">{alumni.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Tahun Lulus Pondok</dt>
                <dd className="font-mono font-medium tabular-nums mt-0.5">
                  {alumni.graduationYear}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Tanggal Lahir (Privat)</dt>
                <dd className="mt-0.5">{formatIndonesianDate(alumni.privateData?.birthDate || '')}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Nomor WhatsApp (Privat)</dt>
                <dd className="font-mono tabular-nums mt-0.5">
                  {alumni.privateData?.whatsapp || '-'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-stone-500">Alamat Lengkap (Privat)</dt>
                <dd className="mt-0.5 leading-relaxed">{alumni.privateData?.address || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Pendidikan Terakhir</dt>
                <dd className="mt-0.5">{alumni.lastEducation}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Pekerjaan Saat Ini</dt>
                <dd className="mt-0.5">{alumni.currentJob || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Perguruan Tinggi</dt>
                <dd className="mt-0.5">{alumni.university || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Program Studi</dt>
                <dd className="mt-0.5">{alumni.major || '-'}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Tahun Masuk / Lulus PT</dt>
                <dd className="font-mono tabular-nums mt-0.5">
                  {alumni.universityEntryYear
                    ? alumni.universityGradYear
                      ? `${alumni.universityEntryYear} – ${alumni.universityGradYear}`
                      : `${alumni.universityEntryYear} – Aktif`
                    : '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Persetujuan Publikasi</dt>
                <dd className="mt-0.5 font-medium">
                  {alumni.isPublished ? 'Disetujui tampil publik' : 'Privat (tidak ditampilkan)'}
                </dd>
              </div>
            </dl>

            <div className="border-t border-stone-200 pt-4 space-y-2 text-xs text-stone-600">
              <p>
                <strong>Status Verifikasi:</strong> {STATUS_LABELS[alumni.verificationStatus]}
              </p>
              <p>
                <strong>Catatan Admin:</strong> {alumni.verificationNote || '-'}
              </p>
              <p>
                <strong>Diverifikasi Oleh:</strong> {alumni.verification?.reviewerEmail || '-'}
              </p>
              <p>
                <strong>Tanggal Registrasi:</strong> {formatTimestamp(alumni.createdAt)}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-sm font-medium text-[#0B3D2E] border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-sm">
            {errorMsg && (
              <div className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nama Lengkap
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Tahun Lulus Pondok
                </label>
                <input
                  type="number"
                  required
                  min={1950}
                  max={2035}
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Tanggal Lahir (Privat)
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nomor WhatsApp (Privat)
                </label>
                <input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Pekerjaan Saat Ini
                </label>
                <input
                  value={currentJob}
                  onChange={(e) => setCurrentJob(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Alamat Lengkap (Privat)
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Pendidikan Terakhir
                </label>
                <select
                  value={lastEducation}
                  onChange={(e) => setLastEducation(e.target.value as EducationLevel)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                >
                  {EDUCATION_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Program Studi
                </label>
                <input
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nama Perguruan Tinggi
                </label>
                <input
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Tahun Masuk PT
                </label>
                <input
                  type="number"
                  value={universityEntryYear}
                  onChange={(e) => setUniversityEntryYear(e.target.value)}
                  placeholder="Kosongkan jika tidak ada"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Tahun Lulus PT
                </label>
                <input
                  type="number"
                  value={universityGradYear}
                  onChange={(e) => setUniversityGradYear(e.target.value)}
                  placeholder="Kosongkan jika belum lulus"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Status Verifikasi
                </label>
                <select
                  value={verificationStatus}
                  onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                >
                  <option value="pending">Menunggu</option>
                  <option value="verified">Terverifikasi</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Catatan Verifikasi Admin
                </label>
                <input
                  maxLength={300}
                  value={verificationNote}
                  onChange={(e) => setVerificationNote(e.target.value)}
                  placeholder="Opsional..."
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-stone-700">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#0B3D2E]"
                  />
                  Izinkan profil publik tampil pada Direktori Alumni Umum
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
