import { useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  QrCode,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { submitAlumniRegistration } from '../lib/alumniService';
import { compressProfilePhoto } from '../lib/validation';
import {
  EDUCATION_LEVELS,
  REGISTRATION_SUCCESS_MESSAGE,
  type AppRoute,
  type EducationLevel,
} from '../types/alumni';

interface RegisterPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQr: () => void;
}

const currentYear = new Date().getFullYear();

interface FormState {
  fullName: string;
  birthDate: string;
  address: string;
  graduationYear: string;
  lastEducation: EducationLevel;
  major: string;
  university: string;
  universityEntryYear: string;
  universityGradYear: string;
  whatsapp: string;
  currentJob: string;
  photoUrl: string;
  isPublished: boolean;
  dataConsent: boolean;
  honeypot: string;
}

const INITIAL_STATE: FormState = {
  fullName: '',
  birthDate: '',
  address: '',
  graduationYear: '',
  lastEducation: 'Sarjana (S1)',
  major: '',
  university: '',
  universityEntryYear: '',
  universityGradYear: '',
  whatsapp: '',
  currentJob: '',
  photoUrl: '',
  isPublished: true,
  dataConsent: false,
  honeypot: '',
};

export function RegisterPage({ onNavigate, onOpenQr }: RegisterPageProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{ alumniCode: string; fullName: string } | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handlePhotoChange = async (file?: File) => {
    if (!file) return;
    setPhotoBusy(true);
    setErrorMsg('');
    try {
      const compressed = await compressProfilePhoto(file);
      updateField('photoUrl', compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses foto profil.');
    } finally {
      setPhotoBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    setForm(INITIAL_STATE);
    setErrorMsg('');
    setSuccessData(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Silent honeypot anti-spam trap
    if (form.honeypot.trim() !== '') {
      return;
    }

    const gradYearNum = Number(form.graduationYear);
    if (!Number.isInteger(gradYearNum) || gradYearNum < 1950 || gradYearNum > 2035) {
      setErrorMsg('Tahun lulus dari Pondok Pesantren Miftahul Ihsan harus antara 1950 hingga 2035.');
      return;
    }

    const entryYearNum = form.universityEntryYear.trim() ? Number(form.universityEntryYear) : 0;
    const univGradYearNum = form.universityGradYear.trim() ? Number(form.universityGradYear) : 0;

    if (entryYearNum && univGradYearNum && univGradYearNum < entryYearNum) {
      setErrorMsg('Tahun lulus perguruan tinggi tidak boleh lebih awal dari tahun masuk.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitAlumniRegistration({
        fullName: form.fullName,
        birthDate: form.birthDate,
        address: form.address,
        graduationYear: gradYearNum,
        lastEducation: form.lastEducation,
        major: form.major,
        university: form.university,
        universityEntryYear: entryYearNum,
        universityGradYear: univGradYearNum,
        whatsapp: form.whatsapp,
        currentJob: form.currentJob,
        photoUrl: form.photoUrl,
        isPublished: form.isPublished,
        dataConsent: form.dataConsent,
      });

      setSuccessData({
        alumniCode: result.alumniCode,
        fullName: form.fullName.trim(),
      });
      setForm(INITIAL_STATE);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyimpan data. Silakan coba kembali.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    const shareUrl = `${window.location.origin}/?page=registrasi`;
    const waHref = `https://wa.me/?text=${encodeURIComponent(
      `Alhamdulillah, saya baru saja mendaftar di Portal Alumni Pondok Pesantren Miftahul Ihsan. Mari teman-teman alumni juga melengkapi data di:\n${shareUrl}`,
    )}`;

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10 text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0B3D2E]">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3D2E] mb-3">
            Registrasi Berhasil Dikirim
          </h1>
          <p className="text-base text-stone-700 leading-relaxed mb-6">
            {REGISTRATION_SUCCESS_MESSAGE}
          </p>

          <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-5 mb-7 text-left space-y-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-500">Nama Alumni</span>
              <span className="font-semibold text-[#0B3D2E]">{successData.fullName}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-stone-200/70 pt-2">
              <span className="text-stone-500">ID Registrasi Alumni</span>
              <span className="font-mono font-medium text-[#0B3D2E] tabular-nums">
                {successData.alumniCode}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-stone-200/70 pt-2">
              <span className="text-stone-500">Status Verifikasi</span>
              <span className="font-medium text-amber-800">Menunggu Verifikasi Admin</span>
            </div>
          </div>

          <p className="text-xs text-stone-500 mb-7">
            Profil Anda akan tampil di Direktori Alumni Umum setelah diverifikasi pengurus (jika
            Anda menyetujui opsi publikasi profil).
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Bagikan via WhatsApp
            </a>
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0B3D2E] border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
            >
              Daftarkan Alumni Lain
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-stone-600 hover:text-[#0B3D2E] transition-colors cursor-pointer"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-stone-200 mb-10">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase mb-1.5">
            Formulir Resmi
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0B3D2E]">
            Registrasi Alumni Miftahul Ihsan
          </h1>
          <p className="text-sm text-stone-600 mt-2 max-w-xl">
            Lengkapi identitas dan riwayat pendidikan Anda. Data pribadi seperti tanggal lahir,
            alamat lengkap, dan nomor WhatsApp tidak ditampilkan kepada pengunjung umum.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenQr}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B3D2E] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-[#B68B2E]" />
          Bagikan QR Formulir
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-8 px-4 py-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Anti-spam honeypot field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={form.honeypot}
          onChange={(e) => updateField('honeypot', e.target.value)}
          className="hidden"
        />

        {/* Group A: Identitas Alumni */}
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
          <div className="mb-6 pb-4 border-b border-stone-100">
            <h2 className="font-display text-2xl font-semibold text-[#0B3D2E]">
              A. Identitas Alumni
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Informasi dasar untuk identifikasi dan pencatatan angkatan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Nama Lengkap <span className="text-red-600">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                required
                maxLength={120}
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Contoh: Ahmad Fauzi Rahman"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition"
              />
            </div>

            <div>
              <label
                htmlFor="birthDate"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Tanggal Lahir <span className="text-xs font-normal text-stone-400">(Privat)</span>
              </label>
              <input
                id="birthDate"
                type="date"
                value={form.birthDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => updateField('birthDate', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="graduationYear"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Tahun Lulus Pondok Pesantren <span className="text-red-600">*</span>
              </label>
              <input
                id="graduationYear"
                type="number"
                required
                min={1950}
                max={Math.max(2035, currentYear + 5)}
                value={form.graduationYear}
                onChange={(e) => updateField('graduationYear', e.target.value)}
                placeholder={`Contoh: ${currentYear - 2}`}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="address"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Alamat Lengkap <span className="text-xs font-normal text-stone-400">(Privat)</span>
              </label>
              <textarea
                id="address"
                rows={3}
                maxLength={300}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten/Kota, Provinsi"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition resize-none"
              />
            </div>
          </div>
        </section>

        {/* Group B: Riwayat Pendidikan */}
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
          <div className="mb-6 pb-4 border-b border-stone-100">
            <h2 className="font-display text-2xl font-semibold text-[#0B3D2E]">
              B. Riwayat Pendidikan
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Jenjang pendidikan terakhir serta perguruan tinggi yang ditempuh.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="lastEducation"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Pendidikan Terakhir <span className="text-red-600">*</span>
              </label>
              <select
                id="lastEducation"
                required
                value={form.lastEducation}
                onChange={(e) => updateField('lastEducation', e.target.value as EducationLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition"
              >
                {EDUCATION_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="university"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Nama Perguruan Tinggi
              </label>
              <input
                id="university"
                type="text"
                maxLength={150}
                value={form.university}
                onChange={(e) => updateField('university', e.target.value)}
                placeholder="Contoh: UIN Sunan Kalijaga Yogyakarta"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition"
              />
            </div>

            <div>
              <label htmlFor="major" className="block text-sm font-medium text-[#14201B] mb-1.5">
                Program Studi (Prodi)
              </label>
              <input
                id="major"
                type="text"
                maxLength={120}
                value={form.major}
                onChange={(e) => updateField('major', e.target.value)}
                placeholder="Contoh: Pendidikan Agama Islam"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition"
              />
            </div>

            <div>
              <label
                htmlFor="universityEntryYear"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Tahun Masuk Perguruan Tinggi
              </label>
              <input
                id="universityEntryYear"
                type="number"
                min={1950}
                max={2035}
                value={form.universityEntryYear}
                onChange={(e) => updateField('universityEntryYear', e.target.value)}
                placeholder="Contoh: 2020"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="universityGradYear"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Tahun Lulus Perguruan Tinggi
              </label>
              <input
                id="universityGradYear"
                type="number"
                min={1950}
                max={2035}
                value={form.universityGradYear}
                onChange={(e) => updateField('universityGradYear', e.target.value)}
                placeholder="Kosongkan jika masih aktif kuliah"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Additional Info */}
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
          <div className="mb-6 pb-4 border-b border-stone-100">
            <h2 className="font-display text-2xl font-semibold text-[#0B3D2E]">
              Informasi Tambahan
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Kontak aktif untuk koordinasi pengurus serta foto profil opsional.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="whatsapp"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Nomor WhatsApp <span className="text-xs font-normal text-stone-400">(Privat)</span>
              </label>
              <input
                id="whatsapp"
                type="tel"
                maxLength={25}
                value={form.whatsapp}
                onChange={(e) => updateField('whatsapp', e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="currentJob"
                className="block text-sm font-medium text-[#14201B] mb-1.5"
              >
                Pekerjaan Saat Ini
              </label>
              <input
                id="currentJob"
                type="text"
                maxLength={120}
                value={form.currentJob}
                onChange={(e) => updateField('currentJob', e.target.value)}
                placeholder="Contoh: Guru, Mahasiswa, Wirausaha"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E] transition"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-[#14201B] mb-2">
                Foto Alumni <span className="text-xs font-normal text-stone-400">(Opsional)</span>
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-[#FAF9F6] border border-dashed border-stone-300 rounded-lg">
                {form.photoUrl ? (
                  <img
                    src={form.photoUrl}
                    alt="Pratinjau foto alumni"
                    className="w-20 h-20 rounded-full object-cover border border-[#B68B2E]/50 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-stone-200/70 flex items-center justify-center text-stone-400 shrink-0">
                    <ImagePlus className="w-7 h-7" />
                  </div>
                )}

                <div className="flex-1">
                  <p className="text-xs text-stone-600 mb-2.5">
                    Unggah foto formal/semi-formal format JPG, PNG, atau WEBP. Foto otomatis
                    dikompresi agar pemuatan halaman tetap cepat.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handlePhotoChange(e.target.files?.[0])}
                      className="hidden"
                      id="photoUpload"
                    />
                    <label
                      htmlFor="photoUpload"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B3D2E] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      {photoBusy ? 'Memproses...' : form.photoUrl ? 'Ganti Foto' : 'Pilih Foto'}
                    </label>
                    {form.photoUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('photoUrl', '')}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & Consent */}
        <section className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-[#0B3D2E] font-semibold text-sm">
            <ShieldCheck className="w-4 h-4 text-[#B68B2E]" />
            <span>Persetujuan Data & Pengaturan Privasi</span>
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={form.dataConsent}
              onChange={(e) => updateField('dataConsent', e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#0B3D2E] rounded"
            />
            <span className="text-sm text-stone-700 leading-relaxed">
              Saya menyatakan data yang diisi adalah benar dan memberikan persetujuan kepada{' '}
              <strong>Pondok Pesantren Miftahul Ihsan</strong> untuk menyimpan serta mengelola data
              ini untuk keperluan pendataan resmi dan silaturahmi alumni.{' '}
              <span className="text-red-600">*</span>
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => updateField('isPublished', e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#0B3D2E] rounded"
            />
            <span className="text-sm text-stone-700 leading-relaxed">
              Saya mengizinkan profil publik saya (<em>nama lengkap, foto, tahun lulus, pendidikan,
              perguruan tinggi, dan program studi</em>) ditampilkan pada halaman Direktori Alumni
              setelah diverifikasi admin. Tanggal lahir, alamat lengkap, dan nomor WhatsApp{' '}
              <strong>tidak pernah</strong> ditampilkan ke publik.
            </span>
          </label>
        </section>

        {/* Submit Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Formulir
          </button>
          <button
            type="submit"
            disabled={submitting || photoBusy}
            className="inline-flex items-center justify-center gap-2 px-8 py-3 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Menyimpan Data...' : 'Simpan Registrasi'}
          </button>
        </div>
      </form>
    </div>
  );
}
